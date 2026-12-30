/** Data bab "Meringkas penjualan": tiap soal punya satu hasil, dan jawaban kebetulan ketahuan. */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seeds } from "../../content/seeds";
import { checkAnswer } from "../../engine/grade";
import { createTestEngine, type TestEngine } from "../engine/setup";
import { lessons } from "../../content/modules";
import { isTaught } from "../../content/schema";
import { salesAnswers } from "./sales-answers";

const { data, hiddenData } = seeds["kedai-senja-minggu"];
let engine: TestEngine;
beforeAll(async () => { engine = await createTestEngine(data); });
afterAll(async () => { await engine.close(); });

describe.each(Object.entries(salesAnswers))("pelajaran %s", (_, exercises) => {
  it("punya enam soal, dan tiap soal punya paling tidak dua jawaban kebetulan", () => {
    expect(exercises).toHaveLength(6);
    for (const { lucky } of exercises) expect(lucky.length).toBeGreaterThanOrEqual(2);
  });

  describe.each(exercises)("$title", ({ solution, ordered = false, starter, right, wrong, rejected = [], lucky }) => {
    const check = (sql: string) => checkAnswer(sql, { solution, ordered, hiddenData }, engine);
    const status = async (sql: string) => (await check(sql)).verdict.status;

    it("solusinya benar dan bisa dibaca langkah demi langkah", async () => {
      const { verdict, trace, expected } = await check(solution);
      expect(verdict).toEqual({ status: "correct" });
      expect(trace).toMatchObject({ coverage: "full" });
      expect(trace!.steps.some((step) => step.kind === "group")).toBe(true);
      expect(expected.rows.length).toBeGreaterThan(0);
    });

    it.runIf(starter)("isi awalnya belum benar", async () => {
      expect(await status(starter!).catch(() => "rejected")).not.toBe("correct");
    });

    it.each(right)("%s juga benar", async (sql) => expect(await status(sql)).toBe("correct"));
    it.each(wrong)("%s salah", async (sql) => expect(await status(sql)).toBe("wrong"));
    it.each(rejected)("%s ditolak database", async (sql, code) => {
      await expect(check(sql)).rejects.toMatchObject({ code });
    });
    it.each(lucky)("%s hanya cocok karena kebetulan", async (sql) => expect(await status(sql)).toBe("wrong_on_other_data"));
  });
});

/** Urutan yang nilainya seri bisa berubah kapan saja, jadi datanya tidak boleh punya seri. */
describe.each([["terlihat", ""], ["tersembunyi", hiddenData]])("data %s", (_, change) => {
  it.each([
    ["banyaknya pesanan tiap tanggal", "SELECT count(*) FROM pesanan GROUP BY tanggal"],
    ["penjualan tiap tanggal", "SELECT sum(total) FROM pesanan GROUP BY tanggal"],
    ["rata-rata tiap tanggal", "SELECT round(avg(total)) FROM pesanan GROUP BY tanggal"],
    ["belanja tiap pelanggan", "SELECT sum(total) FROM pesanan GROUP BY pelanggan_id"],
    ["belanja QRIS tiap pelanggan", "SELECT sum(total) FROM pesanan WHERE bayar = 'qris' GROUP BY pelanggan_id"],
    ["uang di laporan minggu ini", "SELECT sum(total) FROM pesanan WHERE total >= 20000 GROUP BY tanggal, bayar HAVING sum(total) >= 30000"],
    ["empat porsi terbanyak", "SELECT sum(jumlah) FROM item_pesanan GROUP BY menu_id ORDER BY 1 DESC LIMIT 4"],
  ])("%s tidak ada yang seri", async (_, sql) => {
    await engine.db.exec(`BEGIN; ${change}`);
    const { rows } = await engine.db.query(sql);
    await engine.db.exec("ROLLBACK");
    expect(new Set(rows.map(([value]) => value)).size).toBe(rows.length);
  });
});

/** Pelajaran yang sudah jadi harus memakai soal yang datanya diuji di atas. */
describe.each(lessons.filter((lesson) => salesAnswers[lesson.id]))("soal di pelajaran $id", (lesson) => {
  const flat = (sql = "") => sql.replace(/\s+/g, " ").trim();

  it("sama dengan jawaban yang sudah diuji", () => {
    expect(lesson.exercises.map(({ title, solution, starter, ordered }) => [title, flat(solution), flat(starter), ordered]))
      .toEqual(salesAnswers[lesson.id]!.map(({ title, solution, starter, ordered = false }) => [title, flat(solution), flat(starter), ordered]));
  });

  it("susunan jenis soalnya sama dengan bab lain", () => {
    expect(lesson.exercises.map((exercise) => exercise.kind)).toEqual(isTaught(lesson)
      ? ["complete", "complete", "write", "write", "fix", "challenge"]
      : ["write", "write", "write", "fix", "write", "write"]);
  });
});
