/** Data yang tampil sebelum database dimuat. Perbarui berkasnya dengan: npm test -- -u */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { lessons } from "../../content/modules";
import { savedDemo, savedExamples, savedResults, savedTables } from "../../content/saved";
import { seeds, type SeedName } from "../../content/seeds";
import { checkAnswer } from "../../engine/grade";
import { createTestEngine, type TestEngine } from "../engine/setup";
import { describeTables } from "./describe-tables";

const toFile = (value: unknown) => JSON.stringify(value, null, 1) + "\n";

describe.each(Object.keys(seeds) as SeedName[])("data awal %s", (name) => {
  let engine: TestEngine;
  beforeAll(async () => { engine = await createTestEngine(seeds[name].data); });
  afterAll(async () => { await engine.close(); });

  it("isi tabel tersimpan sama dengan database, dan setiap tabel punya keterangan", async () => {
    const tables = await describeTables(engine.db);

    await expect(toFile(tables)).toMatchFileSnapshot(`../../content/seeds/${name}.tables.json`);
    expect(tables.map((table) => table.name).sort()).toEqual(Object.keys(seeds[name].notes).sort());
  });

  it("hasil yang diminta tiap soal sama dengan hasil solusinya", async () => {
    const results: Record<string, unknown> = {};
    for (const lesson of lessons.filter((item) => item.seed === name)) {
      results[lesson.id] = await Promise.all(lesson.exercises.map(({ solution }) => engine.db.query(solution)));
    }

    await expect(toFile(results)).toMatchFileSnapshot(`../../content/seeds/${name}.results.json`);
  });

  it("Trace contoh di Materi sama dengan keluaran mesin", async () => {
    const demos: Record<string, unknown> = {};
    for (const lesson of lessons.filter((item) => item.seed === name)) demos[lesson.id] = await engine.trace(lesson.demo.sql);

    await expect(toFile(demos)).toMatchFileSnapshot(`../../content/seeds/${name}.demos.json`);
  });

  it("contoh aturan dan query yang kelihatannya benar sama dengan hasil database", async () => {
    const examples: Record<string, unknown> = {};
    for (const { id, rules, trap } of lessons.filter((item) => item.seed === name)) {
      const { verdict } = await checkAnswer(trap.wrong, { solution: trap.right, ordered: false, hiddenData: "SELECT 1" }, engine);
      examples[id] = {
        rules: await Promise.all(rules.map(({ sql }) => engine.db.query(sql))),
        trap: {
          wrong: await engine.db.query(trap.wrong),
          right: await engine.db.query(trap.right),
          difference: verdict.status === "wrong" ? verdict.difference : null,
        },
      };
    }

    await expect(toFile(examples)).toMatchFileSnapshot(`../../content/seeds/${name}.examples.json`);
  });
});

it("setiap soal punya hasil tersimpan dan tabel yang dibuka ada", () => {
  for (const lesson of lessons) {
    expect(savedResults(lesson)).toHaveLength(lesson.exercises.length);
    for (const { table } of lesson.exercises) expect(Object.keys(seeds[lesson.seed].notes)).toContain(table);
  }
});

it("baris yang disebut di Materi ada di tabelnya", () => {
  for (const lesson of lessons) {
    const { seed, play, aside } = lesson;
    const table = savedTables(seed).find((item) => item.name === play.table)!;
    expect(table.columns.map((column) => column.name)).toEqual(expect.arrayContaining(["nama", play.column]));
    const names = table.rows.map((row) => row[table.columns.findIndex((column) => column.name === "nama")]);
    expect(names).toEqual(expect.arrayContaining(play.rows));
    const trace = savedDemo(lesson);
    const dropped = new Set(trace.steps.flatMap((step) => step.dropped.map((item) => item.key)));
    const row = trace.steps[0]!.rowsOut.find((item) => Object.values(item.cells).includes(aside.row));
    expect(dropped).toContain(row?.key);
  }
});

it("isi contoh di Materi 3.2 sama dengan dokumennya", () => {
  const { rules, trap } = savedExamples(lessons.find((lesson) => lesson.id === "3.2")!);
  expect(rules.map((result) => result.rows.map((row) => row[0]))).toEqual([
    ["Matcha", "Croissant", "Teh Melati", "Roti Bakar", "Donat Kopi", "Teh Susu"],
    ["Matcha", "Croissant", "Kopi Susu Gula Aren"],
    ["Kopi Susu", "Matcha", "Croissant", "Kopi Susu Gula Aren"],
    ["1", "2"],
  ]);
  expect(trap.wrong.rows).toEqual([]);
  expect(trap.right.rows.map((row) => row[0])).toEqual(["Croissant", "Roti Bakar", "Donat Kopi"]);
  expect(trap.difference).toMatchObject({ missing: [0, 1, 2], extra: [] });
});
