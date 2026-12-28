/** Data yang tampil sebelum database dimuat. Perbarui berkasnya dengan: npm test -- -u */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { lessons } from "../../content/modules";
import { savedResults } from "../../content/saved";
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
});

it("setiap soal punya hasil tersimpan dan tabel yang dibuka ada", () => {
  for (const lesson of lessons) {
    expect(savedResults(lesson)).toHaveLength(lesson.exercises.length);
    for (const { table } of lesson.exercises) expect(Object.keys(seeds[lesson.seed].notes)).toContain(table);
  }
});
