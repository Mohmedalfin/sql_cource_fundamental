import { expect, test } from "vitest";
import { lessons } from "@/content/modules";
import { addressOf, chapterOf, lessonAt, outline, startPath } from "@/content/outline";
import { lessonPath, stepOf } from "@/content/paths";

test("bab yang punya pelajaran jadi bisa dibuka, sisanya belum", () => {
  expect(outline.map((chapter) => chapter.id)).toEqual(["1.2", "3", "5", "6", "6.7", "8.3"]);
  expect(outline.filter((chapter) => chapter.open).map((chapter) => chapter.id)).toEqual(["3", "5", "6"]);
  expect(startPath).toBe("/belajar/menyaring-baris");
  expect(chapterOf("5.2").path).toBe("/belajar/meringkas-penjualan");
});

test("alamatnya memakai nama bab dan pelajaran, tanpa nomor, dan tidak ada yang sama", () => {
  const addresses = outline.flatMap(({ path, lessons: listed }) => [path, ...listed.map(({ address }) => lessonPath(address))]);
  for (const address of addresses) expect(address).toMatch(/^\/belajar(\/[a-z]+(-[a-z]+)*){1,2}$/);
  expect(new Set(addresses).size).toBe(addresses.length);
  for (const lesson of lessons) expect(lessonAt(addressOf(lesson.id))).toBe(lesson);
  expect(lessonAt("menyaring-baris/tidak-ada")).toBeUndefined();

  expect(lessonPath(addressOf("3.2"))).toBe("/belajar/menyaring-baris/where");
  expect(lessonPath(addressOf("5.5"), 4)).toBe("/belajar/meringkas-penjualan/order-by-limit/soal-4");
  expect(lessonPath(addressOf("5.6"), "selesai")).toBe("/belajar/meringkas-penjualan/tantangan-akhir/selesai");
  expect(stepOf("soal-4")).toBe(4);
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

test("bab Menggabungkan tabel berisi enam pelajaran, dan judul yang sudah jadi sama dengan isinya", () => {
  const { lessons: listed, command } = chapterOf("6.1");
  expect(command).toBe("JOIN");
  expect(listed.map((lesson) => lesson.id)).toEqual(["6.1", "6.2", "6.3", "6.4", "6.5", "6.6"]);
  for (const { id, title, exercises } of listed) {
    const made = lessons.find((lesson) => lesson.id === id);
    expect(exercises).toBe(made?.exercises.length ?? 0);
    if (made) expect(title).toBe(made.title);
  }
});

test("semua pelajaran yang jadi ada di sebuah bab", () => {
  for (const { id } of lessons) expect(chapterOf(id).lessons.some((lesson) => lesson.id === id)).toBe(true);
});
