import type { Lesson } from "../../../../content/schema";

/** Bagian pelajaran yang dibutuhkan kepala halaman, supaya isinya tidak ikut dikirim ke browser. */
export type LessonInfo = {
  id: string;
  title: string;
  /** Judul tiap soal. */
  exercises: string[];
};

export const infoOf = ({ id, title, exercises }: Lesson): LessonInfo => ({ id, title, exercises: exercises.map((exercise) => exercise.title) });
