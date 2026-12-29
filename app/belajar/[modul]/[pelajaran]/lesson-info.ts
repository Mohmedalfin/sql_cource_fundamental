import { chapterOf, chapterPath } from "../../../../content/outline";
import type { Lesson } from "../../../../content/schema";

/** Bagian pelajaran yang dibutuhkan kepala halaman, supaya isinya tidak ikut dikirim ke browser. */
export type LessonInfo = {
  id: string;
  title: string;
  /** Bab yang memuat pelajaran ini. */
  chapter: { title: string; href: string };
  /** Judul tiap soal. */
  exercises: string[];
};

export function infoOf({ id, title, exercises }: Lesson): LessonInfo {
  const chapter = chapterOf(id);
  return { id, title, chapter: { title: chapter.title, href: chapterPath(chapter.id) }, exercises: exercises.map((exercise) => exercise.title) };
}
