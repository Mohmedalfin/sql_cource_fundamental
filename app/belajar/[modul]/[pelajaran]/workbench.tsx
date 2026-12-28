"use client";

/** Layar kerja: soal dan data di kiri, query dan hasil di kanan. Di ponsel menjadi tiga tab. */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { SavedTable } from "../../../../content/saved";
import type { Exercise } from "../../../../content/schema";
import { createEngineClient, type CheckResult, type EngineClient } from "../../../../engine/client";
import type { QueryResult } from "../../../../engine/database";
import { SqlEditor } from "../../../_ui/sql-editor";
import { ResultPanel, type Attempt, type ResultTab } from "./result-panel";
import { TaskPanel } from "./task-panel";

type Props = {
  lesson: { id: string; title: string };
  exercise: Exercise;
  /** Hasil yang diminta, dari berkas tersimpan. */
  expected: QueryResult;
  tables: (SavedTable & { note: string })[];
  data: string;
  hiddenData: string;
};

const panels = { task: "Soal dan data", query: "Query", result: "Hasil" };
type Panel = keyof typeof panels;

export function Workbench({ lesson, exercise, expected, tables, data, hiddenData }: Props) {
  const engine = useRef<EngineClient | null>(null);
  const [sql, setSql] = useState(exercise.starter);
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [busy, setBusy] = useState<"loading" | "running" | null>(null);
  const [tab, setTab] = useState<ResultTab>("wanted");
  const [panel, setPanel] = useState<Panel>("task");

  useEffect(() => {
    const client = createEngineClient({ seed: data });
    engine.current = client;
    return () => client.dispose();
  }, [data]);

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
    setBusy(null);
    setAttempt({ sql, result });
    setTab("yours");
    setPanel("result");
  };

  const reset = () => {
    setSql(exercise.starter);
    setAttempt(null);
    setTab("wanted");
  };

  const shown = (name: Panel) => (panel === name ? "" : "max-md:hidden");

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex flex-wrap items-center gap-x-5 border-b-[1.5px] border-ink bg-paper px-4 py-2 md:px-7">
        <Link href="/" className="flex min-h-11 items-center gap-2.5 text-lg font-semibold">
          <Mark />
          BarisSQL
        </Link>
        <p className="border-l-[1.5px] border-dashed border-ink pl-5 font-medium max-md:hidden">
          {lesson.id} {lesson.title}
        </p>
      </header>

      <nav aria-label="Panel" className="sticky top-0 z-10 grid grid-cols-3 border-b-[1.5px] border-ink md:hidden">
        {(Object.keys(panels) as Panel[]).map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={panel === name}
            onClick={() => setPanel(name)}
            className={`min-h-12 px-1.5 text-[15px] font-semibold ${panel === name ? "bg-open" : "bg-paper"}`}
          >
            {panels[name]}
          </button>
        ))}
      </nav>

      <main className="grid flex-1 max-lg:content-start lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <TaskPanel exercise={exercise} columns={expected.columns} tables={tables} className={shown("task")} />
        <div className="flex min-w-0 flex-col">
          <section aria-label="Query" className={`bg-ink text-white ${shown("query")}`}>
            <div className="flex flex-wrap items-center gap-2.5 border-b border-white/20 py-3 pr-3 pl-3 md:pl-[22px]">
              <h2 className="title mr-auto text-[22px] max-md:sr-only">Query-mu</h2>
              <span className="text-[15px] text-haze max-md:hidden">Ctrl + Enter</span>
              <button type="button" onClick={reset} className="min-h-12 border border-drop px-4 font-semibold hover:border-white">
                Ulang dari Awal
              </button>
              <button
                type="button"
                onClick={run}
                aria-disabled={busy !== null}
                className="min-h-12 min-w-32 bg-senja max-md:flex-1 px-5 font-semibold text-ink hover:bg-open aria-disabled:bg-drop"
              >
                {busy === "loading" ? "Memuat…" : busy ? "Menjalankan…" : "Jalankan"}
              </button>
            </div>
            <p className="px-[22px] py-3 text-haze md:hidden">{exercise.prompt}</p>
            <SqlEditor value={sql} onChange={setSql} onRun={run} onFocus={prepare} />
          </section>
          <ResultPanel
            attempt={attempt}
            expected={expected}
            takeaway={exercise.takeaway}
            tab={tab}
            onTab={setTab}
            className={shown("result")}
          />
        </div>
      </main>
    </div>
  );
}

const Mark = () => (
  <span aria-hidden className="flex flex-col gap-[3px]">
    <span className="h-1.5 w-[26px] bg-ink" />
    <span className="ml-1.5 h-1.5 w-[26px] bg-senja" />
    <span className="h-1.5 w-[26px] bg-ink" />
  </span>
);
