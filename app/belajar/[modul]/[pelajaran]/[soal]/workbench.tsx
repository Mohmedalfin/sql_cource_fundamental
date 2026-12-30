"use client";

/** Layar soal: soal dan query di kiri, data di kanan. Di ponsel menjadi dua tab. */
import { useEffect, useRef, useState } from "react";
import { lessonPath } from "../../../../../content/paths";
import type { SavedTable } from "../../../../../content/saved";
import type { Clue, Exercise } from "../../../../../content/schema";
import type { CheckResult } from "../../../../../engine/client";
import type { QueryResult } from "../../../../../engine/database";
import { askAbout, blamedAt, canStage, momentAt, momentsOf, settled, writtenAt, type Moment } from "../../../../../stage/process";
import { canTray } from "../../../../../stage/trays";
import { explainCheck, explainError, loadingMessage } from "../../../../_ui/messages";
import { nextStep, progress, solvedOf, useLessonProgress } from "../../../../_ui/progress";
import { usePlayback } from "../../../../_ui/use-playback";
import { CafeCat } from "../../../../_ui/scenery";
import { DataPanel, type DataView } from "./data-panel";
import { useEngine } from "../engine-provider";
import frame from "../lesson-frame.module.css";
import { LessonHeader } from "../lesson-header";
import type { LessonInfo } from "../lesson-info";
import { LessonSky } from "../lesson-sky";
import styles from "./exercise.module.css";
import { TaskCard } from "./task-card";
import { SpokenVerdict, Verdict } from "./verdict";

type Props = {
  lesson: LessonInfo;
  number: number;
  exercise: Exercise;
  clues?: Clue[];
  /** Hasil yang diminta, dari berkas tersimpan. */
  expected: QueryResult;
  tables: (SavedTable & { note: string })[];
  hiddenData: string;
};

const panels = { task: "Soal dan query", data: "Data" };
type Panel = keyof typeof panels;

const start: Moment & { hold: number } = { step: 0, tested: 0, hold: 0 };

export function Workbench({ lesson, number, exercise, clues, expected, tables, hiddenData }: Props) {
  const engine = useEngine();
  const verdict = useRef<HTMLDivElement>(null);
  const saved = useLessonProgress(lesson.address);
  const sql = saved[number]?.sql ?? exercise.starter;
  const setSql = (text: string) => progress.saveQuery(lesson.address, number, text === exercise.starter ? null : text);
  const [attempt, setAttempt] = useState<{ sql: string; result: CheckResult } | null>(null);
  const [busy, setBusy] = useState<"loading" | "running" | null>(null);
  const [view, setView] = useState<DataView>("tables");
  const [panel, setPanel] = useState<Panel>("task");
  const { frame: moment, play } = usePlayback(start);
  /** Penilaian menunggu prosesnya selesai diputar, atau user mulai melangkah sendiri. */
  const [told, setTold] = useState(false);

  /** Unduhan yang cepat tidak perlu dijelaskan. */
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (busy !== "loading") return setSlow(false);
    const timer = setTimeout(() => setSlow(true), 1500);
    return () => clearTimeout(timer);
  }, [busy]);

  // Di ponsel, penilaian yang muncul di bawah editor bisa berada di luar layar.
  useEffect(() => {
    if (slow || (attempt && told)) verdict.current?.scrollIntoView({ block: "nearest" });
  }, [slow, attempt, told]);

  // Database baru diunduh saat user mulai menulis. Kegagalannya muncul saat Jalankan.
  const prepare = () => void engine().ready().catch(() => {});

  const run = async () => {
    if (busy) return;
    const client = engine();
    setBusy("loading");
    void client.ready().then(() => setBusy((now) => now && "running"), () => {});
    const { solution, ordered } = exercise;
    const result: CheckResult = await client.check(sql, { solution, ordered, hiddenData });
    const hasRows = result.ok && result.check.trace !== null;
    setBusy(null);
    setAttempt({ sql, result });
    const trace = result.ok ? result.check.trace : null;
    const animated = trace !== null && (canStage(trace) || canTray(trace));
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
  const staged = check?.trace && (canStage(check.trace) || canTray(check.trace)) ? check.trace : null;
  const goTo = (step: number, replay: boolean) => {
    if (!staged) return;
    setTold(true);
    const moments = momentsOf(staged).filter((item) => item.step === step);
    play(replay ? moments : [{ ...settled(staged, step), hold: 0 }]);
  };

  const ask = (key: string) => {
    if (!staged) return;
    setTold(true);
    play([{ ...askAbout(staged, moment, key), hold: 0 }]);
  };

  const replay = () => {
    if (staged) play(momentsOf(staged), 0, () => setTold(true));
  };

  // Ditandai setelah prosesnya selesai diputar, atau saat user pergi sebelum itu.
  const solved = check?.verdict.status === "correct";
  useEffect(() => {
    if (!solved) return;
    const mark = () => progress.markSolved(lesson.address, number);
    if (!told) return mark;
    mark();
  }, [solved, told, lesson.address, number]);
  const next = nextStep(number, [...solvedOf(saved), number], lesson.exercises.length);
  const onward = solved ? {
    href: lessonPath(lesson.address, next),
    label: next === "selesai" ? "Lihat ringkasan" : next > number ? "Soal berikutnya" : `Kerjakan Soal ${next}`,
  } : undefined;

  const cause = check?.cause;
  const showCause = staged && cause ? () => {
    setView("yours");
    setPanel("data");
    setTold(true);
    play([{ ...blamedAt(staged, cause), hold: 0 }]);
  } : undefined;

  // Setelah teksnya diubah, letak klausanya tidak lagi cocok dengan yang dijalankan.
  const follows = staged !== null && view === "yours" && attempt?.sql === sql;
  const lit = follows ? writtenAt(staged, moment) : null;
  const pick = (position: number) => {
    if (!follows) return;
    const next = momentAt(staged, position);
    if (!next || (next.step === moment.step && next.tested === moment.tested)) return;
    setTold(true);
    play([{ ...next, hold: 0 }]);
  };

  const message = slow ? loadingMessage : attempt && told && (attempt.result.ok
    ? explainCheck(attempt.result.check, attempt.sql, exercise)
    : explainError(attempt.result.error, attempt.sql));

  // Di ponsel, penilaiannya memberi tempat ke panggung selama user melihat langkah lain.
  const ended = check?.trace != null && (!staged || view !== "yours" || moment.step === staged.steps.length - 1);

  return (
    <div className={`${frame.base} ${frame.sky} ${styles.screen}`} data-panel={panel}>
      <LessonSky />
      <LessonHeader lesson={lesson} current={number} />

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
            clues={clues}
            columns={expected.columns}
            sql={sql}
            busy={busy}
            solved={told && solved}
            lit={lit}
            onPick={pick}
            onChange={setSql}
            onRun={run}
            onReset={reset}
            onFocus={prepare}
          />
          <div className={styles.spot}>
            <div ref={verdict} role="status">
              {message && <SpokenVerdict message={message} onCause={showCause} onward={onward} check={check} source={tables.find((table) => table.name === exercise.table)!} />}
            </div>
            {!message && <CafeCat className={styles.cat} viewBox="20 24 340 164" />}
          </div>
        </section>
        <section aria-label="Data" className={styles.right}>
          <div role="status" className={styles.phoneVerdict}>{message && ended && <Verdict message={message} onCause={showCause} onward={onward} />}</div>
          <DataPanel exercise={exercise} expected={expected} tables={tables} check={check} view={view} onView={setView} moment={moment} onStep={goTo} onAsk={ask} onReplay={replay} />
        </section>
      </main>
    </div>
  );
}
