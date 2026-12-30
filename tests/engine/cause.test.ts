import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { checkAnswer } from "../../engine/grade";
import { createTestEngine, type TestEngine } from "./setup";

let engine: TestEngine;
beforeAll(async () => { engine = await createTestEngine(); });
afterAll(async () => { await engine.close(); });

const solution = "SELECT nama, harga FROM menu WHERE harga >= 15000";
async function causeOf(sql: string, key = solution, ordered = false) {
  const { cause, trace } = await checkAnswer(sql, { solution: key, ordered, hiddenData: "SELECT 1" }, engine);
  return cause && { step: trace!.steps[cause.step]?.kind ?? null, missing: cause.missing, extra: cause.extra };
}

describe("penyebab jawaban salah", () => {
  it("baris yang diminta terbuang di WHERE", async () => {
    expect(await causeOf("SELECT nama, harga FROM menu WHERE harga > 15000"))
      .toEqual({ step: "filter", missing: ["menu:(0,4)"], extra: [] });
  });

  it("baris yang tidak diminta lolos dari WHERE", async () => {
    expect(await causeOf("SELECT nama, harga FROM menu WHERE harga >= 12000"))
      .toEqual({ step: "filter", missing: [], extra: ["menu:(0,6)"] });
  });

  it("alias tabel dan urutan yang lain tidak membingungkan", async () => {
    expect(await causeOf("SELECT m.nama, m.harga FROM menu m WHERE m.harga < 15000 ORDER BY m.harga"))
      .toEqual({ step: "filter", missing: ["m:(0,1)", "m:(0,2)", "m:(0,3)", "m:(0,4)", "m:(0,5)"], extra: ["m:(0,6)"] });
  });

  it("baris yang diminta terpotong LIMIT", async () => {
    expect(await causeOf("SELECT nama, harga FROM menu WHERE harga >= 15000 ORDER BY id LIMIT 4"))
      .toEqual({ step: "limit", missing: ["menu:(0,5)"], extra: [] });
  });

  it.each([
    ["jawabannya benar", solution],
    ["belum ada WHERE yang bisa disalahkan", "SELECT nama, harga FROM menu"],
    ["hanya kolomnya yang salah", "SELECT * FROM menu WHERE harga >= 15000"],
    ["hanya query-nya yang mengelompokkan baris", "SELECT kategori AS nama, count(*) AS harga FROM menu GROUP BY kategori"],
    ["tabelnya lain", "SELECT nama, id FROM pelanggan WHERE id > 2"],
  ])("tidak ada kalau %s", async (_, sql) => {
    expect(await causeOf(sql)).toBeNull();
  });

  describe("GROUP BY", () => {
    const perKota = "SELECT kota, count(*) AS banyak FROM pelanggan GROUP BY kota";
    const causeIn = async (sql: string, key = perKota) => {
      const { cause, trace, verdict } = await checkAnswer(sql, { solution: key, ordered: false, hiddenData: "SELECT 1" }, engine);
      const labels = cause?.extra.map((group) => trace!.steps[cause.step]!.groups!.find((item) => item.key === group)!.label);
      return { labels, grouping: cause?.grouping, values: verdict.status === "wrong" ? verdict.difference.values : undefined };
    };

    it("kolom tambahan memecah kelompoknya, dan yang ditunjuk hanya yang pecah", async () => {
      expect(await causeIn("SELECT p.kota, count(*) AS banyak FROM pelanggan p GROUP BY p.kota, p.nama")).toEqual({
        labels: ["Sleman, Ayu", "Sleman, Bima"], grouping: { made: 5, wanted: 4, needless: ["nama"], lacking: [] }, values: undefined,
      });
    });

    it("kolom yang belum dikelompokkan membuat isinya bercampur", async () => {
      const key = "SELECT tanggal, pelanggan_id, sum(total) AS uang FROM pesanan GROUP BY tanggal, pelanggan_id";
      expect(await causeIn("SELECT tanggal, min(pelanggan_id) AS pelanggan_id, sum(total) AS uang FROM pesanan GROUP BY tanggal", key))
        .toMatchObject({ grouping: { needless: [], lacking: ["pelanggan_id"] } });
    });

    it("kelompoknya benar, hitungannya salah di satu kelompok", async () => {
      expect(await causeIn("SELECT kota, count(kota) AS banyak FROM pelanggan GROUP BY kota")).toEqual({ labels: ["NULL"], grouping: undefined, values: ["banyak"] });
    });

    it("nilai yang diubah di SELECT tidak menunjuk kelompok", async () => {
      expect(await causeIn("SELECT coalesce(kota, 'kosong') AS kota, count(*) AS banyak FROM pelanggan GROUP BY pelanggan.kota"))
        .toEqual({ labels: undefined, grouping: undefined, values: ["kota"] });
    });
  });

  it("isi yang sama tetapi urutannya salah tidak punya baris penyebab", async () => {
    const key = "SELECT nama, harga FROM menu ORDER BY harga";
    expect(await causeOf("SELECT nama, harga FROM menu ORDER BY harga DESC", key, true)).toBeNull();
  });

  it("syarat yang gagal kalau diuji sendiri tidak menggagalkan penilaian", async () => {
    // id <> 1 melindungi pembagiannya. Diuji terpisah, pembagian dengan nol itu gagal.
    const sql = "SELECT nama, harga FROM menu WHERE id <> 1 AND harga / (id - 1) > 1";
    const { trace, cause } = await checkAnswer(sql, { solution, ordered: false, hiddenData: "SELECT 1" }, engine);
    expect(trace).toMatchObject({ coverage: "full" });
    expect(trace!.steps[1]!.tests).toBeUndefined();
    expect(cause).toMatchObject({ missing: ["menu:(0,1)"] });
  });
});

describe("hitungan tanpa GROUP BY", () => {
  const total = "SELECT COUNT(*) AS banyak, SUM(total) AS uang FROM pesanan WHERE pelanggan_id = 1";
  const causeIn = async (sql: string, key = total) => {
    const { cause, trace, verdict } = await checkAnswer(sql, { solution: key, ordered: false, hiddenData: "SELECT 1" }, engine);
    return { step: cause && trace!.steps[cause.step]!.kind, cause, values: verdict.status === "wrong" ? verdict.difference.values : undefined };
  };

  it("hitungannya yang salah: yang ditunjuk hitungan dan kolomnya", async () => {
    const { step, cause, values } = await causeIn("SELECT COUNT(*) AS banyak, COUNT(total) AS uang FROM pesanan WHERE pelanggan_id = 1");
    expect([step, values, cause!.missing]).toEqual(["group", ["uang"], []]);
    expect(cause!.counts).toEqual([{ label: "count(total)", column: "uang" }]);
  });

  it("barisnya yang salah: WHERE, atau nampannya kalau belum ada WHERE", async () => {
    const wrongFilter = await causeIn("SELECT COUNT(*) AS banyak, SUM(total) AS uang FROM pesanan WHERE pelanggan_id = 2");
    expect(wrongFilter.step).toBe("filter");
    expect(wrongFilter.cause!.missing.length).toBeGreaterThan(0);
    const unfiltered = await causeIn("SELECT COUNT(*) AS banyak, SUM(total) AS uang FROM pesanan");
    expect([unfiltered.step, unfiltered.values, unfiltered.cause!.missing]).toEqual(["group", ["banyak", "uang"], []]);
    expect(unfiltered.cause!.extra.length).toBeGreaterThan(0);
    expect(unfiltered.cause!.extra.every((key) => key.startsWith("pesanan:"))).toBe(true);
  });

  it("GROUP BY yang tidak diminta ditunjuk sebagai kelompok yang terlalu kecil", async () => {
    const { cause } = await causeIn("SELECT SUM(total) AS uang FROM pesanan GROUP BY pelanggan_id", "SELECT SUM(total) AS uang FROM pesanan");
    expect(cause!.grouping).toMatchObject({ wanted: 1, needless: ["pelanggan_id"], lacking: [] });
  });
});
