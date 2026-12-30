import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { kedaiSenjaMinggu } from "../../content/seeds/kedai-senja-minggu";
import { momentsOf, settled } from "../../stage/process";
import { canTray, countTitle, groupColors, shownColumn, trayStageAt } from "../../stage/trays";
import { createTestEngine, type TestEngine } from "../engine/setup";

let engine: TestEngine;
beforeAll(async () => { engine = await createTestEngine(kedaiSenjaMinggu); });
afterAll(async () => { await engine.close(); });

const daily = "SELECT tanggal, SUM(total) AS penjualan FROM pesanan GROUP BY tanggal";
const at = async (sql: string, step: number, tested?: number) => {
  const trace = await engine.trace(sql);
  return trayStageAt(trace, tested === undefined ? settled(trace, step) : { step, tested });
};

describe("panggung nampan", () => {
  it.each([
    [daily, true],
    [`${daily} ORDER BY penjualan DESC`, true],
    ["SELECT kategori FROM menu GROUP BY kategori", true],
    ["SELECT COUNT(*) FROM menu", false],
    ["SELECT tanggal, COUNT(*), SUM(total), MIN(total), MAX(total) FROM pesanan GROUP BY tanggal", false],
    ["SELECT nama FROM menu", false],
    ["SELECT p.kota, COUNT(*) FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id GROUP BY p.kota", false],
  ])("%s: %s", async (sql, expected) => {
    expect(canTray(await engine.trace(sql))).toBe(expected);
  });

  it("GROUP BY punya dua saat: barisnya naik, lalu notanya terisi", async () => {
    const trace = await engine.trace(daily);
    expect(momentsOf(trace).map(({ step, tested }) => [step, tested])).toEqual([[0, 0], [1, 0], [1, 1], [2, 0]]);
    expect(momentsOf(trace).map((moment) => trayStageAt(trace, moment).phase)).toEqual(["rows", "gathered", "counted", "result"]);
  });

  it("tiap baris tahu nampan dan tempatnya, dan warnanya mengikuti kelompoknya", async () => {
    const { rows, trays, by, counts, columns, shown } = await at(daily, 1);
    expect([columns.length, by, counts, shown]).toEqual([5, ["tanggal"], ["SUM(total)"], "total"]);
    expect(trays.map(({ values, counts: [sum], size }) => [values[0], sum, size])).toEqual([
      ["2027-01-04", "140000", 3], ["2027-01-05", "100000", 2], ["2027-01-06", "83000", 4], ["2027-01-07", "90000", 1],
    ]);
    expect(rows.map(({ group, seat, shown: value }) => [group, seat, value])).toEqual([
      [0, 0, "40000"], [0, 1, "75000"], [0, 2, "25000"], [1, 0, "60000"], [1, 1, "40000"],
      [2, 0, "15000"], [2, 1, "20000"], [2, 2, "30000"], [2, 3, "18000"], [3, 0, "90000"],
    ]);
    for (const row of rows) expect(row.color).toBe(trays[row.group]!.color);
    expect(new Set(trays.map((tray) => tray.color)).size).toBe(4);
  });

  it("dua kolom: NULL punya nampan sendiri, dan tanggal yang sama berwarna sama", async () => {
    const { trays } = await at("SELECT tanggal, bayar, COUNT(*) FROM pesanan GROUP BY tanggal, bayar", 1);
    expect(trays.map(({ values }) => values[1])).toEqual(["qris", "tunai", "qris", "qris", "tunai", null, "tunai"]);
    expect(trays[3]!.color).toBe(trays[5]!.color);
  });

  it("hasil: satu nampan satu baris, dan ORDER BY hanya memindahkan tempatnya", async () => {
    const sql = `${daily} ORDER BY penjualan DESC`;
    const [before, after] = [await at(sql, 2), await at(sql, 3)];
    expect(after.resultColumns).toEqual(["tanggal", "penjualan"]);
    expect(after.results.map((row) => [row.slot, row.cells[1]])).toEqual([[0, "140000"], [1, "100000"], [2, "90000"], [3, "83000"]]);
    expect(new Set(before.results.map((row) => row.key))).toEqual(new Set(after.results.map((row) => row.key)));
  });

  it("nampan yang salah ditandai, dan baris hilang mendapat tempat kosong", async () => {
    const trace = await engine.trace("SELECT kota, COUNT(kota) AS banyak FROM pelanggan GROUP BY kota");
    const cause = { step: 1, missing: [], extra: ["group:4"] };
    expect(trayStageAt(trace, settled(trace, 1), { cause }).trays.map((tray) => tray.problem)).toEqual([false, false, false, true]);
    expect(trayStageAt(trace, { step: 1, tested: 0 }, { cause }).trays.some((tray) => tray.problem)).toBe(false);
    const ended = trayStageAt(trace, settled(trace, 2), { gaps: [1], extra: [2] });
    expect(ended.results.map((row) => [row.slot, row.problem])).toEqual([[0, false], [2, true], [3, false], [4, false]]);
    expect(ended.filled).toBe(5);
  });

  it("susunannya cukup untuk nampan yang paling penuh", async () => {
    for (const by of ["tanggal", "bayar", "tanggal, bayar", "id", "pelanggan_id"]) {
      const { wide, narrow, trays } = await at(`SELECT ${by}, SUM(total) FROM pesanan GROUP BY ${by}`, 1);
      for (const { across, lines } of [wide, narrow]) expect(across * lines, by).toBeGreaterThanOrEqual(Math.max(...trays.map((tray) => tray.size)));
    }
  });
});

it("nilai yang tampil di atas nampan adalah yang sedang dihitung", () => {
  const orders = ["id", "tanggal", "bayar", "total"];
  expect(shownColumn(orders, ["count(*)", "sum(p.total)"])).toBe("total");
  expect(shownColumn(orders, ["count(DISTINCT bayar)"])).toBe("bayar");
  expect(shownColumn(orders, ["count(*)"])).toBe("total");
  expect(shownColumn(["id", "nama", "harga"], ["count(*)"])).toBeNull();
  expect(shownColumn(["id", "jumlah"], ["count(*)"])).toBe("id");
});

it("judul hitungan ditulis seperti di pelajaran", () => {
  expect(["count(*)", "sum(p.total)", "count(DISTINCT bayar)"].map(countTitle)).toEqual(["COUNT(*)", "SUM(total)", "COUNT(DISTINCT bayar)"]);
});

it("warna kelompok tidak bergantung pada urutan barisnya", () => {
  const [first, second] = [groupColors(["kopi", null, "makanan"]), groupColors([null, "makanan", "kopi", "kopi"])];
  for (const value of ["kopi", "makanan", null]) expect(first(value)).toBe(second(value));
});
