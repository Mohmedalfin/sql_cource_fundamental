/** "Coba sendiri" GROUP BY: baris yang sama dikumpulkan menurut kolom yang sedang menyala. */
import type { SqlValue } from "@/engine/database";
import { groupColors, inOrder, seating, type TrayView } from "@/stage/trays";
import type { Cells } from "@/features/animation/table-rows";

/** Kolomnya ditulis menurut urutan tombolnya, karena urutan di GROUP BY tidak mengubah kelompok. */
export const toggleGroup = (columns: string[], chosen: string[], name: string) =>
  columns.filter((item) => (item === name ? !chosen.includes(item) : chosen.includes(item)));

export const groupClause = (chosen: string[]) => `GROUP BY ${chosen.length > 0 ? chosen.join(", ") : "…"}`;

/** Nampan, isinya, dan jumlahnya. `sum` tidak boleh berisi NULL. */
export function gatherRows({ columns, rows }: Cells, chosen: string[], sum: string): TrayView {
  const at = (row: SqlValue[], name: string) => row[columns.indexOf(name)] ?? null;
  const groups = new Map<string, { values: SqlValue[]; members: number[] }>();
  rows.forEach((row, index) => {
    const values = chosen.map((name) => at(row, name));
    const key = JSON.stringify(values);
    groups.set(key, { values, members: [...(groups.get(key)?.members ?? []), index] });
  });
  const gathered = [...groups.values()].sort((a, b) => a.values.reduce((order, value, i) => order || inOrder(value, b.values[i]!), 0));

  const first = chosen[0];
  const color = groupColors(first ? rows.map((row) => at(row, first)) : []);
  const colorOf = (index: number) => (first ? color(at(rows[index]!, first)) : index);
  const trays = gathered.map(({ values, members }) => ({
    key: JSON.stringify(values), color: colorOf(members[0]!), values, size: members.length, name: "", state: "waiting" as const, problem: null,
    counts: [String(members.reduce((total, index) => total + Number(at(rows[index]!, sum)), 0))],
  }));
  const seated = rows.map((cells, index) => {
    const group = gathered.findIndex(({ members }) => members.includes(index));
    return { key: String(index), name: "", cells, color: colorOf(index), group, seat: gathered[group]!.members.indexOf(index), shown: at(cells, sum), floats: { name: "", value: undefined }, state: "waiting" as const, problem: null };
  });
  return {
    phase: "counted", columns, by: chosen, counts: [`SUM(${sum})`], shown: sum, rows: seated, trays, vanished: [],
    resultColumns: [], results: [], sorted: [], limit: null, filled: 0, ...seating(trays, seated, 1), pool: null, gate: null, askable: null,
  };
}

export function describeGroups(chosen: string[], { trays, rows }: TrayView): string {
  if (chosen.length === 0) return `Tanpa GROUP BY, ${rows.length} baris naik ke satu nampan. Hasilnya 1 baris.`;
  const each = chosen.length === 1 ? `tiap ${chosen[0]}` : `tiap pasangan ${new Intl.ListFormat("id").format(chosen)}`;
  return `${trays.length} nampan, satu untuk ${each}. Hasilnya ${trays.length} baris.`;
}
