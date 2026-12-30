/** Kolom pengelompok sebuah query, dibaca dari tulisannya, untuk warna dan sebutan baris hasilnya. */
import { groupColors } from "../../stage/trays";
import type { Cells } from "./table-rows";

/** Nama kolomnya tanpa nama tabel. Kosong kalau query-nya tidak memakai GROUP BY. */
export function groupedColumns(sql: string): string[] {
  const list = /\bGROUP\s+BY\s+([\w., \n]+?)(?=\s*(?:\b(?:HAVING|ORDER|LIMIT)\b|;|$))/i.exec(sql)?.[1];
  return list ? list.split(",").map((name) => name.trim().split(".").at(-1)!) : [];
}

/** Barisnya diringkas, dengan atau tanpa GROUP BY. */
export const summarizes = (sql: string) => groupedColumns(sql).length > 0 || /\bSELECT\b.*?\b(?:COUNT|SUM|AVG|MIN|MAX)\s*\(/is.test(sql);

/** Nomor warna baris hasil menurut kolom pengelompok pertamanya, sama dengan warna nampannya. */
export function colorByGroup(sql: string, source: Cells): ((columns: string[], cells: Cells["rows"][number]) => number | null) | undefined {
  const name = groupedColumns(sql)[0];
  const at = name === undefined ? -1 : source.columns.indexOf(name);
  if (at === -1) return undefined;
  const color = groupColors(source.rows.map((row) => row[at]!));
  return (columns, cells) => (columns.includes(name!) ? color(cells[columns.indexOf(name!)]!) : null);
}
