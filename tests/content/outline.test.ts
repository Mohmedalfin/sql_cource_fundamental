import { expect, test } from "vitest";
import { lessons } from "../../content/modules";
import { chapterOf, chapterPath, outline, startPath } from "../../content/outline";

test("bab yang punya pelajaran jadi bisa dibuka, sisanya belum", () => {
  expect(outline.map((chapter) => chapter.id)).toEqual(["1.2", "3", "5", "6.2", "6.5", "8.3"]);
  expect(outline.filter((chapter) => chapter.open).map((chapter) => chapter.id)).toEqual(["3", "5"]);
  expect(startPath).toBe("/belajar/3");
  expect(chapterPath("3")).toBe("/belajar/3");
});

test("bab Menyaring baris berisi tujuh pelajaran, dan yang belum ada isinya tidak punya soal", () => {
  const { lessons: listed } = chapterOf("3.2");
  expect(listed.map((lesson) => lesson.id)).toEqual(["3.1", "3.2", "3.3", "3.4", "3.5", "3.6", "3.7"]);
  for (const { id, title, exercises } of listed) {
    const made = lessons.find((lesson) => lesson.id === id);
    expect(exercises).toBe(made?.exercises.length ?? 0);
    if (made) expect(title).toBe(made.title);
  }
});

test("bab Meringkas penjualan berisi enam pelajaran, dan judul yang sudah jadi sama dengan isinya", () => {
  const { lessons: listed } = chapterOf("5.2");
  expect(listed.map((lesson) => lesson.id)).toEqual(["5.1", "5.2", "5.3", "5.4", "5.5", "5.6"]);
  for (const { id, title, exercises } of listed) {
    const made = lessons.find((lesson) => lesson.id === id);
    expect(exercises).toBe(made?.exercises.length ?? 0);
    if (made) expect(title).toBe(made.title);
  }
});

test("semua pelajaran yang jadi ada di sebuah bab", () => {
  for (const { id } of lessons) expect(chapterOf(id).lessons.some((lesson) => lesson.id === id)).toBe(true);
});
