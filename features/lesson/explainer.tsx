"use client";

/** Bagian atas Materi: permintaannya, query contoh dengan urutan kerjanya, dan tabel yang bergerak. */
import { useCallback, useEffect, useRef } from "react";
import type { TaughtLesson } from "@/content/schema";
import type { Trace } from "@/engine/trace/types";
import { joinStageAt } from "@/stage/join";
import { askAbout, isSole, momentsOf, settled, stageAt, stopsOf, writtenAt, type Moment, type Pace } from "@/stage/process";
import { stageFor } from "@/stage/stages";
import { trayStageAt } from "@/stage/trays";
import { Highlighted } from "@/components/highlighted";
import { JoinStage } from "@/features/animation/join-stage";
import { matchingText } from "@/features/animation/join-text";
import { LivingStage } from "@/features/animation/living-stage";
import { countingText, gatherCaption, testCaption } from "@/features/animation/process-text";
import { SqlText } from "@/components/sql-text";
import { labelOf, StepBar } from "@/features/animation/step-bar";
import { TrayStage } from "@/features/animation/tray-stage";
import { usePlayback } from "@/features/animation/use-playback";
import styles from "./material.module.css";
import { RequestSpeech } from "./speech";

const EXAMPLE = "Contoh query, langkah demi langkah";
/** Lebih pelan dari Hasilmu, karena ini pertama kalinya user melihat gerbang atau nampannya. */
const calm: Pace = { step: 2400, row: 950 };

type Props = {
  heading: string;
  request: string;
  trace: Trace;
  steps: TaughtLesson["demo"]["steps"];
};

export function Explainer({ heading, request, trace, steps }: Props) {
  const { frame: moment, play } = usePlayback<Moment & { hold: number }>({ step: 0, tested: 0, hold: 0 });
  const stage = useRef<HTMLElement>(null);
  const started = useRef(false);

  const replay = useCallback(() => {
    started.current = true;
    play(momentsOf(trace, calm));
  }, [play, trace]);

  const goTo = useCallback((step: number, again: boolean) => {
    started.current = true;
    play(again ? momentsOf(trace, calm).filter((item) => item.step === step) : [{ ...settled(trace, step), hold: 0 }]);
  }, [play, trace]);

  const ask = (key: string) => {
    started.current = true;
    play([{ ...askAbout(trace, moment, key), hold: 0 }]);
  };

  // Mulai saat panggungnya terlihat. Di ponsel letaknya di bawah penjelasan.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      if (!started.current) replay();
    }, { threshold: 0.4 });
    observer.observe(stage.current!);
    return () => observer.disconnect();
  }, [replay]);

  const stops = stopsOf(trace);
  const name = stageFor(trace);
  const joining = name === "join" ? joinStageAt(trace, moment) : null;
  const gathering = name === "trays" ? trayStageAt(trace, moment) : null;
  const view = name === "rows" ? stageAt(trace, moment) : null;
  return (
    <main className={styles.main}>
      <section aria-label="Cara kerjanya" className={styles.left}>
        <RequestSpeech><p>{request}</p></RequestSpeech>
        <div className={styles.card} data-many={steps.length > 3 || undefined}>
          <Heading text={heading} />
          <Query trace={trace} moment={moment} />
          {/* Dengan empat langkah tempatnya kurang. Kalimat ini sudah dibaca di pelajaran sebelumnya. */}
          {steps.length < 4 && <p>Nomornya urutan kerja, beda dengan urutan menulisnya.</p>}
          <ol className={styles.steps}>
            {steps.map(({ title, detail }, place) => (
              <li key={place}>
                <button type="button" aria-pressed={stops[place] === moment.step} onClick={() => goTo(stops[place]!, true)}>
                  <i aria-hidden="true">{place + 1}</i>
                  <span><b><em>{labelOf(trace.steps[stops[place]!]!)}</em> {title}</b><small>{detail}</small></span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section aria-label="Contoh yang bergerak" ref={stage} className={styles.right}>
        <div className={styles.controls}>
          <StepBar trace={trace} current={moment.step} onStep={goTo} onReplay={replay} />
          <button type="button" className={styles.replay} onClick={replay}>
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path d="M3.2 6.4A6.3 6.3 0 1 1 2.7 9M3 2.4v4.2h4.2" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Putar ulang</span>
          </button>
        </div>
        <p className={styles.caption} data-tall={joining !== null || undefined} aria-live={joining || (view ?? gathering)?.askable && !(view ?? gathering)?.gate?.asking ? "polite" : "off"}>
          {gathering?.gate ? testCaption(gathering.gate)
            : gathering?.phase === "gathered" ? <Highlighted text={gatherCaption(gathering)} />
            : view?.gate ? testCaption(view.gate)
            : <Highlighted text={(view && countingText(view)) ?? (joining && matchingText(joining)) ?? steps[stops.indexOf(moment.step)]!.note} />}
        </p>
        {joining && <JoinStage label={EXAMPLE} step={moment.step} view={joining} onAsk={ask} />}
        {gathering && <TrayStage label={EXAMPLE} step={moment.step} view={gathering} asked={moment.asked} onAsk={ask} />}
        {view && <LivingStage label={EXAMPLE} step={moment.step} view={view} counting={moment.step > 0} ghosts={[]} celebrates={false} asked={moment.asked} onAsk={ask} />}
      </section>
    </main>
  );
}

/** Kata SQL di awal judul, misalnya "WHERE membuang ...", dijadikan papan nama. */
function Heading({ text }: { text: string }) {
  const command = /^[A-Z]{2,}(?: [A-Z]{2,})*(?= )/.exec(text)?.[0] ?? "";
  return <h1>{command && <span className={styles.command}>{command}</span>}{text.slice(command.length)}</h1>;
}

/** Satu hitungan satu baris, tanpa spasi di depannya. Klausa lain tetap utuh. */
function linesOf(sql: string, [from, to]: readonly [number, number], split: boolean): [number, number][] {
  if (!split) return [[from, from + sql.slice(from, to).trimEnd().length]];
  return [...sql.slice(from, to).matchAll(/\S.*/g)].map(({ index, 0: line }) => [from + index, from + index + line.length]);
}

/** Query contoh. Tiap barisnya diberi nomor langkah yang mengerjakannya. */
function Query({ trace, moment }: { trace: Trace; moment: Moment }) {
  // Hitungan tanpa GROUP BY ditulis di dalam SELECT, jadi SELECT hanya sampai di depannya.
  const inner = trace.steps.find(isSole)?.sqlRange[0];
  const [writing] = writtenAt(trace, moment);
  const clauses = stopsOf(trace)
    .map((index, place) => {
      const [from, to] = trace.steps[index]!.sqlRange;
      return { index, order: place + 1, range: [from, inner !== undefined && from < inner && inner < to ? inner : to] as const };
    })
    .sort((a, b) => a.range[0] - b.range[0]);
  return (
    <div className={styles.query} data-tall={inner !== undefined || undefined} data-joins={trace.steps.some((step) => step.kind === "join") || undefined}>
      {clauses.map(({ index, order, range }) => (
        <div key={index}>
          <i aria-label={`Dikerjakan ke-${order}`}>{order}</i>
          <span className={styles.clause}>
            {linesOf(trace.sql, range, range[0] === inner).map(([from, to]) => (
              <span key={from} data-current={(index === moment.step && (range[0] !== inner || moment.tested === 0 || (from <= writing && writing < to))) || undefined}>
                <SqlText sql={trace.sql.slice(from, to)} />
              </span>
            ))}
          </span>
        </div>
      ))}
    </div>
  );
}
