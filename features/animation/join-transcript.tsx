/** Isi panggung JOIN sebagai tabel biasa untuk pembaca layar, karena barisnya di layar terpisah menjadi dua dan bertumpuk. */
import type { SqlValue } from "@/engine/database";
import type { JoinView } from "@/stage/join";
import styles from "./join-stage.module.css";

type Props = { label: string; view: JoinView; ghosts: { slot: number; name: string }[] };

type Written = { columns: string[]; rows: { state?: string; cells: SqlValue[] }[] };

export function JoinTranscript({ label, view, ghosts }: Props) {
  const { columns, rows } = written(view, ghosts);
  return (
    <table aria-label={label} className={styles.spoken}>
      <thead><tr>{columns.map((name, at) => <th key={at} scope="col">{name}</th>)}</tr></thead>
      <tbody>
        {rows.map(({ state, cells }, index) => (
          <tr key={index} data-state={state ?? "normal"}>{cells.map((value, at) => <td key={at}>{value ?? "NULL"}</td>)}</tr>
        ))}
      </tbody>
    </table>
  );
}

const nobody = "tanpa pasangan";

function written({ phase, tables: [left, right], halves, lines, merged, resultColumns, results }: JoinView, ghosts: Props["ghosts"]): Written {
  if (phase === "from") return { columns: left.columns, rows: left.rows.map((row) => ({ cells: row.cells as SqlValue[] })) };
  if (phase === "result") {
    const shown = results.filter((row) => !row.cut).map((row) => ({ slot: row.slot, state: row.problem ?? undefined, cells: row.cells as SqlValue[] }));
    const missing = ghosts.map(({ slot, name }) => ({ slot, state: "missing", cells: [name, "tidak ada di hasilmu"] }));
    return { columns: resultColumns, rows: [...shown, ...missing].sort((a, b) => a.slot - b.slot) };
  }
  if (phase === "merged") {
    const partOf = (side: 0 | 1, slot: number) => {
      const row = halves.find((half) => half.side === side && half.joined === slot)?.row ?? null;
      return row === null ? [left, right][side]!.columns.map(() => null) : [left, right][side]!.rows[row]!.cells as SqlValue[];
    };
    const columns = [left, right].flatMap((table) => table.columns.map((name) => `${table.name}.${name}`));
    return { columns, rows: Array.from({ length: merged }, (_, slot) => ({ cells: [...partOf(0, slot), ...partOf(1, slot)] })) };
  }
  const met = lines.filter((line) => line.kind !== "wanted").map((line) => ({ cells: [left.rows[line.left]!.name, right.rows[line.right]!.name] }));
  const alone = phase === "lines" ? halves.filter((half) => half.row !== null && half.joined === null).map((half) => ({
    cells: half.side === 0 ? [left.rows[half.row!]!.name, nobody] : [nobody, right.rows[half.row!]!.name],
  })) : [];
  return { columns: [left.name, right.name], rows: [...met, ...alone] };
}
