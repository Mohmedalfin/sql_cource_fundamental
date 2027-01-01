/** Tiga tampilan tabel: data kedai, hasil yang diminta, dan hasil user. */
import { useState } from "react";
import type { SavedColumn, SavedTable } from "@/content/saved";
import type { Exercise } from "@/content/schema";
import type { QueryResult } from "@/engine/database";
import type { AnswerCheck } from "@/engine/grade";
import { joinStageAt } from "@/stage/join";
import { isSole, stageAt, stopsOf, type Moment } from "@/stage/process";
import { stageFor } from "@/stage/stages";
import { trayStageAt } from "@/stage/trays";
import { groupedColumns, joinsTables, resultTint } from "@/features/animation/grouped";
import { Highlighted } from "@/components/highlighted";
import { JoinStage } from "@/features/animation/join-stage";
import { blamesPairs, joinCaption } from "@/features/animation/join-text";
import { LivingStage } from "@/features/animation/living-stage";
import { LivingTable } from "@/features/animation/living-table";
import { captionOf, describeResult } from "@/features/animation/process-text";
import { StepBar } from "@/features/animation/step-bar";
import { resultRows, rowName, tableRows, type TableRow } from "@/features/animation/table-rows";
import { TrayStage } from "@/features/animation/tray-stage";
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
  const yourRows = yours ? resultRows(yours, expected, difference, source, resultTint(check!.trace!.sql, source)) : [];

  const stageName = check?.trace ? stageFor(check.trace) : null;
  const staged = stageName && check!.trace;
  const Stage = stageName && stages[stageName];
  // Deretan langkah yang panjang butuh tempat lebih.
  const long = staged?.steps.some((step) => step.kind === "group" && (!isSole(step) || staged.steps.length > 3)) || (stageName === "join" && stopsOf(staged!).length > 3);

  return (
    <>
      <div className={styles.controls} data-long={long || undefined}>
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
            rows={tableRows(table.rows, joinsTables(exercise.solution) ? table.name : undefined)}
          />
        </>
      )}
      {view === "wanted" && (
        <>
          <p className={styles.note}>Query-mu benar kalau hasilnya sama dengan tabel ini.</p>
          <LivingTable label="Hasil yang diminta" columns={named(expected.columns)} rows={resultRows(expected, expected, null, source, resultTint(exercise.solution, source))} />
          <Finish arrived={[]} />
        </>
      )}
      {view === "yours" && Stage && <Stage check={check!} table={exercise.table} moment={moment} results={yourRows} onAsk={onAsk} />}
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
  const results = withoutCut(check, all);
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

/** Query dua tabel. Garis, pasangan, dan tempat barisnya dari stage/join.ts. */
function Joining({ check, table, moment, results: all, onAsk }: ProcessProps) {
  const trace = check.trace!;
  const results = blamesPairs(check) ? present(all) : withoutCut(check, all);
  const ended = moment.step === trace.steps.length - 1;
  const slotsOf = (state: TableRow["state"]) => (ended ? results.flatMap((row, slot) => (row.state === state ? [slot] : [])) : []);
  const gaps = slotsOf("missing");
  const solved = check.verdict.status === "correct";
  const view = joinStageAt(trace, moment, { cause: check.cause, gaps, extra: slotsOf("extra") });
  return (
    <>
      <p className={`${styles.note} ${styles.caption}`} aria-live="polite"><Highlighted {...joinCaption(check, view, moment)} /></p>
      <JoinStage
        label="Hasilmu"
        step={moment.step}
        view={view}
        onAsk={onAsk}
        ghosts={gaps.map((slot) => ({ slot, name: rowName(trace.result.columns, results[slot]!.cells, table) }))}
        celebrates={solved}
        finish={solved && ended ? <Finish arrived={results.map((row) => row.color)} /> : undefined}
      />
    </>
  );
}

const present = (rows: TableRow[]) => rows.filter((row) => row.state !== "missing");

/** Yang terpotong LIMIT sudah punya tempat di bawah garisnya, jadi tidak ditulis dua kali. */
const withoutCut = ({ trace, cause }: AnswerCheck, rows: TableRow[]) =>
  (trace!.steps[cause?.step ?? -1]?.kind === "limit" ? present(rows) : rows);

const stages = { rows: Process, trays: Gathering, join: Joining };

function hintOf({ key, references, type }: SavedColumn): string {
  if (key) return "kunci";
  if (references) return `ke ${references}`;
  if (type === "text") return "teks";
  if (type === "date") return "tanggal";
  return /^(integer|bigint|numeric)/.test(type) ? "angka" : type;
}
