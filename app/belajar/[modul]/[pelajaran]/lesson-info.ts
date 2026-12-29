import { chapterOf, chapterPath } from "../../../../content/outline";
import { isTaught, type Lesson } from "../../../../content/schema";

/** Bagian pelajaran yang dibutuhkan kepala halaman, supaya isinya tidak ikut dikirim ke browser. */
export type LessonInfo = {
  id: string;
  title: string;
  /** Bab yang memuat pelajaran ini. */
  chapter: { title: string; href: string };
  /** Nama halaman pertamanya. */
  opening: "Materi" | "Pembuka";
  /** Judul tiap soal. */
  exercises: string[];
};

export function infoOf(lesson: Lesson): LessonInfo {
  const { id, title, exercises } = lesson;
  const chapter = chapterOf(id);
  return { id, title, chapter: { title: chapter.title, href: chapterPath(chapter.id) }, opening: isTaught(lesson) ? "Materi" : "Pembuka", exercises: exercises.map((exercise) => exercise.title) };
}
