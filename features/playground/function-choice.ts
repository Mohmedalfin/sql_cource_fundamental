/** "Coba sendiri" fungsi ringkasan: baris yang sama dihitung dengan fungsi lain, dan yang tidak dipakai tertidur. */
import type { SqlValue } from "@/engine/database";
import type { StageView } from "@/stage/process";
import { fillTray } from "@/stage/summary";
import { inOrder } from "@/stage/trays";
import { sentenceStart } from "@/features/animation/condition-text";
import { formatCell, rowName, type Cells } from "@/features/animation/table-rows";

/** `column` boleh "*", hanya untuk COUNT. */
export type FunctionChoice = { name: "COUNT" | "SUM" | "AVG" | "MIN" | "MAX"; column: string };

export const writeCall = ({ name, column }: FunctionChoice) => `${name}(${column})`;

const filledIn = ({ columns, rows }: Cells, column: string) => rows.map((row) => row[columns.indexOf(column)] ?? null).filter((value) => value !== null);
const total = (values: string[]) => values.reduce((sum, value) => sum + Number(value), 0);

/** Isi kolomnya tidak boleh NULL semua. */
function resultOf(source: Cells, { name, column }: FunctionChoice): SqlValue {
  if (column === "*") return String(source.rows.length);
  const values = filledIn(source, column);
  switch (name) {
    case "COUNT": return String(values.length);
    case "SUM": return String(total(values));
    case "AVG": return String(total(values) / values.length);
    case "MIN": return [...values].sort(inOrder)[0]!;
    case "MAX": return [...values].sort(inOrder).at(-1)!;
  }
}

export function summarize(source: Cells, choice: FunctionChoice): StageView {
  const rows = source.rows.map((cells, index) => ({ key: String(index), cells }));
  return {
    columns: source.columns,
    rows: rows.map(({ key, cells }, color) => ({ key, name: "", cells, color, place: "tray", slot: color, tucked: false, state: "waiting", problem: null })),
    slots: rows.length, filled: 1, pool: null, gate: null, askable: false,
    tray: fillTray({
      columns: source.columns, rows, phase: "seated", written: 1,
      notes: [{ title: writeCall(choice), value: resultOf(source, choice), problem: false }],
    }),
  };
}

const MOST_NAMED = 3;

export function describeCall(source: Cells, choice: FunctionChoice, table: string): string {
  const { name, column } = choice;
  const { columns, rows } = source;
  const holds = (value: SqlValue) => rows.filter((row) => (row[columns.indexOf(column)] ?? null) === value).map((row) => rowName(columns, row, table));
  const named = (names: string[]) => (names.length > MOST_NAMED ? `${names.length} baris` : new Intl.ListFormat("id").format(names));
  if (column === "*") return "Semua baris dihitung, apa pun isinya.";
  const empty = holds(null);
  const skipped = empty.length > 0 && `Kolom ${column} di ${named(empty)} berisi NULL, jadi barisnya dilewati.`;
  const used = filledIn(source, column);
  const told = {
    COUNT: () => skipped || `Kolom ${column} terisi di semua baris.`,
    SUM: () => skipped || `${sentenceStart(column)} dari semua baris dijumlahkan.`,
    AVG: () => `${formatCell(String(total(used)), true)} dibagi ${used.length} baris.${skipped ? ` ${skipped}` : ""}`,
    MIN: () => `Semua ${column} dibandingkan. Yang terkecil ada di ${named(holds(resultOf(source, choice)))}.`,
    MAX: () => `Semua ${column} dibandingkan. Yang terbesar ada di ${named(holds(resultOf(source, choice)))}.`,
  };
  return told[name]();
}
