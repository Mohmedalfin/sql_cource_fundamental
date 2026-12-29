import { expect, test } from "vitest";
import { lessons } from "../../content/modules";
import { firstLesson, outline } from "../../content/outline";

test("pelajaran yang isinya sudah ada bisa dibuka, sisanya belum", () => {
  expect(outline.map((item) => item.id)).toEqual(["1.2", "3.2", "5.2", "6.2", "6.5", "8.3"]);
  expect(outline.find((item) => item.id === "3.2")!.href).toBe("/belajar/3/2");
  expect(outline.filter((item) => item.href)).toHaveLength(lessons.length);
  expect(outline.some((item) => item.href === firstLesson)).toBe(true);
});
