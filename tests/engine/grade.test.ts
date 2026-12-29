import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { checkAnswer, type AnswerKey } from "../../engine/grade";
import { createTestEngine, type TestEngine } from "./setup";

const seed = `
CREATE TABLE barang (id integer PRIMARY KEY, nama text, harga integer);
INSERT INTO barang VALUES (1, 'Teh', 10), (2, 'Kopi', 20), (3, 'Roti', 30), (4, 'Kopi', 20);`;
const hiddenData = `
TRUNCATE barang;
INSERT INTO barang VALUES (1, 'Susu', 19), (2, 'Kopi', 20), (3, 'Kue', 90);`;

const key = (over: Partial<AnswerKey> = {}): AnswerKey => ({
  solution: "SELECT nama, harga FROM barang WHERE harga >= 20",
  ordered: false,
  hiddenData,
  ...over,
});

let engine: TestEngine;
beforeAll(async () => { engine = await createTestEngine(seed); });
afterAll(async () => { await engine.close(); });

const check = (sql: string, over?: Partial<AnswerKey>) => checkAnswer(sql, key(over), engine);
const count = async () => (await engine.db.query("SELECT count(*), sum(harga) FROM barang")).rows[0];

describe("checkAnswer: jawaban benar", () => {
  it.each([
    ["sama persis", "SELECT nama, harga FROM barang WHERE harga >= 20"],
    ["ditulis dengan cara lain", "select b.nama, b.harga from barang b where not (b.harga < 20);"],
    ["urutan barisnya lain", "SELECT nama, harga FROM barang WHERE harga >= 20 ORDER BY harga DESC"],
    ["angkanya ditulis dengan desimal", "SELECT nama, harga * 1.00 AS harga FROM barang WHERE harga >= 20"],
  ])("%s", async (_, sql) => {
    expect((await check(sql)).verdict).toEqual({ status: "correct" });
  });

  it("membawa Trace query user dan hasil yang diminta", async () => {
    const result = await check("SELECT nama, harga FROM barang WHERE harga >= 20");

    expect(result.trace?.coverage).toBe("full");
    expect(result.expected).toEqual({
      columns: ["nama", "harga"],
      rows: [["Kopi", "20"], ["Roti", "30"], ["Kopi", "20"]],
    });
  });
});

describe("checkAnswer: baris yang berbeda", () => {
  it("menunjuk baris yang hilang di hasil yang diminta", async () => {
    const { verdict } = await check("SELECT nama, harga FROM barang WHERE harga > 20");

    expect(verdict).toEqual({
      status: "wrong",
      difference: { columns: "same", missing: [0, 2], extra: [], order: "same" },
    });
  });

  it("menunjuk baris yang tidak diminta di hasil user", async () => {
    const { verdict } = await check("SELECT nama, harga FROM barang");
    expect(verdict).toMatchObject({ status: "wrong", difference: { missing: [], extra: [0] } });
  });

  it("menghitung baris kembar satu per satu", async () => {
    const { verdict } = await check("SELECT DISTINCT nama, harga FROM barang WHERE harga >= 20");
    expect(verdict).toMatchObject({ status: "wrong", difference: { missing: [2], extra: [] } });
  });

  it("membedakan NULL dari teks kosong", async () => {
    const { verdict } = await check("SELECT nama, NULL AS harga FROM barang WHERE harga >= 20", {
      solution: "SELECT nama, '' AS harga FROM barang WHERE harga >= 20",
    });
    expect(verdict).toMatchObject({ status: "wrong", difference: { values: ["harga"] } });
  });
});

describe("checkAnswer: barisnya benar, isi kolomnya salah", () => {
  const raised = { solution: "SELECT nama, harga, harga + 2 AS baru FROM barang" };

  it("yang disebut kolomnya, bukan semua barisnya", async () => {
    const { verdict, cause } = await check("SELECT nama, harga, harga AS baru FROM barang ORDER BY id DESC", raised);
    expect(verdict).toEqual({
      status: "wrong",
      difference: { columns: "same", missing: [], extra: [], order: "same", values: ["baru"] },
    });
    expect(cause).toBeNull();
  });

  it("kolomnya boleh terbalik, dan bisa lebih dari satu", async () => {
    const { verdict } = await check("SELECT harga AS baru, nama, 0 AS harga FROM barang", raised);
    expect(verdict).toMatchObject({ difference: { columns: "reordered", missing: [], extra: [], values: ["harga", "baru"] } });
  });

  it("kalau barisnya juga salah, barisnya yang ditunjuk", async () => {
    const { verdict } = await check("SELECT nama, harga, harga AS baru FROM barang WHERE harga > 10", raised);
    expect(verdict).toMatchObject({ difference: { missing: [0, 1, 2, 3], extra: [0, 1, 2] } });
    expect(verdict).not.toHaveProperty("difference.values");
  });
});

describe("checkAnswer: kolom yang berbeda", () => {
  it("kolom kurang atau salah nama: barisnya tidak dibandingkan", async () => {
    for (const sql of ["SELECT nama FROM barang", "SELECT nama, harga AS h FROM barang", "SELECT * FROM barang"]) {
      expect((await check(sql)).verdict).toEqual({
        status: "wrong",
        difference: { columns: "different", missing: [], extra: [], order: "same" },
      });
    }
  });

  it("kolom terbalik: barisnya tetap dibandingkan", async () => {
    const { verdict } = await check("SELECT harga, nama FROM barang WHERE harga > 20");
    expect(verdict).toMatchObject({ status: "wrong", difference: { columns: "reordered", missing: [0, 2], extra: [] } });
  });
});

describe("checkAnswer: urutan", () => {
  const ordered = { solution: "SELECT id, harga FROM barang ORDER BY harga DESC, id", ordered: true };

  it("dinilai hanya kalau diminta", async () => {
    const upsideDown = "SELECT id, harga FROM barang ORDER BY harga, id";
    expect((await check(upsideDown, ordered)).verdict).toMatchObject({
      status: "wrong",
      difference: { missing: [], extra: [], order: "different" },
    });
    expect((await check(upsideDown, { ...ordered, ordered: false })).verdict).toEqual({ status: "correct" });
    expect((await check(ordered.solution, ordered)).verdict).toEqual({ status: "correct" });
  });
});

describe("checkAnswer: data tersembunyi", () => {
  it.each([
    ["kebetulan cocok", "SELECT nama, harga FROM barang WHERE harga > 10"],
    ["jawaban ditulis langsung", "SELECT * FROM (VALUES ('Kopi', 20), ('Roti', 30), ('Kopi', 20)) AS t(nama, harga)"],
    ["gagal di data lain", "SELECT nama, harga + 0 / (90 - harga) AS harga FROM barang WHERE harga >= 20"],
  ])("menolak query yang %s", async (_, sql) => {
    expect((await check(sql)).verdict).toEqual({ status: "wrong_on_other_data" });
  });

  it("tidak meninggalkan apa pun di data yang terlihat", async () => {
    await check("SELECT nama, harga FROM barang WHERE harga >= 20");
    await check("SELECT nama, harga + 0 / (90 - harga) AS harga FROM barang WHERE harga >= 20");

    expect(await count()).toEqual(["4", "80"]);
  });
});

describe("checkAnswer: bukan satu SELECT", () => {
  it.each([
    ["kosong", " -- nanti", "Belum ada query untuk dinilai."],
    ["dua perintah", "SELECT 1; SELECT 2", "Tulis satu query saja."],
    ["DELETE", "DELETE FROM barang", "Soal ini dijawab dengan SELECT. Datanya tidak diubah."],
    ["COMMIT", "COMMIT", "Soal ini dijawab dengan SELECT. Datanya tidak diubah."],
    ["DELETE di dalam WITH", "WITH x AS (DELETE FROM barang RETURNING *) SELECT nama, harga FROM x", "Soal ini dijawab dengan SELECT. Datanya tidak diubah."],
    ["SELECT INTO", "SELECT * INTO salinan FROM barang", "Soal ini dijawab dengan SELECT. Datanya tidak diubah."],
  ])("%s: tidak dinilai dan data tetap utuh", async (_, sql, message) => {
    expect(await check(sql)).toMatchObject({ verdict: { status: "not_graded", message }, trace: null });
    expect(await count()).toEqual(["4", "80"]);
  });

  it("error PostgreSQL diteruskan apa adanya, dan database tetap bisa dipakai", async () => {
    await expect(check("SELECT nma FROM barang")).rejects.toMatchObject({ code: "42703" });
    await expect(check("SELEC nama")).rejects.toMatchObject({ code: "42601" });
    expect((await check("SELECT nama, harga FROM barang WHERE harga >= 20")).verdict).toEqual({ status: "correct" });
    await engine.db.exec("CREATE TABLE boleh_menulis (id integer); DROP TABLE boleh_menulis");
  });
});
