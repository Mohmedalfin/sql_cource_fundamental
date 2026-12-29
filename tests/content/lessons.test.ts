import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { lessons } from "../../content/modules";
import { defineLesson } from "../../content/schema";
import { seeds } from "../../content/seeds";
import { checkAnswer } from "../../engine/grade";
import { canStage } from "../../stage/process";
import { createTestEngine, type TestEngine } from "../engine/setup";

const where = lessons.find((lesson) => lesson.id === "3.2")!;

describe("defineLesson", () => {
  it.each([
    ["nomor salah", { id: "tiga" }],
    ["tanpa soal", { exercises: [] }],
    ["data awal tidak dikenal", { seed: "kedai-lain" }],
    ["kunci salah ketik", { titel: "WHERE" }],
    ["tanpa ringkasan", { recap: [] }],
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

  it("contoh di materi bisa digambar, dan tiap langkahnya dijelaskan", async () => {
    const trace = await engine.trace(lesson.demo.sql);

    expect(canStage(trace)).toBe(true);
    expect(trace.steps.map((step) => step.kind)).toEqual(lesson.demo.steps.map((step) => step.kind));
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

/** Jawaban yang benar, yang salah dengan barisnya, dan yang hanya cocok karena kebetulan. */
type Answers = { right: string[]; wrong: [string, { missing: number[]; extra: number[] }][]; lucky: string[] };
const answers: Record<string, Answers> = {
  "Menu untuk promo": {
    right: ["harga > 14999", "NOT harga < 15000"],
    wrong: [["harga > 15000", { missing: [3], extra: [] }]],
    lucky: ["harga > 12000", "harga <> 12000", "nama <> 'Teh Melati'", "id < 6", "harga BETWEEN 15000 AND 30000"],
  },
  "Menu hemat": {
    right: ["harga <= 19999", "20000 > harga"],
    wrong: [["harga <= 20000", { missing: [], extra: [0] }]],
    lucky: ["harga <= 15000", "harga < 16000", "nama = 'Americano' OR nama = 'Teh Melati'", "id = 4 OR id = 6"],
  },
  "Selain kopi": {
    right: ["kategori != 'kopi'", "NOT kategori = 'kopi'"],
    wrong: [
      ["kategori = 'non-kopi'", { missing: [1], extra: [] }],
      ["kategori <> 'Kopi'", { missing: [], extra: [0, 3, 4] }],
    ],
    lucky: ["id = 2 OR id = 3 OR id = 6", "harga >= 25000 OR harga = 12000"],
  },
  "Pesanan kecil": {
    right: ["total < 40001", "NOT total > 40000"],
    wrong: [["total < 40000", { missing: [0], extra: [] }]],
    lucky: ["total < 75000", "total <= 50000", "id > 1", "total <> 75000"],
  },
};

describe.each(where.exercises)("3.2, soal $title", (exercise) => {
  const { right, wrong, lucky } = answers[exercise.title]!;
  let engine: TestEngine;
  beforeAll(async () => { engine = await createTestEngine(seeds[where.seed].data); });
  afterAll(async () => { await engine.close(); });
  const verdict = async (condition: string) => {
    const sql = exercise.solution.replace(/WHERE .*$/, `WHERE ${condition}`);
    return (await checkAnswer(sql, { ...exercise, hiddenData: seeds[where.seed].hiddenData }, engine)).verdict;
  };

  it.each(right)("%s juga benar", async (condition) => {
    expect(await verdict(condition)).toEqual({ status: "correct" });
  });

  it.each(wrong)("%s salah, dan barisnya ditunjuk", async (condition, difference) => {
    expect(await verdict(condition)).toMatchObject({ status: "wrong", difference });
  });

  it.each(lucky)("%s hanya cocok karena kebetulan", async (condition) => {
    expect(await verdict(condition)).toEqual({ status: "wrong_on_other_data" });
  });
});
