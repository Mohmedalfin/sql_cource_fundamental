/** "Coba sendiri" ORDER BY: baris ringkasan yang sama, tempatnya mengikuti kolom dan arahnya. */
import type { OrderPlay } from "@/content/schema";
import { groupColors, inOrder } from "@/stage/trays";
import type { Cells } from "@/features/animation/table-rows";

export type RankedRow = { key: string; color: number; /** Urut kolomnya, dalam bentuk teks PostgreSQL. */ cells: string[]; /** Mulai dari 0. */ place: number };

/** Barisnya selalu ditulis menurut pengelompoknya, supaya yang berubah hanya `place`. */
export function rankRows({ columns, rows }: Cells, { by, sum, columns: shown }: Pick<OrderPlay, "by" | "sum" | "columns">, column: string, descending: boolean): RankedRow[] {
  const cell = (row: Cells["rows"][number], name: string) => row[columns.indexOf(name)]!;
  const values = [...new Set(rows.map((row) => cell(row, by)))].sort(inOrder);
  const color = groupColors(values);
  const summaries = values.map((value) => {
    const members = rows.filter((row) => cell(row, by) === value);
    const made = { by: value, count: String(members.length), sum: String(members.reduce((total, row) => total + Number(cell(row, sum)), 0)) };
    return { key: value, color: color(value), cells: shown.map(({ from }) => made[from]) };
  });
  const at = shown.findIndex(({ title }) => title === column);
  const ranked = [...summaries].sort((a, b) => inOrder(a.cells[at]!, b.cells[at]!) * (descending ? -1 : 1));
  return summaries.map((row) => ({ ...row, place: ranked.indexOf(row) }));
}
