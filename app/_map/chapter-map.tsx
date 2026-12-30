"use client";

/** Peta sebuah bab: pulau pelajaran yang disambung jalur, berakhir di bendera. */
import Link from "next/link";
import { lessonPath, type LessonStep } from "../../content/paths";
import type { OutlineLesson } from "../../content/outline";
import { RowCharacter } from "../_iso/row-character";
import { quietColors } from "../_iso/colors";
import { Eyes, paletteColor } from "../_ui/living-table";
import { resumeStep, useProgress } from "../_ui/progress";
import { CafeCat } from "../_ui/scenery";
import { IslandArt } from "./island-art";
import styles from "./map.module.css";

type Props = { title: string; summary: string; lessons: OutlineLesson[] };

export function ChapterMap({ title, summary, lessons }: Props) {
  const progress = useProgress();
  const steps = lessons.map(({ id, exercises }) => exercises > 0 ? resumeStep(progress[id], exercises) : null);
  const done = steps.map((step) => step === "selesai");
  // Yang sudah mulai dikerjakan didahulukan, lalu pelajaran pertama yang belum dibuka.
  const started = steps.findIndex((step) => typeof step === "number" && step > 0);
  const suggested = started >= 0 ? started : steps.indexOf(0);
  return (
    <main className={styles.main}>
      <div className={styles.top}>
        <div>
          <h1>{title}</h1>
          <p>{summary}</p>
        </div>
        <div className={styles.score}>
          <svg viewBox={`0 0 ${lessons.length * 44 + 16} 38`} aria-hidden="true">
            {done.map((awake, index) => (
              <g key={index} transform={`translate(${36 + index * 44} 15)`}>
                <RowCharacter unit={14} length={2.6} color={awake ? paletteColor(index) : quietColors.asleep} mood={awake ? "happy" : "asleep"} legs />
              </g>
            ))}
          </svg>
          <p>{done.filter(Boolean).length} dari {lessons.length} pelajaran selesai</p>
        </div>
      </div>
      <ol className={styles.islands} role="list">
        {lessons.map((lesson, index) => (
          <li key={lesson.id}>
            {index < lessons.length - 1 && <Road />}
            <Stop lesson={lesson} number={index + 1} step={steps[index]!} suggested={index === suggested} />
          </li>
        ))}
      </ol>
      <CafeCat className={styles.cat} viewBox="20 24 340 164" />
    </main>
  );
}

type StopProps = { lesson: OutlineLesson; number: number; /** `null` berarti belum jadi. */ step: LessonStep | null; suggested: boolean };

function Stop({ lesson: { id, title, summary, exercises }, number, step, suggested }: StopProps) {
  const inside = (
    <>
      <IslandArt id={id} awake={step !== null} className={styles.art} />
      <div className={styles.words}>
        <h2>{number}. {title}</h2>
        {suggested && <p>{summary}</p>}
        <Status step={step} exercises={exercises} suggested={suggested} />
      </div>
    </>
  );
  return step === null
    ? <div className={styles.stop}>{inside}</div>
    : <Link href={lessonPath(id, step)} className={styles.stop}>{inside}</Link>;
}

/** Tombolnya juga tokoh baris: tidur sebelum dimulai, bangun saat dikerjakan, dan bercentang setelah selesai. */
function Status({ step, exercises, suggested }: { step: LessonStep | null; exercises: number; suggested: boolean }) {
  if (step === null) return <span className={styles.soon}>Segera</span>;
  const done = step === "selesai";
  const waiting = step === 0 && !suggested;
  return (
    <span className={styles.go} data-look={done ? "done" : waiting ? "waiting" : suggested ? "suggested" : undefined}>
      {waiting && <Eyes mood="asleep" />}
      <Eyes mood="awake" />
      {done ? "Selesai" : step === 0 ? (suggested ? "Mulai dari sini" : "Mulai") : <span>Lanjutkan, Soal {step}<span className={styles.total}> dari {exercises}</span></span>}
      <svg className={styles.sign} viewBox="0 0 20 20" aria-hidden="true"><path d={done ? "m4.5 10.5 4 4 7.5-9" : "M3.5 10h12m-5-5 5 5-5 5"} /></svg>
    </span>
  );
}

/** Jalur putus-putus ke pulau berikutnya. CSS memilih lurus, berbelok, atau serong sesuai letak pulaunya. */
const Road = () => (
  <svg className={styles.road} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <path className={styles.straight} d="M0 50H100" />
    <path className={styles.turn} d="M0 0H30C115 0 115 100 30 100H0" />
    <path className={styles.slant} d="M0 0C0 75 100 25 100 100" />
  </svg>
);
