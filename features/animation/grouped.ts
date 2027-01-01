/** Kolom pengelompok dan tabel sebuah query, dibaca dari tulisannya, untuk warna dan sebutan baris hasilnya. */
import { groupColors } from "@/stage/trays";
import type { Cells, ColorIn } from "./table-rows";

/** Nama kolomnya tanpa nama tabel. Kosong kalau query-nya tidak memakai GROUP BY. */
export function groupedColumns(sql: string): string[] {
  const list = /\bGROUP\s+BY\s+([\w., \n]+?)(?=\s*(?:\b(?:HAVING|ORDER|LIMIT)\b|;|$))/i.exec(sql)?.[1];
  return list ? list.split(",").map((name) => name.trim().split(".").at(-1)!) : [];
}

/** Barisnya diringkas, dengan atau tanpa GROUP BY. */
export const summarizes = (sql: string) => groupedColumns(sql).length > 0 || /\bSELECT\b.*?\b(?:COUNT|SUM|AVG|MIN|MAX)\s*\(/is.test(sql);

/** Query-nya membaca beberapa tabel, jadi warnanya menurut tabel. */
export const joinsTables = (sql: string) => /\bJOIN\b/i.test(sql);

const firstTable = (sql: string) => /\bFROM\s+(\w+)/i.exec(sql)?.[1]?.toLowerCase();

/** Warna baris hasil yang tidak ditentukan isinya: warna tabel di FROM setelah JOIN, atau warna nampannya menurut kolom pengelompok pertama. */
export function resultTint(sql: string, source: Cells): ColorIn | undefined {
  const table = firstTable(sql);
  if (table && joinsTables(sql)) return () => table;
  const name = groupedColumns(sql)[0];
  const at = name === undefined ? -1 : source.columns.indexOf(name);
  if (at === -1) return undefined;
  const color = groupColors(source.rows.map((row) => row[at]!));
  return (columns, cells) => (columns.includes(name!) ? color(cells[columns.indexOf(name!)]!) : null);
}
