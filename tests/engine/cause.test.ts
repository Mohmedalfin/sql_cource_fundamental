import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { kedaiSenjaMinggu } from "../../content/seeds/kedai-senja-minggu";
import { blamesRows } from "../../engine/diagnose/cause";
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

describe("WHERE dan HAVING bersama GROUP BY", () => {
  let week: TestEngine;
  beforeAll(async () => { week = await createTestEngine(kedaiSenjaMinggu); });
  afterAll(async () => { await week.close(); });
  const daily = "SELECT tanggal, SUM(total) AS uang FROM pesanan";
  const causeIn = async (sql: string, key: string) => {
    const { cause, trace, verdict } = await checkAnswer(sql, { solution: key, ordered: false, hiddenData: "SELECT 1" }, week);
    const step = cause && trace!.steps[cause.step]!;
    const named = (keys: string[]) => keys.map((item) => step!.rowsIn.concat(step!.rowsOut).find((row) => row.key === item)!.cells).map((cells) => cells["pesanan.id"] ?? cells["pesanan.tanggal"] ?? cells["tanggal"]);
    return {
      step: step?.kind, missing: cause && named(cause.missing), extra: cause && named(cause.extra), tooEarly: cause?.tooEarly, rows: cause && blamesRows(trace!, cause),
      difference: verdict.status === "wrong" ? verdict.difference : null,
    };
  };

  it("lupa WHERE: baris yang berlebih baru ketahuan saat naik ke nampan", async () => {
    const result = await causeIn(`${daily} GROUP BY tanggal`, `${daily} WHERE bayar = 'tunai' GROUP BY tanggal`);
    expect(result).toMatchObject({ step: "group", rows: true, missing: [], extra: ["10", "12", "13", "16", "17"] });
    // Tanggal 5 tidak diminta sama sekali. Tanggal lain ada, tetapi uangnya salah.
    expect(result.difference).toMatchObject({ missing: [], values: ["uang"] });
    expect(result.difference!.extra).toHaveLength(1);
  });

  it("WHERE yang salah ditunjuk lebih dulu dari kelompoknya", async () => {
    expect(await causeIn(`${daily} WHERE total > 30000 GROUP BY tanggal`, `${daily} WHERE total >= 30000 GROUP BY tanggal`))
      .toMatchObject({ step: "filter", rows: true, missing: ["16"], extra: [], tooEarly: undefined });
  });

  it("kelompok yang dibuang di HAVING tidak disalahkan barisnya", async () => {
    const key = "SELECT bayar, SUM(total) AS uang FROM pesanan WHERE bayar IS NOT NULL GROUP BY bayar";
    const result = await causeIn("SELECT bayar, SUM(total) AS uang FROM pesanan GROUP BY bayar HAVING bayar = 'qris'", key);
    expect(result).toMatchObject({ step: "having", rows: false, extra: [] });
    expect(result.missing).toHaveLength(1);
  });

  it("syarat total yang ditulis di WHERE", async () => {
    const result = await causeIn(`${daily} WHERE total >= 90000 GROUP BY tanggal`, `${daily} GROUP BY tanggal HAVING SUM(total) >= 90000`);
    expect(result).toMatchObject({ step: "filter", tooEarly: true, rows: true });
    // Isi tanggal 6 tidak diminta, jadi hanya baris tanggal 4 dan 5 yang masih dibutuhkan.
    expect(result.missing).toEqual(["9", "10", "11", "12", "13"]);
  });

  it("nampan yang salah: di HAVING, atau di GROUP BY kalau belum ada HAVING", async () => {
    const key = `${daily} GROUP BY tanggal HAVING SUM(total) >= 90000`;
    expect(await causeIn(key.replace(">=", ">"), key)).toMatchObject({ step: "having", rows: false, missing: ["2027-01-07"], extra: [] });
    expect(await causeIn(key.replace("90000", "80000"), key)).toMatchObject({ step: "having", missing: [], extra: ["2027-01-06"] });
    expect(await causeIn(`${daily} GROUP BY tanggal`, key)).toMatchObject({ step: "group", rows: false, extra: ["2027-01-06"], difference: { missing: [] } });
  });

  describe("LIMIT", () => {
    const portions = "SELECT menu_id, SUM(jumlah) AS porsi FROM item_pesanan GROUP BY menu_id";
    const top = `${portions} ORDER BY porsi DESC LIMIT 3`;
    const blamed = async (sql: string, key = top) => {
      const { cause, trace } = await checkAnswer(sql, { solution: key, ordered: true, hiddenData: "SELECT 1" }, week);
      const step = cause && trace!.steps[cause.step]!;
      const named = (keys: string[]) => keys.map((item) => step!.rowsIn.find((row) => row.key === item)!.cells["menu_id"]);
      return cause && { step: step!.kind, missing: named(cause.missing), extra: named(cause.extra), rows: blamesRows(trace!, cause) };
    };

    it("arahnya terbalik: yang diminta terpotong, dan yang tersisa tidak diminta", async () => {
      expect(await blamed(`${portions} ORDER BY porsi LIMIT 3`)).toEqual({ step: "limit", missing: ["1", "2"], extra: ["3", "8"], rows: false });
    });

    it("jumlahnya kurang atau lebih", async () => {
      expect(await blamed(top.replace("3", "2"))).toEqual({ step: "limit", missing: ["4"], extra: [], rows: false });
      expect(await blamed(top.replace("3", "4"))).toMatchObject({ step: "limit", missing: [], extra: [expect.any(String)] });
    });

    it("lupa LIMIT tidak menyalahkan kelompoknya", async () => {
      expect(await blamed(`${portions} ORDER BY porsi DESC`)).toBeNull();
      expect(await blamed(`${portions} HAVING SUM(jumlah) > 0 ORDER BY porsi DESC`)).toBeNull();
    });

    it("HAVING yang membuang tiga teratas tetap disalahkan lebih dulu", async () => {
      expect(await blamed(`${portions} HAVING SUM(jumlah) > 5 ORDER BY porsi DESC LIMIT 3`)).toMatchObject({ step: "having", extra: [] });
    });

    it("LIMIT yang tidak diminta", async () => {
      expect(await blamed(`${portions} ORDER BY porsi DESC LIMIT 4`, `${portions} ORDER BY porsi DESC`)).toMatchObject({ step: "limit", extra: [] });
    });
  });
});
