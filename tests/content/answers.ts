/** Kunci jawaban satu soal, dan pemeriksaannya: dipakai untuk menguji data sebuah bab. */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { lessons } from "@/content/modules";
import { seeds, type SeedName } from "@/content/seeds";
import { checkAnswer } from "@/engine/grade";
import type { Trace } from "@/engine/trace/types";
import { createTestEngine, type TestEngine } from "@/tests/engine/setup";

export type ExerciseAnswers = {
  title: string;
  solution: string;
  ordered?: true;
  /** Isi awal editor. Kosong kalau menulis dari nol. */
  starter?: string;
  right: string[];
  /** Jalan, tetapi hasilnya beda di data yang terlihat. */
  wrong: string[];
  /** Ditolak PostgreSQL, dengan kode kesalahannya. */
  rejected?: [sql: string, code: string][];
  /** Cocok dengan data yang terlihat, tetapi tidak dengan data tersembunyi. */
  lucky: string[];
};

/** Semua jawaban dinilai dengan data yang tampil dan data tersembunyinya. `inspect` memeriksa Trace tiap solusi. */
export function describeAnswers(seed: SeedName, answers: Record<string, ExerciseAnswers[]>, inspect: (trace: Trace, title: string) => void) {
  const { data, hiddenData } = seeds[seed];
  let engine: TestEngine;
  beforeAll(async () => { engine = await createTestEngine(data); });
  afterAll(async () => { await engine.close(); });

  describe.each(Object.entries(answers))("pelajaran %s", (_, exercises) => {
    it("punya enam soal, dan tiap soal punya paling tidak dua jawaban kebetulan", () => {
      expect(exercises).toHaveLength(6);
      for (const { lucky } of exercises) expect(lucky.length).toBeGreaterThanOrEqual(2);
    });

    describe.each(exercises)("$title", ({ title, solution, ordered = false, starter, right, wrong, rejected = [], lucky }) => {
      const check = (sql: string) => checkAnswer(sql, { solution, ordered, hiddenData }, engine);
      const status = async (sql: string) => (await check(sql)).verdict.status;

      it("solusinya benar dan bisa dibaca langkah demi langkah", async () => {
        const { verdict, trace, expected } = await check(solution);
        expect(verdict).toEqual({ status: "correct" });
        expect(trace).toMatchObject({ coverage: "full" });
        expect(expected.rows.length).toBeGreaterThan(0);
        inspect(trace!, title);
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
}

/** Urutan yang nilainya seri bisa berubah kapan saja, jadi kolom pertama tiap query tidak boleh punya seri. */
export function describeUnique(seed: SeedName, queries: [what: string, sql: string][]) {
  const { data, hiddenData } = seeds[seed];
  describe.each([["terlihat", ""], ["tersembunyi", hiddenData]])("data %s", (_, change) => {
    let engine: TestEngine;
    beforeAll(async () => { engine = await createTestEngine(`${data}${change}`); });
    afterAll(async () => { await engine.close(); });

    it.each(queries)("%s tidak ada yang seri", async (_, sql) => {
      const { rows } = await engine.db.query(sql);
      expect(rows.length).toBeGreaterThan(0);
      expect(new Set(rows.map(([value]) => value)).size).toBe(rows.length);
    });
  });
}

/** Pelajaran yang sudah jadi harus memakai soal yang datanya diuji di atas. */
export function describeLessons(answers: Record<string, ExerciseAnswers[]>) {
  const flat = (sql = "") => sql.replace(/\s+/g, " ").trim();
  const made = lessons.filter((lesson) => answers[lesson.id]);

  it("soal di pelajaran yang sudah jadi sama dengan jawaban yang sudah diuji", () => {
    for (const { id, exercises } of made) {
      expect(exercises.map(({ title, solution, starter, ordered }) => [title, flat(solution), flat(starter), ordered]))
        .toEqual(answers[id]!.map(({ title, solution, starter, ordered = false }) => [title, flat(solution), flat(starter), ordered]));
    }
  });
}
