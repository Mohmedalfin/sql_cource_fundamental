/** Tiga tampilan tabel: data kedai, hasil yang diminta, dan hasil user. */
import { useState } from "react";
import type { SavedColumn, SavedTable } from "../../../../content/saved";
import type { Exercise } from "../../../../content/schema";
import type { QueryResult } from "../../../../engine/database";
import type { AnswerCheck, Difference } from "../../../../engine/grade";
import { LivingTable } from "../../../_ui/living-table";
import { resultRows, tableRows } from "../../../_ui/table-rows";
import { Confetti, Flag } from "./celebration";
import styles from "./lesson.module.css";

export type DataView = "tables" | "wanted" | "yours";
const views: Record<DataView, string> = { tables: "Data kedai", wanted: "Yang diminta", yours: "Hasilmu" };

type Props = {
  exercise: Exercise;
  expected: QueryResult;
  tables: (SavedTable & { note: string })[];
  check: AnswerCheck | null;
  view: DataView;
  onView: (view: DataView) => void;
};

export function DataPanel({ exercise, expected, tables, check, view, onView }: Props) {
  const [open, setOpen] = useState(exercise.table);
  const table = tables.find((item) => item.name === open)!;
  const main = tables.find((item) => item.name === exercise.table)!;
  const source = { columns: main.columns.map((column) => column.name), rows: main.rows };
  const yours = check?.trace ? (check.trace.result as QueryResult) : null;
  const solved = check?.verdict.status === "correct";
  const difference = check?.verdict.status === "wrong" ? check.verdict.difference : null;

  return (
    <>
      <div className={styles.views}>
        {(Object.keys(views) as DataView[]).map((name) => (
          <button key={name} type="button" aria-pressed={view === name} disabled={name === "yours" && !yours} onClick={() => onView(name)}>
            {views[name]}
          </button>
        ))}
      </div>

      {view === "tables" && (
        <>
          <div className={styles.tables}>
            {tables.map(({ name }) => (
              <button key={name} type="button" aria-pressed={name === open} onClick={() => setOpen(name)}>{name}</button>
            ))}
          </div>
          <p className={styles.note}>{table.rows.length} baris. {table.note}</p>
          <LivingTable
            label={`Isi tabel ${table.name}`}
            columns={table.columns.map((column) => ({ name: column.name, hint: hintOf(column) }))}
            rows={tableRows(table.rows)}
          />
        </>
      )}
      {view === "wanted" && (
        <>
          <p className={styles.note}>Query-mu benar kalau hasilnya sama dengan tabel ini.</p>
          <div className={styles.resultTable}>
            <LivingTable label="Hasil yang diminta" columns={named(expected.columns)} rows={resultRows(expected, expected, null, source)} />
            {expected.columns.length < 3 && <Flag />}
          </div>
        </>
      )}
      {view === "yours" && yours && (
        <>
          <p className={styles.note}>{describe(yours, difference, solved)}</p>
          <div className={styles.resultTable}>
            <LivingTable label="Hasilmu" columns={named(yours.columns)} rows={resultRows(yours, expected, difference, source)} cheering={solved} />
            {solved && yours.columns.length < 3 && <Flag />}
            {solved && <Confetti />}
          </div>
        </>
      )}
    </>
  );
}

const named = (columns: string[]) => columns.map((name) => ({ name }));

function describe({ rows }: QueryResult, difference: Difference | null, solved: boolean): string {
  if (solved) return `Hasilmu ${rows.length} baris, sama dengan yang diminta.`;
  const parts = [
    `Hasilmu ${rows.length} baris.`,
    difference?.missing.length && "Yang bergaris putus-putus diminta soal, tetapi tidak ada di hasilmu.",
    difference?.extra.length && "Yang bertanda merah ikut tampil, padahal tidak diminta.",
  ];
  return parts.filter(Boolean).join(" ");
}

function hintOf({ key, references, type }: SavedColumn): string {
  if (key) return "kunci";
  if (references) return `ke ${references}`;
  if (type === "text") return "teks";
  if (type === "date") return "tanggal";
  return /^(integer|bigint|numeric)/.test(type) ? "angka" : type;
}
