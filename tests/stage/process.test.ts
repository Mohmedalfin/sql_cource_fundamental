import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { askAbout, canStage, follow, momentsOf, settled, stageAt } from "../../stage/process";
import { kedaiSenjaRamai } from "../../content/seeds/kedai-senja-ramai";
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
    expect(stage).toMatchObject({ slots: 6, pool: { capacity: 2, count: 0, more: 0 }, gate: null });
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
    expect(stage.pool).toEqual({ capacity: 2, count: 2, more: 0 });
    expect(stage.gate).toBeNull();
  });

  it("gerbang berhenti di baris penyebabnya, didahulukan yang nilainya tepat di batas", async () => {
    const trace = await engine.trace("SELECT nama, harga FROM menu WHERE harga < 15000");
    const missing = ["menu:(0,1)", "menu:(0,4)"];
    const stage = stageAt(trace, settled(trace, 1), { cause: { step: 1, missing, extra: ["menu:(0,6)"] } });
    expect(stage.gate).toMatchObject({ slot: 3, name: "Americano", asking: false });
    expect(stage.rows.map((row) => row.problem)).toEqual(["missing", null, null, "missing", null, "extra"]);
  });

  it("gerbang pindah ke baris yang ditanyakan, dan baris lain tetap di tempatnya", async () => {
    const trace = await engine.trace(where);
    const plain = stageAt(trace, settled(trace, 1));
    const about = (key: string) => stageAt(trace, askAbout(trace, settled(trace, 1), key));
    expect(about("menu:(0,2)").gate).toMatchObject({ slot: 1, name: "Matcha", verdict: "true", asking: false });
    expect(about("menu:(0,6)").gate).toMatchObject({ slot: 5, name: "Teh Melati", verdict: "false", asking: false });
    expect(about("menu:(0,6)").rows).toEqual(plain.rows);
  });

  it("baris yang sama ditanyakan lagi berarti selesai; di tengah ujian, ujiannya langsung selesai", async () => {
    const trace = await engine.trace(where);
    const asked = askAbout(trace, { step: 1, tested: 2 }, "menu:(0,2)");
    expect(asked).toEqual({ step: 1, tested: 6, asked: "menu:(0,2)" });
    expect(askAbout(trace, asked, "menu:(0,2)")).toEqual(settled(trace, 1));
    expect(askAbout(trace, asked, "menu:(0,3)").asked).toBe("menu:(0,3)");
  });

  it("baris yang ditanyakan menang atas baris penyebab, lalu gerbangnya kembali ke sana", async () => {
    const trace = await engine.trace(where);
    const cause = { step: 1, missing: ["menu:(0,4)"], extra: [] };
    const asked = askAbout(trace, settled(trace, 1), "menu:(0,1)");
    expect(stageAt(trace, asked, { cause }).gate?.name).toBe("Kopi Susu");
    expect(stageAt(trace, askAbout(trace, asked, "menu:(0,1)"), { cause }).gate?.name).toBe("Americano");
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

describe("tabel yang lebih panjang dari panggungnya", () => {
  let busy: TestEngine;
  beforeAll(async () => { busy = await createTestEngine(kedaiSenjaRamai); });
  afterAll(async () => { await busy.close(); });
  const pooled = (stage: ReturnType<typeof stageAt>) =>
    stage.rows.filter((row) => row.place === "pool").sort((a, b) => a.slot - b.slot).map((row) => (row.tucked ? `(${row.name})` : row.name));

  it("kolam yang pas enam baris menampilkan semuanya", async () => {
    const trace = await busy.trace("SELECT nama FROM menu WHERE kategori = 'kopi'");
    const stage = stageAt(trace, settled(trace, 1));
    expect(stage.pool).toEqual({ count: 6, capacity: 6, more: 0 });
    expect(stage.rows.some((row) => row.tucked)).toBe(false);
  });

  it("lebih dari enam: tempat terakhir untuk sisanya", async () => {
    const trace = await busy.trace("SELECT nama FROM menu WHERE harga > 24000");
    const stage = stageAt(trace, settled(trace, 1));
    expect(stage.pool).toEqual({ count: 8, capacity: 6, more: 3 });
    expect(pooled(stage)).toEqual(["Kopi Susu", "Americano", "Kopi Susu Gula Aren", "Teh Melati", "Es Kopi Hitam", "(Roti Bakar)", "(Donat Kopi)", "(Teh Susu)"]);
    // Baris keenam baru diselipkan setelah yang ketujuh datang.
    expect(stageAt(trace, { step: 1, tested: 8 }).pool).toEqual({ count: 6, capacity: 6, more: 0 });
  });

  it("baris yang salah dibuang tidak pernah tersembunyi lebih dulu", async () => {
    const trace = await busy.trace("SELECT nama FROM menu WHERE harga > 24000");
    const stage = stageAt(trace, settled(trace, 1), { cause: { step: 1, missing: ["menu:(0,9)", "menu:(0,10)"], extra: [] } });
    expect(pooled(stage).slice(0, 3)).toEqual(["Donat Kopi", "Teh Susu", "Kopi Susu"]);
  });

  it("tempat yang terisi menyusut setelah WHERE selesai", async () => {
    const trace = await busy.trace("SELECT nama FROM menu WHERE kategori = 'kopi'");
    expect([0, 1, 2].map((step) => stageAt(trace, settled(trace, step)).filled)).toEqual([10, 10, 4]);
    expect(stageAt(trace, settled(trace, 2), { gaps: [1, 2] }).filled).toBe(6);
  });

  it("bergeser hanya kalau perlu, dan menyisakan satu baris di atas dan di bawahnya", () => {
    const seen = (slot: number, from = 0) => follow({ from, visible: 6, filled: 10 }, slot);
    expect([0, 3, 4, 5, 7, 9].map((slot) => seen(slot))).toEqual([0, 0, 0, 1, 3, 4]);
    expect(seen(4, 4)).toBe(3);
    expect(seen(0, 4)).toBe(0);
    expect(follow({ from: 3, visible: 6, filled: 4 }, 3)).toBe(0);
    expect(follow({ from: 0, visible: 10, filled: 10 }, 9)).toBe(0);
  });
});
