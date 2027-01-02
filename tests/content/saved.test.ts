/** Data yang tampil sebelum database dimuat. Perbarui berkasnya dengan: npm test -- -u */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { lessons, taughtLessons } from "@/content/modules";
import { savedDemo, savedExamples, savedResults, savedTables } from "@/content/saved";
import { seeds, type SeedName } from "@/content/seeds";
import { checkAnswer } from "@/engine/grade";
import { createTestEngine, type TestEngine } from "@/tests/engine/setup";
import { describeTables } from "./describe-tables";

const toFile = (value: unknown) => JSON.stringify(value, null, 1) + "\n";

describe.each(Object.keys(seeds) as SeedName[])("data awal %s", (name) => {
  let engine: TestEngine;
  beforeAll(async () => { engine = await createTestEngine(seeds[name].data); });
  afterAll(async () => { await engine.close(); });

  it("isi tabel tersimpan sama dengan database, dan setiap tabel punya keterangan", async () => {
    const tables = await describeTables(engine.db);

    await expect(toFile(tables)).toMatchFileSnapshot(`../../content/generated/${name}.tables.json`);
    expect(tables.map((table) => table.name).sort()).toEqual(Object.keys(seeds[name].notes).sort());
  });

  it("hasil yang diminta tiap soal sama dengan hasil solusinya", async () => {
    const results: Record<string, unknown> = {};
    for (const lesson of lessons.filter((item) => item.seed === name)) {
      results[lesson.id] = await Promise.all(lesson.exercises.map(({ solution }) => engine.db.query(solution)));
    }

    await expect(toFile(results)).toMatchFileSnapshot(`../../content/generated/${name}.results.json`);
  });

  it("Trace contoh di Materi sama dengan keluaran mesin", async () => {
    const demos: Record<string, unknown> = {};
    for (const lesson of taughtLessons.filter((item) => item.seed === name)) demos[lesson.id] = await engine.trace(lesson.demo.sql);

    await expect(toFile(demos)).toMatchFileSnapshot(`../../content/generated/${name}.demos.json`);
  });

  it("contoh aturan dan query yang kelihatannya benar sama dengan hasil database", async () => {
    const examples: Record<string, unknown> = {};
    for (const { id, rules, trap } of taughtLessons.filter((item) => item.seed === name)) {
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

    await expect(toFile(examples)).toMatchFileSnapshot(`../../content/generated/${name}.examples.json`);
  });
});

it("setiap soal punya hasil tersimpan dan tabel yang dibuka ada", () => {
  for (const lesson of lessons) {
    expect(savedResults(lesson)).toHaveLength(lesson.exercises.length);
    for (const { table } of lesson.exercises) expect(Object.keys(seeds[lesson.seed].notes)).toContain(table);
  }
});

it("baris yang disebut di Materi ada di tabelnya", () => {
  for (const lesson of taughtLessons) {
    const { seed, play, aside } = lesson;
    const table = savedTables(seed).find((item) => item.name === play.table)!;
    const columns = table.columns.map((column) => column.name);
    const cellsOf = (name: string) => table.rows.map((row) => row[columns.indexOf(name)]);
    const used = play.kind === "columns" ? play.start : play.kind === "groups" ? [...play.columns, play.sum] : play.kind === "combine" ? play.conditions.map(({ column }) => column)
      : play.kind === "limit" || play.kind === "places" ? [play.by, play.column] : play.kind === "functions" ? play.choices.map(({ column }) => column).filter((column) => column !== "*") : play.kind === "order" ? [play.by, play.sum] : play.kind === "keys" ? play.columns.map(({ name }) => name) : play.kind === "tables" ? play.parts[0]!.columns : [play.column];
    expect(columns).toEqual(expect.arrayContaining(["groups", "functions", "limit", "places", "order", "keys", "tables"].includes(play.kind) ? used : ["nama", ...used]));
    if (play.kind === "limit" || play.kind === "places" || play.kind === "order") for (const name of used) expect(cellsOf(name)).not.toContain(null);
    if (play.kind === "groups") expect(cellsOf(play.sum)).not.toContain(null);
    if (play.kind === "signs") expect(cellsOf("nama")).toEqual(expect.arrayContaining(play.rows));
    if (play.kind === "range") for (const value of cellsOf(play.column).map(Number)) expect(value >= play.min && value <= play.max).toBe(true);
    if (play.kind === "nulls") expect(cellsOf(play.column)).toEqual(expect.arrayContaining([null, play.value]));
    if (play.kind === "combine" || play.kind === "pattern") for (const name of used) expect(cellsOf(name)).not.toContain(null);
    const trace = savedDemo(lesson);
    // Nampan yang dibuang HAVING membawa semua barisnya.
    const members = new Map(trace.steps.flatMap((step) => step.groups ?? []).map((group) => [group.key, group.members]));
    const dropped = new Set(trace.steps.flatMap((step) => step.dropped.flatMap((item) => members.get(item.key) ?? [item.key])));
    const row = trace.steps.filter((step) => step.kind === "scan").flatMap((step) => step.rowsOut).find((item) => Object.values(item.cells).includes(aside.row));
    expect(row).toBeDefined();
    if (dropped.size > 0) expect(dropped).toContain(row!.key);
  }
});

const examplesOf = (id: string) => savedExamples(taughtLessons.find((lesson) => lesson.id === id)!);

it("isi contoh di Materi 3.1 sama dengan dokumennya", () => {
  const { rules, trap } = examplesOf("3.1");
  expect(rules.map((result) => [result.rows.length, ...result.columns])).toEqual([
    [10, "nama", "kategori"], [10, "harga", "nama"], [8, "id", "nama", "kota"], [10, "menu", "harga"], [10, "nama", "harga_dua"],
  ]);
  expect(trap.wrong).toMatchObject({ columns: ["harga"], rows: { length: 10, 0: ["Kopi Susu"] } });
  expect(trap.right).toMatchObject({ columns: ["nama", "harga"], rows: { length: 10 } });
  expect(trap.difference).toMatchObject({ columns: "different", missing: [], extra: [] });
});

it("isi contoh di Materi 3.3 sama dengan dokumennya", () => {
  const { rules, trap } = examplesOf("3.3");
  expect(rules.map((result) => result.rows.map((row) => row[0]))).toEqual([
    ["Roti Bakar", "Donat Kopi"],
    ["Kopi Susu", "Croissant", "Americano", "Kopi Susu Gula Aren", "Es Kopi Hitam", "Roti Bakar", "Donat Kopi"],
    ["Matcha", "Croissant", "Teh Melati", "Roti Bakar", "Donat Kopi", "Teh Susu"],
    ["Teh Melati", "Roti Bakar", "Donat Kopi", "Teh Susu"],
  ]);
  expect(trap.wrong.rows.map((row) => row[0])).toEqual(["Kopi Susu", "Croissant", "Americano", "Kopi Susu Gula Aren", "Es Kopi Hitam"]);
  expect(trap.right.rows.map((row) => row[0])).toEqual(["Croissant", "Kopi Susu Gula Aren"]);
  expect(trap.difference).toMatchObject({ missing: [], extra: [0, 2, 4] });
});

it("isi contoh di Materi 3.4 sama dengan dokumennya", () => {
  const { rules, trap } = examplesOf("3.4");
  const middle = ["Kopi Susu", "Americano", "Es Kopi Hitam", "Roti Bakar", "Teh Susu"];
  expect(rules.map((result) => result.rows.map((row) => row[0]))).toEqual([
    middle, ["3", "4", "5"], ["Ayu", "Bima", "Citra", "Dimaz", "Dimas Aji"],
    ["Matcha", "Croissant", "Kopi Susu Gula Aren", "Teh Melati", "Donat Kopi"],
  ]);
  expect(trap.wrong.rows).toEqual([]);
  expect(trap.right.rows.map((row) => row[0])).toEqual(middle);
});

it("isi contoh di Materi 3.5 sama dengan dokumennya", () => {
  const { rules, trap } = examplesOf("3.5");
  const coffee = ["Kopi Susu", "Kopi Susu Gula Aren", "Es Kopi Hitam", "Donat Kopi"];
  expect(rules.map((result) => result.rows.map((row) => row[0]))).toEqual([
    ["Teh Melati", "Teh Susu"], ["Donat Kopi"], coffee, ["Ayu"],
    ["Matcha", "Croissant", "Americano", "Teh Melati", "Es Kopi Hitam", "Roti Bakar", "Donat Kopi"], coffee,
  ]);
  expect(trap.wrong.rows).toEqual([]);
  expect(trap.right.rows.map((row) => row[0])).toEqual(coffee);
});

it("isi contoh di Materi 3.6 sama dengan dokumennya", () => {
  const { rules, trap } = examplesOf("3.6");
  expect(rules.map((result) => result.rows.map((row) => row[0]))).toEqual([
    ["Dimas", "Fitri"], ["Ayu", "Bima", "Citra", "Eka", "Dimaz", "Dimas Aji"], ["Citra", "Dimas", "Eka", "Dimaz", "Fitri"], [],
  ]);
  expect(trap.wrong.rows).toEqual([]);
  expect(trap.right.rows.map((row) => row[0])).toEqual(["Dimas", "Fitri"]);
});

it("isi contoh di Materi 5.2 sama dengan dokumennya", () => {
  const { rules, trap } = examplesOf("5.2");
  const lines = (rows: (string | null)[][]) => rows.map((row) => row.map((cell) => (cell ?? "NULL").replace("2027-01-0", "")).join(" ")).sort();
  expect(rules.map((result) => lines(result.rows as (string | null)[][]))).toEqual([
    ["kopi 4", "makanan 3", "non-kopi 3"],
    ["1 5", "2 7", "3 1", "4 4", "8 1"],
    ["Bantul 2", "NULL 2", "Sleman 3", "Yogyakarta 1"],
    ["4 qris 75000", "4 tunai 65000", "5 qris 100000", "6 NULL 18000", "6 qris 30000", "6 tunai 35000", "7 tunai 90000"],
    ["qris 2"],
  ]);
  expect(trap.wrong.rows).toHaveLength(10);
  expect(lines(trap.right.rows as (string | null)[][])).toEqual(["4 140000", "5 100000", "6 83000", "7 90000"]);
});

it("isi contoh di Materi 5.3 dan 5.4 sama dengan dokumennya", () => {
  const lines = (result: { rows: unknown[][] }) => result.rows.map((row) => row.map((cell) => String(cell ?? "NULL").replace("2027-01-0", "")).join(" ")).sort();
  const [where, having] = [examplesOf("5.3"), examplesOf("5.4")];
  expect(where.rules.map(lines)).toEqual([["kopi 2", "makanan 2", "non-kopi 2"], ["4 1", "5 1", "7 1"], ["qris 205000", "tunai 190000"]]);
  expect([lines(where.trap.wrong), lines(where.trap.right)]).toEqual([["4 75000", "5 100000", "6 30000"], ["4 75000", "5 100000", "6 48000"]]);
  expect(having.rules.map(lines)).toEqual([["kopi 4"], ["6 83000", "7 90000"], ["1 110000", "2 165000", "3 45000"], ["4 65000", "7 90000"]]);
  expect([lines(having.trap.wrong), lines(having.trap.right)]).toEqual([["7 90000"], ["4 140000", "5 100000", "7 90000"]]);
});

it("isi contoh di Materi 5.5 sama dengan dokumennya, urutannya juga", () => {
  const lines = (result: { rows: unknown[][] }) => result.rows.map((row) => row.join(" ").replace("2027-01-0", ""));
  const { rules, trap } = examplesOf("5.5");
  expect(rules.map(lines)).toEqual([
    ["kopi 4", "makanan 3", "non-kopi 3"], ["2 7", "1 5", "4 4", "3 1", "8 1"], ["non-kopi 19333", "kopi 19000", "makanan 19000"],
    ["kopi 4", "makanan 3", "non-kopi 3"], ["4 140000", "5 100000"],
  ]);
  expect([lines(trap.wrong), lines(trap.right)]).toEqual([["6 83000"], ["4 140000"]]);
});

it("isi contoh di Materi 3.2 sama dengan dokumennya", () => {
  const { rules, trap } = examplesOf("3.2");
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

it("isi contoh di Materi 5.1 sama dengan dokumennya", () => {
  const { rules, trap } = examplesOf("5.1");
  expect(rules.map(({ columns, rows }) => [columns, rows])).toEqual([
    [["semua", "kota_terisi"], [["8", "6"]]], [["porsi"], [["18"]]], [["rata_rata"], [["19100"]]],
    [["pertama", "terakhir"], [["2027-01-04", "2027-01-07"]]], [["count"], [["10"]]],
  ]);
  expect([trap.wrong.rows, trap.right.rows, trap.difference.values]).toEqual([[["11"]], [["18"]], ["porsi"]]);
  expect(savedDemo(taughtLessons.find((lesson) => lesson.id === "5.1")!).result.rows).toEqual([["10", "413000", "90000"]]);
});
