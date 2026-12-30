import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { kedaiSenjaMinggu } from "../../content/seeds/kedai-senja-minggu";
import { canStage, momentAt, momentsOf, settled, stageAt, writtenAt } from "../../stage/process";
import { countTitle, readCall, shownColumn } from "../../stage/summary";
import { canTray } from "../../stage/trays";
import { createTestEngine, type TestEngine } from "../engine/setup";

let engine: TestEngine;
beforeAll(async () => { engine = await createTestEngine(kedaiSenjaMinggu); });
afterAll(async () => { await engine.close(); });

const closing = "SELECT COUNT(*) AS banyak_pesanan, SUM(total) AS penjualan, MAX(total) AS terbesar FROM pesanan";
const at = async (sql: string, step: number, tested?: number) => {
  const trace = await engine.trace(sql);
  return stageAt(trace, tested === undefined ? settled(trace, step) : { step, tested });
};
/** Baris yang dipakai hitungan yang sedang ditulis: id dan nilainya. */
const used = ({ tray }: Awaited<ReturnType<typeof at>>) => tray!.seats.filter((seat) => seat.used).map((seat) => [seat.label, seat.shown]);

describe("satu nampan untuk semua baris", () => {
  it.each([
    [closing, true],
    ["SELECT COUNT(*) FROM pesanan WHERE bayar = 'tunai' ORDER BY 1", true],
    ["SELECT COUNT(*), SUM(total), AVG(total), MIN(total), MAX(total) FROM pesanan", true],
    ["SELECT COUNT(*), COUNT(bayar), SUM(total), AVG(total), MIN(total), MAX(total) FROM pesanan", false],
    ["SELECT COUNT(*) FROM pesanan LIMIT 1", false],
    ["SELECT COUNT(*) FROM pesanan p JOIN pelanggan l ON l.id = p.pelanggan_id", false],
    ["SELECT kategori, COUNT(*) FROM menu GROUP BY kategori", false],
  ])("%s: %s", async (sql, expected) => {
    const trace = await engine.trace(sql);
    expect(canStage(trace)).toBe(expected);
    expect(expected && canTray(trace)).toBe(false);
  });

  it("notanya ditulis satu hitungan demi satu, setelah barisnya naik", async () => {
    const trace = await engine.trace(closing);
    expect(momentsOf(trace).map(({ step, tested }) => [step, tested])).toEqual([[0, 0], [1, 0], [1, 1], [1, 2], [1, 3], [2, 0]]);
    const trays = momentsOf(trace).map((moment) => stageAt(trace, moment).tray!);
    expect(trays.map((tray) => tray.phase)).toEqual(["waiting", "seated", "seated", "seated", "seated", "served"]);
    expect(trays.map((tray) => tray.notes.map((note) => note.state).join(" "))).toEqual([
      "empty empty empty", "empty empty empty", "active empty empty", "done active empty", "done done active", "done done done",
    ]);
    expect(trays[0]!.notes.map((note) => [note.title, note.value])).toEqual([["COUNT(*)", "10"], ["SUM(total)", "413000"], ["MAX(total)", "90000"]]);
  });

  it("COUNT(*) menghitung barisnya, SUM memakai semua, MAX hanya satu", async () => {
    const [tally, sum, most] = [await at(closing, 1, 1), await at(closing, 1, 2), await at(closing, 1, 3)];
    expect([tally.tray!.labelled, tally.tray!.shown]).toEqual([null, null]);
    expect(tally.tray!.seats.map((seat) => seat.shown)).toEqual(["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"]);
    expect([sum.tray!.labelled, sum.tray!.shown, used(sum).length]).toEqual(["id", "total", 10]);
    expect(used(most)).toEqual([["18", "90000"]]);
  });

  it("NULL dan isi yang sama dilewati oleh yang melewatinya", async () => {
    const paid = await at("SELECT COUNT(bayar) FROM pesanan", 1);
    expect(paid.tray!.seats.filter((seat) => !seat.used).map((seat) => seat.label)).toEqual(["17"]);
    const distinct = await at("SELECT COUNT(DISTINCT bayar) FROM pesanan", 1);
    expect(used(distinct)).toEqual([["9", "tunai"], ["10", "qris"]]);
    const dates = await at("SELECT MIN(tanggal) FROM pesanan", 1);
    expect(used(dates).map(([id]) => id)).toEqual(["9", "10", "11"]);
  });

  it("hitungan yang bentuknya lain memakai semua baris dan kolom yang disebutnya", async () => {
    const { tray } = await at("SELECT COUNT(*) FILTER (WHERE bayar IS NOT NULL) FROM pesanan", 1);
    expect([tray!.shown, tray!.seats.every((seat) => seat.used)]).toEqual(["bayar", true]);
  });

  it("yang terbuang di WHERE tetap di kolam, sisanya naik ke nampan", async () => {
    const sql = "SELECT COUNT(*), SUM(total) FROM pesanan WHERE bayar = 'tunai'";
    const view = await at(sql, 2);
    expect(view.pool).toMatchObject({ count: 5, capacity: 5 });
    expect(view.rows.filter((row) => row.place === "tray").map((row) => row.name)).toEqual(["pesanan 9", "pesanan 11", "pesanan 14", "pesanan 15", "pesanan 18"]);
    expect(view.tray!.seats).toHaveLength(5);
    const ended = await at(sql, 3);
    expect(ended.rows.filter((row) => row.place === "table").map((row) => row.cells)).toEqual([["5", "190000"]]);
    expect([ended.columns, ended.filled, ended.pool!.count]).toEqual([["count", "sum"], 1, 5]);
  });

  it("nampan kosong tetap menghasilkan satu baris", async () => {
    const view = await at("SELECT COUNT(*), SUM(total) FROM pesanan WHERE bayar = 'Tunai'", 2);
    expect(view.tray!.seats).toEqual([]);
    expect(view.tray!.notes.map((note) => note.value)).toEqual(["0", null]);
    expect(view.tray!.seating.lines).toBeGreaterThan(0);
  });

  it("susunannya muat, dan tidak berubah di semua langkah", async () => {
    for (const table of ["pesanan", "item_pesanan", "pelanggan"]) {
      const trace = await engine.trace(`SELECT COUNT(*) FROM ${table}`);
      const seatings = momentsOf(trace).map((moment) => stageAt(trace, moment).tray!.seating);
      for (const seating of seatings) expect(seating).toEqual(seatings[0]);
      expect(seatings[0]!.across * seatings[0]!.lines).toBeGreaterThanOrEqual(trace.steps[0]!.rowsOut.length);
      expect(seatings[0]!.lines).toBeLessThanOrEqual(6);
    }
  });

  it("hitungan dan baris yang salah ditandai", async () => {
    const trace = await engine.trace(closing);
    const counted = { step: 1, missing: [], extra: ["group:1"], counts: [{ label: "max(total)", column: "terbesar" }] };
    expect(stageAt(trace, settled(trace, 1), { cause: counted }).tray!.notes.map((note) => note.problem)).toEqual([false, false, true]);
    const stray = { step: 1, missing: [], extra: [trace.steps[0]!.rowsOut[1]!.key] };
    const problems = stageAt(trace, settled(trace, 1), { cause: stray }).rows.map((row) => row.problem);
    expect(problems.slice(0, 3)).toEqual([null, "extra", null]);
  });

  it("menekan satu hitungan di query menampilkan hitungan itu", async () => {
    const trace = await engine.trace(closing);
    const pressed = (text: string) => momentAt(trace, closing.indexOf(text) + 1);
    expect(["FROM", "COUNT(*)", "SUM(total)", "MAX(total)", "SELECT"].map(pressed)).toEqual([
      { step: 0, tested: 0 }, { step: 1, tested: 1 }, { step: 1, tested: 2 }, { step: 1, tested: 3 }, { step: 2, tested: 0 },
    ]);
  });

  it("yang disorot di query hanya hitungan yang sedang ditulis", async () => {
    const trace = await engine.trace("SELECT COUNT( * ) AS banyak, round(avg(p.total)) FROM pesanan p");
    const lit = (step: number, tested: number) => trace.sql.slice(...writtenAt(trace, { step, tested }));
    expect(lit(1, 0)).toBe("COUNT( * ) AS banyak, round(avg(p.total))");
    expect(lit(1, 1)).toBe("COUNT( * )");
    expect(lit(1, 2)).toBe("avg(p.total)");
    expect(lit(2, 0)).toBe("SELECT COUNT( * ) AS banyak, round(avg(p.total))");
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

it("hitungan dibaca dari judulnya", () => {
  expect(readCall("SUM(DISTINCT total)")).toEqual({ name: "SUM", distinct: true, column: "total" });
  expect(readCall("COUNT(*)")).toEqual({ name: "COUNT", distinct: false, column: null });
  expect(readCall("SUM(harga * 2)")).toBeNull();
});
