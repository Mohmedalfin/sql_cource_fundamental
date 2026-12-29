import type { Lesson } from "../../../../content/schema";

/** Bagian pelajaran yang dibutuhkan kepala halaman, supaya isinya tidak ikut dikirim ke browser. */
export type LessonInfo = { id: string; title: string; exercises: number };

export const infoOf = ({ id, title, exercises }: Lesson): LessonInfo => ({ id, title, exercises: exercises.length });
