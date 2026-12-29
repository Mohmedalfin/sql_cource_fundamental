"use client";

/** Peta sebuah bab: pulau pelajaran yang disambung jalur, berakhir di meja kucing kedai. */
import Link from "next/link";
import { lessonPath, type LessonStep } from "../../content/paths";
import type { OutlineLesson } from "../../content/outline";
import { RowCharacter } from "../_iso/row-character";
import { paletteColor } from "../_ui/living-table";
import { resumeStep, useProgress } from "../_ui/progress";
import { CafeCat } from "../_ui/scenery";
import { IslandArt } from "./island-art";
import styles from "./map.module.css";

type Props = { title: string; summary: string; lessons: OutlineLesson[] };

export function ChapterMap({ title, summary, lessons }: Props) {
  const progress = useProgress();
  const steps = lessons.map(({ id, exercises }) => exercises > 0 ? resumeStep(progress[id], exercises) : null);
  const done = steps.map((step) => step === "selesai");
  const suggested = steps.findIndex((step) => step !== null && step !== "selesai");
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
                <RowCharacter unit={14} length={2.6} color={awake ? paletteColor(index) : "#9FB2E4"} mood={awake ? "happy" : "asleep"} legs />
              </g>
            ))}
          </svg>
          <p>{done.filter(Boolean).length} dari {lessons.length} pelajaran selesai</p>
        </div>
      </div>
      <ol className={styles.islands} role="list">
        {lessons.map((lesson, index) => (
          <li key={lesson.id}>
            <Road />
            <Stop lesson={lesson} number={index + 1} step={steps[index]!} suggested={index === suggested} />
          </li>
        ))}
        <li className={styles.end} aria-hidden="true"><CafeCat className={styles.cat} viewBox="20 24 340 164" /></li>
      </ol>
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
        <span className={styles.summary}>{summary}</span>
        <Status step={step} exercises={exercises} suggested={suggested} />
      </div>
    </>
  );
  return step === null
    ? <div className={styles.stop}>{inside}</div>
    : <Link href={lessonPath(id, step)} className={styles.stop}>{inside}</Link>;
}

function Status({ step, exercises, suggested }: { step: LessonStep | null; exercises: number; suggested: boolean }) {
  if (step === null) return <span className={styles.soon}>Segera</span>;
  if (step === "selesai") {
    return (
      <span className={styles.done}>
        <svg width="15" height="12" viewBox="0 0 15 12" aria-hidden="true">
          <path d="m2 6 4 4 7-8" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Selesai
      </span>
    );
  }
  return <span className={styles.go} data-suggested={suggested || undefined}>{step === 0 ? "Mulai dari sini" : `Lanjutkan, Soal ${step} dari ${exercises}`}</span>;
}

/** Jalur putus-putus ke pulau berikutnya. CSS memilih lurus, berbelok, atau serong sesuai letak pulaunya. */
const Road = () => (
  <svg className={styles.road} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <path className={styles.straight} d="M0 50H100" />
    <path className={styles.turn} d="M0 0H30C115 0 115 100 30 100H0" />
    <path className={styles.slant} d="M0 0C0 75 100 25 100 100" />
  </svg>
);
