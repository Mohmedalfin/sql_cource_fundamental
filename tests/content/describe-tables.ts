import type { SavedTable } from "../../content/saved";
import type { Database } from "../../engine/database";

/** Kolom, tipe, kunci, dan isi setiap tabel di skema public. */
export async function describeTables(db: Database): Promise<SavedTable[]> {
  const { rows } = await db.query(`
    SELECT c.relname, a.attname, format_type(a.atttypid, a.atttypmod),
           EXISTS (SELECT 1 FROM pg_constraint k WHERE k.conrelid = c.oid AND k.contype = 'p' AND a.attnum = ANY (k.conkey))::text,
           (SELECT k.confrelid::regclass::text FROM pg_constraint k
             WHERE k.conrelid = c.oid AND k.contype = 'f' AND a.attnum = ANY (k.conkey) LIMIT 1)
      FROM pg_class c JOIN pg_attribute a ON a.attrelid = c.oid
     WHERE c.relnamespace = 'public'::regnamespace AND c.relkind = 'r' AND a.attnum > 0 AND NOT a.attisdropped
     ORDER BY c.relname, a.attnum`);

  const tables: SavedTable[] = [];
  for (const [table, name, type, key, references] of rows) {
    if (tables.at(-1)?.name !== table) {
      const content = await db.query(`SELECT * FROM "${table}" ORDER BY 1`);
      tables.push({ name: table!, columns: [], rows: content.rows });
    }
    tables.at(-1)!.columns.push({ name: name!, type: type!, key: key === "true", references: references! });
  }
  return tables;
}
