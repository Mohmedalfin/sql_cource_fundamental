import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { kedaiSenjaMinggu } from "../../content/seeds/kedai-senja-minggu";
import { momentsOf, settled } from "../../stage/process";
import { canTray, groupColors, trayStageAt } from "../../stage/trays";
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
    [`${daily} ORDER BY penjualan DESC LIMIT 2`, true],
    ["SELECT kategori FROM menu GROUP BY kategori", true],
    [`${daily.replace("GROUP", "WHERE total >= 30000 GROUP")}`, true],
    [`${daily} HAVING COUNT(*) > 1`, true],
    [`${daily.replace("GROUP", "WHERE total > 999999 GROUP")}`, true],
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
    for (const row of rows) expect(row.color).toBe(trays[row.group!]!.color);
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

  it("kolom yang diurutkan baru ditandai saat ORDER BY", async () => {
    const sql = `${daily} ORDER BY penjualan DESC, COUNT(*), 1 LIMIT 2`;
    expect((await at(sql, 2)).sorted).toEqual([]);
    const marks = [{ column: 1, descending: true }, { column: 0, descending: false }];
    expect((await at(sql, 3)).sorted).toEqual(marks);
    expect((await at(sql, 4)).sorted).toEqual(marks);
  });

  it("LIMIT memotong di bawah baris terakhir yang diambil, dan yang terpotong tetap punya tempat", async () => {
    const sql = `${daily} ORDER BY penjualan DESC LIMIT 2`;
    const [before, after] = [await at(sql, 3), await at(sql, 4)];
    expect(before.limit).toEqual({ text: "LIMIT 2", at: null, cut: 2 });
    expect(after.limit).toEqual({ text: "LIMIT 2", at: 2, cut: 2 });
    expect(after.results.map((row) => [row.slot, row.cells[1], row.cut])).toEqual([[0, "140000", false], [1, "100000", false], [2, "90000", true], [3, "83000", true]]);
    expect([before.filled, after.filled]).toEqual([4, 4]);
    expect((await at(daily, 2)).limit).toBeNull();
  });

  it("OFFSET: yang dilewati juga di bawah garisnya", async () => {
    const { results, limit } = await at(`${daily} ORDER BY tanggal LIMIT 2 OFFSET 1`, 4);
    expect(results.map((row) => [row.slot, row.cells[0], row.cut])).toEqual([[0, "2027-01-05", false], [1, "2027-01-06", false], [2, "2027-01-04", true], [3, "2027-01-07", true]]);
    expect(limit).toEqual({ text: "LIMIT 2 OFFSET 1", at: 2, cut: 2 });
  });

  it("yang diminta tetapi terpotong ditandai, dan yang tersisa padahal tidak diminta juga", async () => {
    const trace = await engine.trace(`${daily} ORDER BY penjualan LIMIT 1`);
    const [cheapest, , , richest] = trace.steps[3]!.rowsOut.map((row) => row.key);
    const cause = { step: 4, missing: [richest!], extra: [cheapest!] };
    expect(trayStageAt(trace, settled(trace, 3), { cause }).results.some((row) => row.problem)).toBe(false);
    expect(trayStageAt(trace, settled(trace, 4), { cause }).results.map((row) => row.problem)).toEqual([true, false, false, true]);
  });

  it("nampan yang salah ditandai, dan baris hilang mendapat tempat kosong", async () => {
    const trace = await engine.trace("SELECT kota, COUNT(kota) AS banyak FROM pelanggan GROUP BY kota");
    const cause = { step: 1, missing: [], extra: ["group:4"] };
    expect(trayStageAt(trace, settled(trace, 1), { cause }).trays.map((tray) => tray.problem)).toEqual([null, null, null, "extra"]);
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

describe("WHERE dan HAVING di panggung nampan", () => {
  const cash = "SELECT pelanggan_id, SUM(total) AS belanja FROM pesanan WHERE bayar = 'tunai' GROUP BY pelanggan_id HAVING SUM(total) >= 40000";
  const filtered = "SELECT tanggal, COUNT(*) AS banyak FROM pesanan WHERE total >= 50000 GROUP BY tanggal";

  it("semua yang diuji mendapat satu saat: baris di WHERE, nampan di HAVING", async () => {
    const trace = await engine.trace(cash);
    const moments = momentsOf(trace);
    expect(moments.reduce((sum, moment) => sum + moment.hold, 0)).toBeLessThan(8500);
    const count = (step: number) => moments.filter((moment) => moment.step === step).length;
    expect([0, 1, 2, 3, 4].map(count)).toEqual([1, 11, 2, 5, 1]);
    const gates = moments.map((moment) => trayStageAt(trace, moment).gate);
    expect(gates.filter((gate) => gate?.of === "row")).toHaveLength(10);
    expect(gates.filter((gate) => gate?.of === "tray").map((gate) => [gate!.name, gate!.verdict])).toEqual([
      ["pelanggan 1", "true"], ["pelanggan 2", "true"], ["pelanggan 3", "true"], ["pelanggan 4", "false"],
    ]);
  });

  it("baris yang terbuang di WHERE masuk kolam dengan alasannya, dan tidak pernah naik nampan", async () => {
    const trace = await engine.trace(cash);
    const [during, gathered] = [trayStageAt(trace, { step: 1, tested: 2 }), trayStageAt(trace, { step: 2, tested: 0 })];
    expect(during.rows.slice(0, 3).map((row) => row.state)).toEqual(["passed", "dropped", "testing"]);
    expect([during.pool!.rows, during.askable]).toEqual([1, "rows"]);
    const pooled = gathered.rows.filter((row) => row.state === "dropped");
    expect(pooled.map((row) => [row.group, row.floats.name, row.floats.value])).toEqual([
      [null, "10", "qris"], [null, "12", "qris"], [null, "13", "qris"], [null, "16", "qris"], [null, "17", null],
    ]);
    for (const row of pooled) expect(gathered.pool!.wide.places[row.key]).toBeDefined();
  });

  it("nampan yang tidak lolos menyusul ke kolam yang sama, dan tempat yang lain tidak bergeser", async () => {
    const trace = await engine.trace(cash);
    const [before, after] = [trayStageAt(trace, settled(trace, 1)), trayStageAt(trace, settled(trace, 3))];
    expect(after.trays.map((tray) => tray.state)).toEqual(["passed", "passed", "passed", "dropped"]);
    expect([after.pool!.rows, after.pool!.trays, after.phase]).toEqual([5, 1, "counted"]);
    expect(after.pool!.wide).toEqual(before.pool!.wide);
    const ended = trayStageAt(trace, settled(trace, 4));
    expect(ended.results.map((row) => row.cells)).toEqual([["1", "40000"], ["2", "90000"], ["3", "45000"]]);
  });

  it("tanpa WHERE, kolamnya baru ada saat HAVING", async () => {
    const trace = await engine.trace(`${daily} HAVING SUM(total) >= 100000`);
    expect(trace.steps.map((_, step) => trayStageAt(trace, settled(trace, step)).pool!.open)).toEqual([false, false, true, true]);
  });

  it("kelompok yang semua barisnya terbuang tidak punya nampan", async () => {
    const { vanished, trays } = await at(filtered, 2);
    expect(vanished).toEqual(["2027-01-06"]);
    expect(trays).toHaveLength(3);
  });

  it("semua baris terbuang: tidak ada nampan dan hasilnya kosong", async () => {
    const trace = await engine.trace(filtered.replace("50000", "999999"));
    expect(momentsOf(trace).filter((moment) => moment.step === 2)).toHaveLength(1);
    for (const moment of momentsOf(trace)) expect(trayStageAt(trace, moment).trays).toEqual([]);
    expect(trayStageAt(trace, settled(trace, 3)).results).toEqual([]);
  });

  it("yang salah dibuang ditandai setelah langkahnya selesai", async () => {
    const trace = await engine.trace(filtered);
    const key = trace.steps[1]!.dropped[0]!.key;
    const cause = { step: 1, missing: [key], extra: [] };
    const problemAt = (step: number, tested?: number) => trayStageAt(trace, tested === undefined ? settled(trace, step) : { step, tested }, { cause }).rows.find((row) => row.key === key)!.problem;
    expect([problemAt(0), problemAt(1, 1), problemAt(1), problemAt(2)]).toEqual([null, null, "missing", "missing"]);
    expect(trayStageAt(trace, settled(trace, 1), { cause }).gate).toMatchObject({ key, asking: false });
  });
});

it("warna kelompok tidak bergantung pada urutan barisnya", () => {
  const [first, second] = [groupColors(["kopi", null, "makanan"]), groupColors([null, "makanan", "kopi", "kopi"])];
  for (const value of ["kopi", "makanan", null]) expect(first(value)).toBe(second(value));
});
