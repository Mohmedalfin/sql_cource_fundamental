import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestEngine, type TestEngine } from "./setup";

let engine: TestEngine;
beforeAll(async () => { engine = await createTestEngine(); });
afterAll(async () => { await engine.close(); });

const fanout = `SELECT p.kota, SUM(o.total) AS penjualan, SUM(i.jumlah) AS gelas
FROM pesanan o
JOIN pelanggan p ON p.id = o.pelanggan_id
JOIN item_pesanan i ON i.pesanan_id = o.id
GROUP BY p.kota`;

describe("GROUP BY", () => {
  it("mengumpulkan baris ke wadah lalu meringkas tiap wadah menjadi satu baris", async () => {
    const trace = await engine.trace(fanout);

    expect(trace.coverage).toBe("full");
    const group = trace.steps.at(-2)!;
    expect(group.kind).toBe("group");
    expect(fanout.slice(...group.sqlRange)).toBe("GROUP BY p.kota");
    expect(group.stats).toEqual({ rowsIn: 6, rowsOut: 2, groups: 2 });
    expect(group.groups!.map((g) => [g.label, g.members.length])).toEqual([["Bantul", 2], ["Sleman", 4]]);
    expect(group.rowsOut.find((row) => row.cells["p.kota"] === "Sleman")!.cells).toEqual({
      "p.kota": "Sleman",
      "sum(o.total)": "265000",
      "sum(i.jumlah)": "5",
    });
    expect(trace.steps.at(-1)!.rowsOut.map((row) => Object.values(row.cells))).toEqual(trace.result.rows);
    expect([...trace.result.rows].sort()).toEqual([["Bantul", "60000", "2"], ["Sleman", "265000", "5"]]);
  });

  it("memperlakukan agregat tanpa GROUP BY sebagai satu kelompok", async () => {
    const sql = "SELECT count(*), sum(total) FROM pesanan";
    const trace = await engine.trace(sql);

    expect(trace.coverage).toBe("full");
    expect(trace.steps.map((step) => step.kind)).toEqual(["scan", "group", "project"]);
    expect(trace.steps[1]!.groups).toEqual([
      { key: "group:1", label: "Semua baris", members: ["pesanan:(0,1)", "pesanan:(0,2)", "pesanan:(0,3)"] },
    ]);
    expect(sql.slice(...trace.steps[1]!.sqlRange)).toBe("SELECT count(*), sum(total)");
    expect(trace.result.rows).toEqual([["3", "145000"]]);
  });

  it("tetap menghasilkan satu baris untuk agregat tanpa baris masuk", async () => {
    const trace = await engine.trace("SELECT count(*) FROM menu WHERE harga > 999999");

    expect(trace.coverage).toBe("full");
    expect(trace.steps.at(-1)!.rowsOut.map((row) => row.cells)).toEqual([{ count: "0" }]);
  });

  it("tidak membuat kelompok kalau GROUP BY tidak menerima baris", async () => {
    const trace = await engine.trace("SELECT kota, count(*) FROM pelanggan WHERE id > 99 GROUP BY kota");

    expect(trace.coverage).toBe("full");
    expect(trace.steps.at(-1)!.rowsOut).toEqual([]);
  });

  it("membuat kelompok sendiri untuk NULL", async () => {
    const trace = await engine.trace("SELECT kota, count(*) FROM pelanggan GROUP BY kota");

    expect(trace.coverage).toBe("full");
    expect(trace.steps[1]!.groups!.map((g) => g.label)).toEqual(["Bantul", "Sleman", "Yogyakarta", "NULL"]);
  });

  it.each([
    "SELECT upper(kategori) AS jenis, count(*) FROM menu GROUP BY 1",
    "SELECT upper(kategori) AS jenis, count(*) FROM menu GROUP BY jenis",
    "SELECT p.nama, count(o.id) FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id GROUP BY p.id",
    "SELECT kategori, nama, max(harga) - min(harga) FROM menu GROUP BY kategori, nama",
    "SELECT count(DISTINCT kota) FILTER (WHERE id > 1) FROM pelanggan",
  ])("menyamai hasil asli: %s", async (sql) => {
    const trace = await engine.trace(sql);

    expect(trace.unsupported).toBeUndefined();
    expect(trace.coverage).toBe("full");
  });
});
