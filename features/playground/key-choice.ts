/** "Pilih kuncinya": baris yang tersambung kalau kolom ini menjadi kunci. Dicocokkan dengan PostgreSQL di tests/features/key-choice.test.ts. */
import type { KeyPlay } from "@/content/schema";
import type { Cells } from "@/features/animation/table-rows";

/** Nomor baris kiri dan kanan yang kuncinya sama. NULL tidak sama dengan apa pun. */
export function matchRows(left: Cells, leftKey: string, right: Cells, rightKey: string): [number, number][] {
  const [from, to] = [left.columns.indexOf(leftKey), right.columns.indexOf(rightKey)];
  return left.rows.flatMap((row, a) => right.rows.flatMap((other, b): [number, number][] => (row[from] !== null && row[from] === other[to] ? [[a, b]] : [])));
}

export const clauseOf = ({ table, other }: KeyPlay, column: string) => `JOIN ${other.table} ON ${other.table}.${other.key} = ${table}.${column}`;
