"use client";

/** Layar soal: soal dan query di kiri, data di kanan. Di ponsel menjadi dua tab. */
import { useEffect, useRef, useState } from "react";
import type { SavedTable } from "../../../../../content/saved";
import type { Exercise } from "../../../../../content/schema";
import { createEngineClient, type CheckResult, type EngineClient } from "../../../../../engine/client";
import type { QueryResult } from "../../../../../engine/database";
import { canStage, momentsOf, settled, type Moment } from "../../../../../stage/process";
import { explainCheck, explainError } from "../../../../_ui/messages";
import { usePlayback } from "../../../../_ui/use-playback";
import { CafeCat } from "../../../../_ui/scenery";
import { DataPanel, type DataView } from "./data-panel";
import frame from "../lesson-frame.module.css";
import { LessonHeader, type LessonLink } from "../lesson-header";
import { LessonSky } from "../lesson-sky";
import styles from "./exercise.module.css";
import { TaskCard } from "./task-card";
import { SpokenVerdict, Verdict } from "./verdict";

type Props = {
  title: string;
  links: LessonLink[];
  exercise: Exercise;
  /** Nomor soal dan jumlahnya. */
  position: [number, number];
  /** Hasil yang diminta, dari berkas tersimpan. */
  expected: QueryResult;
  tables: (SavedTable & { note: string })[];
  data: string;
  hiddenData: string;
};

const panels = { task: "Soal dan query", data: "Data" };
type Panel = keyof typeof panels;

const start: Moment & { hold: number } = { step: 0, tested: 0, hold: 0 };

export function Workbench({ title, links, exercise, position, expected, tables, data, hiddenData }: Props) {
  const engine = useRef<EngineClient | null>(null);
  const verdict = useRef<HTMLDivElement>(null);
  const [sql, setSql] = useState(exercise.starter);
  const [attempt, setAttempt] = useState<{ sql: string; result: CheckResult } | null>(null);
  const [busy, setBusy] = useState<"loading" | "running" | null>(null);
  const [view, setView] = useState<DataView>("tables");
  const [panel, setPanel] = useState<Panel>("task");
  const { frame: moment, play } = usePlayback(start);
  /** Penilaian menunggu prosesnya selesai diputar, atau user mulai melangkah sendiri. */
  const [told, setTold] = useState(false);

  useEffect(() => {
    const client = createEngineClient({ seed: data });
    engine.current = client;
    return () => client.dispose();
  }, [data]);

  // Di ponsel, penilaian yang muncul di bawah editor bisa berada di luar layar.
  useEffect(() => {
    if (attempt && told) verdict.current?.scrollIntoView({ block: "nearest" });
  }, [attempt, told]);

  // Database baru diunduh saat user mulai menulis. Kegagalannya muncul saat Jalankan.
  const prepare = () => void engine.current?.ready().catch(() => {});

  const run = async () => {
    const client = engine.current;
    if (!client || busy) return;
    setBusy("loading");
    void client.ready().then(() => setBusy((now) => now && "running"), () => {});
    const { solution, ordered } = exercise;
    const result: CheckResult = await client.check(sql, { solution, ordered, hiddenData });
    if (engine.current !== client) return;
    const hasRows = result.ok && result.check.trace !== null;
    setBusy(null);
    setAttempt({ sql, result });
    const trace = result.ok ? result.check.trace : null;
    const animated = trace !== null && canStage(trace);
    setTold(!animated);
    if (animated) play(momentsOf(trace), 0, () => setTold(true));
    setView((now) => (hasRows ? "yours" : now === "yours" ? "tables" : now));
    setPanel(hasRows ? "data" : "task");
  };

  const reset = () => {
    setSql(exercise.starter);
    setAttempt(null);
    setView("tables");
  };

  const check = attempt?.result.ok ? attempt.result.check : null;
  const staged = check?.trace && canStage(check.trace) ? check.trace : null;
  const goTo = (step: number, replay: boolean) => {
    if (!staged) return;
    setTold(true);
    const moments = momentsOf(staged).filter((item) => item.step === step);
    play(replay ? moments : [{ ...settled(staged, step), hold: 0 }]);
  };

  const replay = () => {
    if (staged) play(momentsOf(staged), 0, () => setTold(true));
  };

  const cause = check?.cause;
  const showCause = staged && cause ? () => {
    setView("yours");
    setPanel("data");
    goTo(cause.step, false);
  } : undefined;

  // Setelah teksnya diubah, letak klausanya tidak lagi cocok dengan yang dijalankan.
  const follows = staged !== null && view === "yours" && attempt?.sql === sql;
  const lit = follows ? staged.steps[moment.step]!.sqlRange : null;
  const pick = (position: number) => {
    if (!follows) return;
    const step = staged.steps.findIndex(({ sqlRange: [from, to] }) => from <= position && position <= to);
    if (step >= 0 && step !== moment.step) goTo(step, false);
  };

  const message = attempt && told && (attempt.result.ok
    ? explainCheck(attempt.result.check, attempt.sql, exercise.takeaway)
    : explainError(attempt.result.error));

  // Di ponsel, penilaiannya memberi tempat ke panggung selama user melihat langkah lain.
  const ended = check?.trace != null && (!staged || view !== "yours" || moment.step === staged.steps.length - 1);

  return (
    <div className={`${frame.base} ${frame.sky} ${styles.screen}`} data-panel={panel}>
      <LessonSky />
      <LessonHeader title={title} links={links} current={position[0]} />

      <nav aria-label="Bagian layar" className={styles.panels}>
        {(Object.keys(panels) as Panel[]).map((name) => (
          <button key={name} type="button" aria-pressed={panel === name} onClick={() => setPanel(name)}>
            {panels[name]}
          </button>
        ))}
      </nav>

      <main className={styles.main}>
        <section aria-label="Soal dan query" className={styles.left}>
          <TaskCard
            exercise={exercise}
            position={position}
            columns={expected.columns}
            sql={sql}
            busy={busy}
            solved={told && check?.verdict.status === "correct"}
            lit={lit}
            onPick={pick}
            onChange={setSql}
            onRun={run}
            onReset={reset}
            onFocus={prepare}
          />
          <div className={styles.spot}>
            <div ref={verdict} role="status">
              {message && <SpokenVerdict message={message} onCause={showCause} check={check} source={tables.find((table) => table.name === exercise.table)!} />}
            </div>
            {!message && <CafeCat className={styles.cat} viewBox="20 24 340 164" />}
          </div>
        </section>
        <section aria-label="Data" className={styles.right}>
          <div role="status" className={styles.phoneVerdict}>{message && ended && <Verdict message={message} onCause={showCause} />}</div>
          <DataPanel exercise={exercise} expected={expected} tables={tables} check={check} view={view} onView={setView} moment={moment} onStep={goTo} onReplay={replay} />
        </section>
      </main>
    </div>
  );
}
