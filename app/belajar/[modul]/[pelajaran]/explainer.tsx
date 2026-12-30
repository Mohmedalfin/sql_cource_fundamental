"use client";

/** Bagian atas Materi: permintaannya, query contoh dengan urutan kerjanya, dan tabel yang bergerak. */
import { useCallback, useEffect, useRef } from "react";
import type { TaughtLesson } from "../../../../content/schema";
import type { Trace } from "../../../../engine/trace/types";
import { askAbout, momentsOf, settled, stageAt, type Moment, type Pace } from "../../../../stage/process";
import { canTray, trayStageAt } from "../../../../stage/trays";
import { Highlighted } from "../../../_ui/highlighted";
import { LivingStage } from "../../../_ui/living-stage";
import { gatherCaption, testCaption } from "../../../_ui/process-text";
import { SqlText } from "../../../_ui/sql-text";
import { StepBar, stepLabels } from "../../../_ui/step-bar";
import { TrayStage } from "../../../_ui/tray-stage";
import { usePlayback } from "../../../_ui/use-playback";
import styles from "./material.module.css";
import { CatSpeech } from "./speech";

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

  const gathering = canTray(trace) ? trayStageAt(trace, moment) : null;
  const view = gathering ? null : stageAt(trace, moment);
  return (
    <main className={styles.main}>
      <section aria-label="Cara kerjanya" className={styles.left}>
        <CatSpeech><p>{request}</p></CatSpeech>
        <div className={styles.card}>
          <Heading text={heading} />
          <Query trace={trace} current={moment.step} />
          <p>Nomornya urutan kerja, beda dengan urutan menulisnya.</p>
          <ol className={styles.steps}>
            {steps.map(({ kind, title, detail }, index) => (
              <li key={kind}>
                <button type="button" aria-pressed={index === moment.step} onClick={() => goTo(index, true)}>
                  <i aria-hidden="true">{index + 1}</i>
                  <span><b><em>{stepLabels[kind]}</em> {title}</b><small>{detail}</small></span>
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
        <p className={styles.caption} aria-live={view?.askable && !view.gate?.asking ? "polite" : "off"}>
          {gathering?.phase === "gathered" ? <Highlighted text={gatherCaption(gathering)} /> : view?.gate ? testCaption(view.gate) : steps[moment.step]!.note}
        </p>
        {gathering && <TrayStage label={EXAMPLE} step={moment.step} view={gathering} />}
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

/** Query contoh. Tiap barisnya diberi nomor langkah yang mengerjakannya. */
function Query({ trace, current }: { trace: Trace; current: number }) {
  const clauses = trace.steps.map((step, index) => ({ index, range: step.sqlRange })).sort((a, b) => a.range[0] - b.range[0]);
  return (
    <div className={styles.query}>
      {clauses.map(({ index, range }) => (
        <div key={index}>
          <i aria-label={`Dikerjakan ke-${index + 1}`}>{index + 1}</i>
          <span data-current={index === current || undefined}><SqlText sql={trace.sql.slice(...range)} /></span>
        </div>
      ))}
    </div>
  );
}
