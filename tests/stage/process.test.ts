import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { canStage, momentsOf, settled, stageAt } from "../../stage/process";
import { createTestEngine, type TestEngine } from "../engine/setup";

let engine: TestEngine;
beforeAll(async () => { engine = await createTestEngine(); });
afterAll(async () => { await engine.close(); });

const where = "SELECT nama, harga FROM menu WHERE harga > 15000";
const brief = (stage: ReturnType<typeof stageAt>) => stage.rows.map((row) => [row.name, row.place, row.slot]);

describe("panggung proses", () => {
  it("menggambar query satu tabel, tetapi belum JOIN dan GROUP BY", async () => {
    expect(canStage(await engine.trace(`${where} ORDER BY harga LIMIT 2`))).toBe(true);
    expect(canStage(await engine.trace("SELECT kategori, count(*) FROM menu GROUP BY kategori"))).toBe(false);
    expect(canStage(await engine.trace("SELECT p.id FROM pesanan p JOIN pelanggan l ON l.id = p.pelanggan_id"))).toBe(false);
    expect(canStage(await engine.trace("SELECT DISTINCT kategori FROM menu"))).toBe(false);
  });

  it("FROM: semua baris di tabel, kolamnya sudah menunggu", async () => {
    const stage = stageAt(await engine.trace(where), { step: 0, tested: 0 });
    expect(stage.columns).toEqual(["id", "nama", "kategori", "harga"]);
    expect(stage.rows.map((row) => row.slot)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(stage.rows.every((row) => row.place === "table" && row.state === "waiting")).toBe(true);
    expect(stage).toMatchObject({ slots: 6, pool: { capacity: 2, count: 0 }, gate: null });
  });

  it("WHERE: barisnya diuji satu per satu", async () => {
    const trace = await engine.trace(where);
    const stage = stageAt(trace, { step: 1, tested: 3 });
    expect(stage.rows.map((row) => row.state)).toEqual(["passed", "passed", "passed", "testing", "waiting", "waiting"]);
    expect(stage.gate).toMatchObject({ slot: 3, name: "Americano", verdict: "false", test: { text: "15000 > 15000" }, asking: true });
  });

  it("WHERE selesai: yang terbuang di kolam, tempatnya di tabel dibiarkan kosong", async () => {
    const trace = await engine.trace(where);
    const stage = stageAt(trace, settled(trace, 1));
    expect(brief(stage)).toEqual([
      ["Kopi Susu", "table", 0], ["Matcha", "table", 1], ["Croissant", "table", 2], ["Americano", "pool", 0],
      ["Kopi Susu Gula Aren", "table", 4], ["Teh Melati", "pool", 1],
    ]);
    expect(stage.pool).toEqual({ capacity: 2, count: 2 });
    expect(stage.gate).toBeNull();
  });

  it("gerbang berhenti di baris penyebabnya, didahulukan yang nilainya tepat di batas", async () => {
    const trace = await engine.trace("SELECT nama, harga FROM menu WHERE harga < 15000");
    const missing = ["menu:(0,1)", "menu:(0,4)"];
    const stage = stageAt(trace, settled(trace, 1), { cause: { step: 1, missing, extra: ["menu:(0,6)"] } });
    expect(stage.gate).toMatchObject({ slot: 3, name: "Americano", asking: false });
    expect(stage.rows.map((row) => row.problem)).toEqual(["missing", null, null, "missing", null, "extra"]);
  });

  it("SELECT: baris yang tersisa merapat, celah untuk baris yang hilang tetap ada", async () => {
    const trace = await engine.trace(where);
    expect(brief(stageAt(trace, settled(trace, 2)))).toEqual([
      ["Kopi Susu", "table", 0], ["Matcha", "table", 1], ["Croissant", "table", 2], ["Americano", "pool", 0],
      ["Kopi Susu Gula Aren", "table", 3], ["Teh Melati", "pool", 1],
    ]);
    const withGap = stageAt(trace, settled(trace, 2), { gaps: [3] });
    expect(withGap.columns).toEqual(["nama", "harga"]);
    expect(withGap.rows[4]).toMatchObject({ slot: 4, cells: ["Kopi Susu Gula Aren", "23000"], color: 4 });
  });

  it("hasil akhir menandai baris yang tidak diminta walaupun WHERE-nya belum ada", async () => {
    const trace = await engine.trace("SELECT nama, harga FROM menu");
    const stage = stageAt(trace, settled(trace, 1), { extra: [5] });
    expect(stage.rows.filter((row) => row.problem).map((row) => [row.name, row.problem])).toEqual([["Teh Melati", "extra"]]);
  });

  it("ORDER BY menukar tempat, LIMIT memotong ke kolam", async () => {
    const trace = await engine.trace("SELECT nama FROM menu ORDER BY harga LIMIT 2");
    const at = (step: number) => brief(stageAt(trace, settled(trace, step))).filter(([name]) => name === "Teh Melati" || name === "Matcha");
    expect(trace.steps.map((step) => step.kind)).toEqual(["scan", "project", "sort", "limit"]);
    expect(at(1)).toEqual([["Matcha", "table", 1], ["Teh Melati", "table", 5]]);
    expect(at(2)).toEqual([["Matcha", "table", 5], ["Teh Melati", "table", 0]]);
    expect(at(3)).toEqual([["Matcha", "pool", 3], ["Teh Melati", "table", 0]]);
  });

  it("tanpa yang terbuang tidak perlu kolam; baris tanpa nama disebut dengan nomornya", async () => {
    const stage = stageAt(await engine.trace("SELECT id, total FROM pesanan"), { step: 0, tested: 0 });
    expect(stage.pool).toBeNull();
    expect(stage.rows[1]!.name).toBe("pesanan 2");
  });
});

describe("urutan putar", () => {
  it("FROM, tiap baris di gerbang, lalu SELECT", async () => {
    const moments = momentsOf(await engine.trace(where));
    expect(moments.map(({ step, tested }) => `${step}:${tested}`)).toEqual(["0:0", "1:0", "1:1", "1:2", "1:3", "1:4", "1:5", "1:6", "2:0"]);
    expect(moments.reduce((sum, moment) => sum + moment.hold, 0)).toBeLessThan(5000);
  });

  it("tabel panjang diuji sekaligus", async () => {
    await engine.db.exec("CREATE TABLE banyak AS SELECT n AS id FROM generate_series(1, 30) n");
    expect(momentsOf(await engine.trace("SELECT id FROM banyak WHERE id > 3"))).toHaveLength(3);
  });
});
