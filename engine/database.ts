import type { PGlite } from "@electric-sql/pglite";

export type SqlValue = string | null;
export type QueryResult = { columns: string[]; rows: SqlValue[][] };

export interface Database {
  /** Satu perintah SQL. */
  query(sql: string, params?: string[]): Promise<QueryResult>;
  /** Satu atau beberapa perintah SQL. */
  exec(sql: string): Promise<QueryResult[]>;
}

const asText = (value: string) => value;

/** Membungkus PGlite supaya semua nilai tetap berupa teks PostgreSQL. */
export function createDatabase(pg: PGlite): Database {
  const options = () => ({
    rowMode: "array" as const,
    // PGlite mengubah sebagian tipe menjadi number, Date, atau BigInt. Tiap parser diganti
    // supaya nilai tidak berubah saat dibandingkan.
    parsers: Object.fromEntries(
      Object.keys(pg.parsers)
        .filter((oid) => /^\d+$/.test(oid))
        .map((oid) => [oid, asText]),
    ),
  });

  const toResult = (result: { fields: { name: string }[]; rows: unknown[] }): QueryResult => ({
    columns: result.fields.map((field) => field.name),
    rows: result.rows as SqlValue[][],
  });

  return {
    async query(sql, params) {
      await pg.waitReady;
      return toResult(await pg.query(sql, params, options()));
    },
    async exec(sql) {
      await pg.waitReady;
      return (await pg.exec(sql, options())).map(toResult);
    },
  };
}
