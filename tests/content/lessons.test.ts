import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { lessons } from "../../content/modules";
import { defineLesson } from "../../content/schema";
import { seeds } from "../../content/seeds";
import { checkAnswer } from "../../engine/grade";
import { createTestEngine, type TestEngine } from "../engine/setup";

const where = lessons.find((lesson) => lesson.id === "3.2")!;

describe("defineLesson", () => {
  it.each([
    ["nomor salah", { id: "tiga" }],
    ["tanpa soal", { exercises: [] }],
    ["data awal tidak dikenal", { seed: "kedai-lain" }],
    ["kunci salah ketik", { titel: "WHERE" }],
    ["soal tanpa petunjuk", { exercises: [{ ...where.exercises[0], hints: [] }] }],
  ])("menolak pelajaran dengan %s", (_, wrong) => {
    expect(() => defineLesson({ ...where, ...wrong } as never)).toThrow();
  });

  it("menyebut pelajaran dan bagian yang salah", () => {
    expect(() => defineLesson({ ...where, title: "" })).toThrow(/3\.2[\s\S]*title/);
  });
});

it("nomor pelajaran tidak ada yang kembar", () => {
  expect(new Set(lessons.map((lesson) => lesson.id)).size).toBe(lessons.length);
});

describe.each(lessons)("pelajaran $id", (lesson) => {
  const { data, hiddenData } = seeds[lesson.seed];
  let engine: TestEngine;
  beforeAll(async () => { engine = await createTestEngine(data); });
  afterAll(async () => { await engine.close(); });

  it("contoh di materi bisa dianimasikan dan setiap catatan punya langkahnya", async () => {
    const trace = await engine.trace(lesson.demo.sql);

    expect(trace.coverage).toBe("full");
    expect(trace.steps.map((step) => step.kind)).toEqual(expect.arrayContaining(Object.keys(lesson.demo.notes)));
  });

  it.each(lesson.exercises)("soal $title: solusi benar, isi awal belum benar", async (exercise) => {
    const key = { ...exercise, hiddenData };
    const solved = await checkAnswer(exercise.solution, key, engine);

    expect(solved.verdict).toEqual({ status: "correct" });
    expect(solved.trace?.coverage).toBe("full");
    expect(solved.expected.rows.length).toBeGreaterThan(0);
    if (exercise.starter) {
      expect((await checkAnswer(exercise.starter, key, engine)).verdict.status).not.toBe("correct");
    }
  });
});

describe("3.2, soal Menu untuk promo", () => {
  let engine: TestEngine;
  beforeAll(async () => { engine = await createTestEngine(seeds[where.seed].data); });
  afterAll(async () => { await engine.close(); });
  const verdict = async (condition: string) => {
    const key = { ...where.exercises[0]!, hiddenData: seeds[where.seed].hiddenData };
    return (await checkAnswer(`SELECT nama, harga FROM menu WHERE ${condition}`, key, engine)).verdict;
  };

  it("harga > 15000 kehilangan Americano", async () => {
    expect(await verdict("harga > 15000")).toMatchObject({ status: "wrong", difference: { missing: [3], extra: [] } });
  });

  it.each(["harga > 14999", "NOT harga < 15000"])("%s juga benar", async (condition) => {
    expect(await verdict(condition)).toEqual({ status: "correct" });
  });

  it.each(["harga > 12000", "harga <> 12000", "nama <> 'Teh Melati'", "id < 6", "harga BETWEEN 15000 AND 30000"])(
    "%s hanya cocok karena kebetulan",
    async (condition) => {
      expect(await verdict(condition)).toEqual({ status: "wrong_on_other_data" });
    },
  );
});
