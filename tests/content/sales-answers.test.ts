/** Data bab "Meringkas penjualan": tiap soal punya satu hasil, dan jawaban kebetulan ketahuan. */
import { describe, expect, it } from "vitest";
import { lessons } from "@/content/modules";
import { isTaught } from "@/content/schema";
import { describeAnswers, describeLessons, describeUnique } from "./answers";
import { salesAnswers } from "./sales-answers";

describeAnswers("kedai-senja-minggu", salesAnswers, (trace) => {
  expect(trace.steps.some((step) => step.kind === "group")).toBe(true);
});

describeUnique("kedai-senja-minggu", [
  ["banyaknya pesanan tiap tanggal", "SELECT count(*) FROM pesanan GROUP BY tanggal"],
  ["penjualan tiap tanggal", "SELECT sum(total) FROM pesanan GROUP BY tanggal"],
  ["rata-rata tiap tanggal", "SELECT round(avg(total)) FROM pesanan GROUP BY tanggal"],
  ["belanja tiap pelanggan", "SELECT sum(total) FROM pesanan GROUP BY pelanggan_id"],
  ["belanja QRIS tiap pelanggan", "SELECT sum(total) FROM pesanan WHERE bayar = 'qris' GROUP BY pelanggan_id"],
  ["uang di laporan minggu ini", "SELECT sum(total) FROM pesanan WHERE total >= 20000 GROUP BY tanggal, bayar HAVING sum(total) >= 30000"],
  ["empat porsi terbanyak", "SELECT sum(jumlah) FROM item_pesanan GROUP BY menu_id ORDER BY 1 DESC LIMIT 4"],
]);

describeLessons(salesAnswers);

describe.each(lessons.filter((lesson) => salesAnswers[lesson.id]))("soal di pelajaran $id", (lesson) => {
  it("susunan jenis soalnya sama dengan bab lain", () => {
    expect(lesson.exercises.map((exercise) => exercise.kind)).toEqual(isTaught(lesson)
      ? ["complete", "complete", "write", "write", "fix", "challenge"]
      : ["write", "write", "write", "fix", "write", "write"]);
  });
});
