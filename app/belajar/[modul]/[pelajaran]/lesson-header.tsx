import Link from "next/link";
import type { Lesson } from "../../../../content/schema";
import { Logo } from "../../../_ui/logo";
import styles from "./lesson-frame.module.css";

/** `step` 0 adalah Materi, selebihnya nomor soal. */
export type LessonLink = { step: number; href: string };

/** Soal yang layarnya sudah jadi. Soal 2 sampai 4 menyusul di bagian 6 rencana 3.2. */
export const openExercises = (lesson: Lesson) => lesson.exercises.slice(0, 1);

export function linksOf(lesson: Lesson): LessonLink[] {
  const base = `/belajar/${lesson.id.replace(".", "/")}`;
  return [{ step: 0, href: base }, ...openExercises(lesson).map((_, index) => ({ step: index + 1, href: `${base}/${index + 1}` }))];
}

export const LessonHeader = ({ title, links, current }: { title: string; links: LessonLink[]; current: number }) => (
  <header className={styles.header}>
    <Logo className={styles.logo} />
    <p>{title}</p>
    <nav aria-label="Langkah pelajaran" className={styles.links}>
      {links.map(({ step, href }) => (
        <Link key={step} href={href} aria-current={step === current ? "page" : undefined}>
          {step === 0 ? "Materi" : `Soal ${step}`}
        </Link>
      ))}
    </nav>
  </header>
);
