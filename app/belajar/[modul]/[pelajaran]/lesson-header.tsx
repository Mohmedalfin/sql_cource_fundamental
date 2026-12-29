"use client";

import Link from "next/link";
import { lessonPath, type LessonStep } from "../../../../content/paths";
import { Logo } from "../../../_ui/logo";
import { solvedOf, useLessonProgress } from "../../../_ui/progress";
import styles from "./lesson-frame.module.css";
import type { LessonInfo } from "./lesson-info";

/** `current` 0 adalah Materi. */
export function LessonHeader({ lesson: { id, title, exercises }, current }: { lesson: LessonInfo; current: LessonStep }) {
  const solved = solvedOf(useLessonProgress(id));
  const numbers = Array.from({ length: exercises }, (_, index) => index + 1);
  const finished = numbers.every((number) => solved.includes(number));
  const marker = (step: LessonStep) => (step === current ? "page" : undefined);
  return (
    <header className={styles.header}>
      <Logo className={styles.logo} />
      <p>{title}</p>
      <nav aria-label="Langkah pelajaran" className={styles.links}>
        <Link href={lessonPath(id)} aria-current={marker(0)}>Materi</Link>
        {numbers.map((number) => {
          const done = solved.includes(number);
          return (
            <Link
              key={number}
              href={lessonPath(id, number)}
              aria-label={`Soal ${number}${done ? ", sudah benar" : ""}`}
              aria-current={marker(number)}
              data-done={done || undefined}
            >
              {number}
              {done && <Check />}
            </Link>
          );
        })}
        {(finished || current === "selesai") && (
          <Link href={lessonPath(id, "selesai")} aria-label="Ringkasan pelajaran" aria-current={marker("selesai")}>
            <svg width="16" height="18" viewBox="0 0 16 18" aria-hidden="true">
              <path d="M2 1.500v15" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
              <path d="M3.5 2.500q3-1.5 5.5 0t5.5 0v7.500q-3 1.5-5.5 0t-5.5 0z" fill="currentColor" />
            </svg>
          </Link>
        )}
      </nav>
    </header>
  );
}

const Check = () => (
  <svg className={styles.check} viewBox="0 0 18 18" aria-hidden="true">
    <circle cx="9" cy="9" r="8" />
    <path d="m5.5 9.3 2.4 2.4 4.6-5" />
  </svg>
);
