/** Data yang tampil sebelum database dimuat. Perbarui berkasnya dengan: npm test -- -u */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { lessons } from "../../content/modules";
import { savedDemo, savedResults, savedTables } from "../../content/saved";
import { seeds, type SeedName } from "../../content/seeds";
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
});

it("setiap soal punya hasil tersimpan dan tabel yang dibuka ada", () => {
  for (const lesson of lessons) {
    expect(savedResults(lesson)).toHaveLength(lesson.exercises.length);
    for (const { table } of lesson.exercises) expect(Object.keys(seeds[lesson.seed].notes)).toContain(table);
  }
});

it("baris yang disebut di Materi ada di tabelnya", () => {
  for (const { seed, signs, aside, ...lesson } of lessons) {
    if (signs) {
      const table = savedTables(seed).find((item) => item.name === signs.table)!;
      expect(table.columns.map((column) => column.name)).toEqual(expect.arrayContaining(["nama", signs.column]));
      const names = table.rows.map((row) => row[table.columns.findIndex((column) => column.name === "nama")]);
      expect(names).toEqual(expect.arrayContaining(signs.rows));
    }
    const trace = savedDemo({ seed, signs, aside, ...lesson });
    const dropped = new Set(trace.steps.flatMap((step) => step.dropped.map((item) => item.key)));
    const row = trace.steps[0]!.rowsOut.find((item) => Object.values(item.cells).includes(aside.row));
    expect(dropped).toContain(row?.key);
  }
});
