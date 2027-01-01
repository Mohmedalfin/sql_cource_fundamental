"use client";

import type { OutlineLesson } from "@/content/outline";
import { resumeStep, useProgress } from "@/features/progress/progress";
import styles from "./landing.module.css";

/** Tanda di kartu bab: ajakan memulai, lalu kemajuannya. */
export function ChapterBadge({ lessons, first }: { lessons: Pick<OutlineLesson, "address" | "exercises">[]; /** Bab yang disarankan untuk memulai. */ first: boolean }) {
  const progress = useProgress();
  const steps = lessons.map(({ address, exercises }) => exercises > 0 ? resumeStep(progress[address], exercises) : 0);
  const done = steps.filter((step) => step === "selesai").length;
  const begun = steps.some((step) => step !== 0);
  return <span className={styles.start}>{done > 0 ? `${done} dari ${lessons.length} selesai` : begun ? "Lanjutkan" : first ? "Mulai dari sini" : "Mulai"}</span>;
}
