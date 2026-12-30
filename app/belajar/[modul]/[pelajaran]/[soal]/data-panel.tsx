/** Tiga tampilan tabel: data kedai, hasil yang diminta, dan hasil user. */
import { useState } from "react";
import type { SavedColumn, SavedTable } from "../../../../../content/saved";
import type { Exercise } from "../../../../../content/schema";
import type { QueryResult } from "../../../../../engine/database";
import type { AnswerCheck } from "../../../../../engine/grade";
import { canStage, isSole, stageAt, type Moment } from "../../../../../stage/process";
import { canTray, trayStageAt } from "../../../../../stage/trays";
import { colorByGroup, groupedColumns } from "../../../../_ui/grouped";
import { Highlighted } from "../../../../_ui/highlighted";
import { LivingStage } from "../../../../_ui/living-stage";
import { LivingTable } from "../../../../_ui/living-table";
import { captionOf, describeResult } from "../../../../_ui/process-text";
import { StepBar } from "../../../../_ui/step-bar";
import { resultRows, rowName, tableRows, type TableRow } from "../../../../_ui/table-rows";
import { TrayStage } from "../../../../_ui/tray-stage";
import { Finish } from "./finish";
import styles from "./exercise.module.css";

export type DataView = "tables" | "wanted" | "yours";
const views: Record<DataView, string> = { tables: "Data kedai", wanted: "Yang diminta", yours: "Hasilmu" };

type Props = {
  exercise: Exercise;
  expected: QueryResult;
  tables: (SavedTable & { note: string })[];
  check: AnswerCheck | null;
  view: DataView;
  onView: (view: DataView) => void;
  moment: Moment;
  /** `replay`: putar ulang langkahnya, tidak langsung ke keadaan akhir. */
  onStep: (step: number, replay: boolean) => void;
  onReplay: () => void;
  /** User ingin tahu kenapa baris ini lolos atau terbuang. */
  onAsk: (key: string) => void;
};

export function DataPanel({ exercise, expected, tables, check, view, onView, moment, onStep, onReplay, onAsk }: Props) {
  const [open, setOpen] = useState(exercise.table);
  const table = tables.find((item) => item.name === open)!;
  const main = tables.find((item) => item.name === exercise.table)!;
  const source = { columns: main.columns.map((column) => column.name), rows: main.rows };
  const yours = check?.trace ? (check.trace.result as QueryResult) : null;
  const solved = check?.verdict.status === "correct";
  const difference = check?.verdict.status === "wrong" ? check.verdict.difference : null;
  const yourRows = yours ? resultRows(yours, expected, difference, source, colorByGroup(check!.trace!.sql, source)) : [];

  const staged = check?.trace && (canStage(check.trace) || canTray(check.trace)) ? check.trace : null;

  return (
    <>
      <div className={styles.controls} data-long={staged?.steps.some((step) => step.kind === "group" && (!isSole(step) || staged.steps.length > 3)) || undefined}>
        <div className={styles.views}>
          {(Object.keys(views) as DataView[]).map((name) => (
            <button key={name} type="button" aria-pressed={view === name} disabled={name === "yours" && !yours} onClick={() => onView(name)}>
              {views[name]}
            </button>
          ))}
        </div>
        {view === "yours" && staged && <StepBar trace={staged} current={moment.step} onStep={onStep} onReplay={onReplay} />}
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
          <LivingTable label="Hasil yang diminta" columns={named(expected.columns)} rows={resultRows(expected, expected, null, source, colorByGroup(exercise.solution, source))} />
          <Finish arrived={[]} />
        </>
      )}
      {view === "yours" && check && staged && canTray(staged) && <Gathering check={check} table={exercise.table} moment={moment} results={yourRows} onAsk={onAsk} />}
      {view === "yours" && check && staged && !canTray(staged) && <Process check={check} table={exercise.table} moment={moment} results={yourRows} onAsk={onAsk} />}
      {view === "yours" && check && yours && !staged && (
        <>
          <p className={styles.note}>{describeResult(check)} Prosesnya belum bisa digambar untuk query ini.</p>
          <LivingTable label="Hasilmu" columns={named(yours.columns)} rows={yourRows} cheering={solved} />
          {solved && <Finish arrived={yourRows.map((row) => row.color)} />}
        </>
      )}
    </>
  );
}

const named = (columns: string[]) => columns.map((name) => ({ name }));

type ProcessProps = Pick<Props, "moment" | "onAsk"> & { check: AnswerCheck; table: string; results: TableRow[] };

/** Query user langkah demi langkah. Di langkah terakhir, baris yang hilang ikut ditandai. */
function Process({ check, table, moment, results, onAsk }: ProcessProps) {
  const trace = check.trace!;
  const caption = captionOf(check, moment);
  const ended = moment.step === trace.steps.length - 1;
  const slotsOf = (state: TableRow["state"]) => (ended ? results.flatMap((row, slot) => (row.state === state ? [slot] : [])) : []);
  const gaps = slotsOf("missing");
  const solved = check.verdict.status === "correct";
  const view = stageAt(trace, moment, { cause: check.cause, gaps, extra: slotsOf("extra") });
  return (
    <>
      <p className={`${styles.note} ${styles.caption}`} aria-live={view.askable && !view.gate?.asking ? "polite" : "off"}><Highlighted {...caption} /></p>
      <LivingStage
        label="Hasilmu"
        step={moment.step}
        view={view}
        counting={moment.step > 0}
        ghosts={gaps.map((slot) => ({ slot, name: rowName(trace.result.columns, results[slot]!.cells, table), cells: results[slot]!.cells }))}
        celebrates={solved}
        asked={moment.asked}
        onAsk={onAsk}
        finish={solved && ended ? <Finish arrived={results.map((row) => row.color)} /> : undefined}
      />
    </>
  );
}

/** Query dengan GROUP BY. Warna dan tempat barisnya dari stage/trays.ts. */
function Gathering({ check, table, moment, results: all, onAsk }: ProcessProps) {
  const trace = check.trace!;
  // Yang terpotong LIMIT sudah punya tempat di bawah garisnya, jadi tidak ditulis dua kali.
  const results = trace.steps[check.cause?.step ?? -1]?.kind === "limit" ? all.filter((row) => row.state !== "missing") : all;
  const ended = moment.step === trace.steps.length - 1;
  const slotsOf = (state: TableRow["state"]) => (ended ? results.flatMap((row, slot) => (row.state === state ? [slot] : [])) : []);
  const gaps = slotsOf("missing");
  const solved = check.verdict.status === "correct";
  const grouped = groupedColumns(trace.sql);
  const view = trayStageAt(trace, moment, { cause: check.cause, gaps, extra: slotsOf("extra") });
  return (
    <>
      <p className={`${styles.note} ${styles.caption}`} aria-live={view.gate?.asking ? "off" : "polite"}><Highlighted {...captionOf(check, moment)} /></p>
      <TrayStage
        label="Hasilmu"
        step={moment.step}
        view={view}
        asked={moment.asked}
        onAsk={onAsk}
        ghosts={gaps.map((slot) => ({ slot, name: rowName(trace.result.columns, results[slot]!.cells, table, grouped) }))}
        celebrates={solved}
        finish={solved && ended ? <Finish arrived={results.map((row) => row.color)} /> : undefined}
      />
    </>
  );
}

function hintOf({ key, references, type }: SavedColumn): string {
  if (key) return "kunci";
  if (references) return `ke ${references}`;
  if (type === "text") return "teks";
  if (type === "date") return "tanggal";
  return /^(integer|bigint|numeric)/.test(type) ? "angka" : type;
}
