"use client";

/** Contoh animasi pelajaran 6.5. Memakai Trace tersimpan, jadi database tidak dimuat. */
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { totalDobel } from "../../../content/demos/total-dobel";
import { SqlView } from "../../../stage/SqlView";
import { Stage } from "../../../stage/Stage";
import { changesOf, joinSides, tablesOf, watchedTotal, workingRows } from "../../../stage/read";

const { trace, notes, keep, watch, title, problem } = totalDobel;
const last = trace.steps.length - 1;
const thousands = new Intl.NumberFormat("id-ID");

const tableNames = tablesOf(trace).map((table) => table.name);
const stepNames = trace.steps.map((step, i) => {
  const table = tableNames[trace.steps.slice(0, i + 1).filter((item) => item.kind === "scan").length - 1];
  if (step.kind === "scan") return `Baca ${table}`;
  if (step.kind === "join") return `JOIN ${table}`;
  return step.kind === "group" ? "GROUP BY" : "SELECT";
});

type View = { index: number; origin: number | null; replay: number };

export function LessonDemo() {
  const [view, setView] = useState<View>({ index: 0, origin: null, replay: 0 });
  const { index } = view;

  const goTo = useCallback((next: number) => {
    setView((now) =>
      next < 0 || next > last || next === now.index ? now : { ...now, index: next, origin: now.index },
    );
  }, []);
  // Dihitung dari keadaan terbaru, supaya tombol yang ditekan beruntun tidak hilang.
  const move = useCallback((delta: 1 | -1) => {
    setView((now) => {
      const next = now.index + delta;
      return next < 0 || next > last ? now : { ...now, index: next, origin: now.index };
    });
  }, []);
  // Mengulang berarti berangkat lagi dari langkah sebelumnya.
  const repeat = useCallback(() => {
    setView((now) => ({ index: now.index, origin: Math.max(0, now.index - 1), replay: now.replay + 1 }));
  }, []);

  useEffect(() => {
    const wanted = Number(new URLSearchParams(window.location.search).get("langkah")) - 1;
    if (Number.isInteger(wanted) && wanted > 0 && wanted <= last) {
      setView({ index: wanted, origin: null, replay: 1 });
    }
  }, []);

  useEffect(() => {
    // Alamat tiap langkah berbeda supaya bisa dibagikan.
    if (view.origin !== null) window.history.replaceState(null, "", `?langkah=${index + 1}`);
  }, [index, view.origin]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === "ArrowRight") move(1);
      else if (event.key === "ArrowLeft") move(-1);
      else if (event.key.toLowerCase() === "r") repeat();
      else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [move, repeat]);

  const step = trace.steps[index]!;
  const note = notes[step.id]!;
  const issue = step.kind === "join" ? step.issues[0] : undefined;

  return (
    <main className="mx-auto max-w-[82rem] px-4 py-6 sm:px-6 lg:py-8">
      <header className="mb-6 max-w-3xl">
        <Link href="/" className="text-sm font-semibold text-muted underline-offset-4 hover:underline">BarisSQL</Link>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">{title}</h1>
        <p className="mt-3 border-l-4 border-senja pl-4 text-pretty">
          <span className="font-semibold">Pemilik kedai:</span> “{problem}”
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,13fr)_minmax(0,7fr)]">
        <section aria-label="Panggung" className="min-w-0">
          <Numbers index={index} />
          <Stage
            trace={trace}
            index={index}
            origin={view.origin}
            replay={view.replay}
            keep={keep}
            watch={watch.columns}
            label={`Animasi langkah ${index + 1}: ${note.title}`}
          />
          <Controls index={index} goTo={goTo} move={move} repeat={repeat} />
        </section>

        <section aria-label="Penjelasan" className="min-w-0 space-y-5">
          <div aria-live="polite">
            <h2 className="text-xl font-bold text-balance">{note.title}</h2>
            <p className="mt-2 leading-relaxed text-pretty">{note.body}</p>
            {issue && (
              <p className="mt-4 rounded-lg bg-bad-soft p-4 leading-relaxed text-bad">
                <strong>Perhatikan.</strong> {issue.message}
              </p>
            )}
            {note.idea && (
              <p className="mt-4 rounded-lg border border-line bg-paper p-4 leading-relaxed">
                <strong>Ingat:</strong> {note.idea}
              </p>
            )}
          </div>
          <div>
            <h3 className="mb-2 text-sm font-bold">Yang berubah</h3>
            <ul className="space-y-1 text-sm tabular-nums text-muted">
              {changesOf(trace, index).map((change) => <li key={change}>{change}</li>)}
            </ul>
          </div>
          <div>
            <h3 className="mb-2 text-sm font-bold">Query</h3>
            <SqlView trace={trace} index={index} onSelect={goTo} />
            <p className="mt-2 text-sm text-muted">Klik bagian query untuk membuka langkahnya.</p>
          </div>
        </section>
      </div>
    </main>
  );
}

function Numbers({ index }: { index: number }) {
  const step = trace.steps[index]!;
  const sides = step.kind === "join" ? joinSides(trace, index) : null;
  const total = watchedTotal(workingRows(trace, index), watch.columns)!;
  const first = watchedTotal(workingRows(trace, 0), watch.columns)!;
  const inflated = total !== first;

  return (
    <dl className="mb-3 grid grid-cols-3 gap-x-4 sm:flex sm:gap-x-10">
      <Figure name="Baris masuk" value={sides ? `${sides.left.length} dan ${sides.right.length}` : String(step.stats.rowsIn)} />
      <Figure name="Baris keluar" value={String(step.stats.rowsOut)} />
      <Figure
        name={watch.label}
        value={thousands.format(total)}
        note={inflated ? `naik dari ${thousands.format(first)}` : undefined}
      />
    </dl>
  );
}

function Figure({ name, value, note }: { name: string; value: string; note?: string }) {
  return (
    <div>
      <dt className="text-xs text-muted sm:text-sm">{name}</dt>
      <dd className={`text-xl font-bold tabular-nums sm:text-2xl ${note ? "text-bad" : ""}`}>
        {value}
        {note && <span className="block text-xs font-semibold sm:ml-2 sm:inline sm:text-sm">{note}</span>}
      </dd>
    </div>
  );
}

function Controls({ index, goTo, move, repeat }: { index: number; goTo: (step: number) => void; move: (delta: 1 | -1) => void; repeat: () => void }) {
  const quiet = "rounded-lg border border-ink/25 bg-paper px-4 py-2.5 font-semibold hover:border-ink disabled:opacity-40 disabled:hover:border-ink/25";
  return (
    <div className="mt-3">
      <ol className="flex gap-1.5">
        {stepNames.map((name, i) => (
          <li key={i} className="min-w-0 flex-1">
            <button
              type="button"
              aria-label={`Langkah ${i + 1}: ${name}`}
              aria-current={i === index ? "step" : undefined}
              onClick={() => goTo(i)}
              className="group block w-full py-2 text-left"
            >
              <span className={`block h-1.5 rounded-full transition-colors ${i === index ? "bg-look" : i < index ? "bg-ink/50" : "bg-line group-hover:bg-haze"}`} />
              <span className={`mt-1.5 hidden truncate text-xs md:block ${i === index ? "font-bold text-look" : "text-muted"}`}>{name}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button type="button" className={quiet} disabled={index === 0} onClick={() => move(-1)}>Kembali</button>
        <button type="button" className={quiet} onClick={repeat}>Ulangi</button>
        <button
          type="button"
          disabled={index === last}
          onClick={() => move(1)}
          className="order-first w-full rounded-lg bg-ink px-5 sm:order-none sm:w-auto py-2.5 font-semibold text-paper hover:bg-night disabled:opacity-40"
        >
          {index === last ? "Selesai" : `Lanjut: ${stepNames[index + 1]}`}
        </button>
        <p className="ml-auto hidden text-sm text-muted xl:block">Panah kiri dan kanan untuk langkah, R untuk ulang</p>
      </div>
    </div>
  );
}
