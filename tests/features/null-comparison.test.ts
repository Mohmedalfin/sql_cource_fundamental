import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { answerOf, questions, testOf } from "@/features/playground/null-comparison";
import { seeds } from "@/content/seeds";
import { createTestEngine, type TestEngine } from "@/tests/engine/setup";

let engine: TestEngine;
beforeAll(async () => { engine = await createTestEngine(seeds["kedai-senja-ramai"].data); });
afterAll(async () => { await engine.close(); });

describe("tanya kolom yang kosong", () => {
  it.each(questions)("%s: jawaban tiap baris sama dengan PostgreSQL", async (question) => {
    const { rows } = await engine.db.query(`SELECT kota, kota ${testOf(question, "Sleman")} FROM pelanggan`);
    expect(rows).toHaveLength(8);
    const written = { t: true, f: false };
    expect(rows.map(([city]) => answerOf(city!, question, "Sleman"))).toEqual(rows.map(([, answer]) => (answer === null ? null : written[answer as "t"])));
  });

  it("hanya IS NULL yang menemukan kota kosong", () => {
    expect(questions.map((question) => answerOf(null, question, "Sleman"))).toEqual([null, null, null, true]);
  });
});
