import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestEngine, type TestEngine } from "./setup";
import type { Trace } from "../../engine/trace/types";

let engine: TestEngine;
beforeAll(async () => { engine = await createTestEngine(); });
afterAll(async () => { await engine.close(); });

const cells = (trace: Trace, index: number) =>
  trace.steps.at(index)!.rowsOut.map((row) => Object.values(row.cells));

describe("ORDER BY", () => {
  it("memperlihatkan baris sebelum dan sesudah diurutkan", async () => {
    const sql = "SELECT nama FROM menu ORDER BY harga DESC";
    const trace = await engine.trace(sql);

    expect(trace.coverage).toBe("full");
    expect(trace.steps.map((step) => step.kind)).toEqual(["scan", "project", "sort"]);
    expect(sql.slice(...trace.steps[2]!.sqlRange)).toBe("ORDER BY harga DESC");
    expect(cells(trace, 1)[0]).toEqual(["Kopi Susu"]);
    expect(cells(trace, 2)).toEqual([
      ["Matcha"], ["Croissant"], ["Kopi Susu Gula Aren"], ["Kopi Susu"], ["Americano"], ["Teh Melati"],
    ]);
    expect(cells(trace, 2)).toEqual(trace.result.rows);
  });

  it.each([
    "SELECT nama, kategori FROM menu ORDER BY kategori",
    "SELECT nama, harga FROM menu ORDER BY 2 DESC",
    "SELECT nama, harga * -1 AS harga FROM menu ORDER BY harga",
    "SELECT nama, kota FROM pelanggan ORDER BY kota NULLS FIRST",
    "SELECT kategori, count(*) AS jumlah FROM menu GROUP BY kategori ORDER BY jumlah DESC, kategori",
    "SELECT kategori FROM menu GROUP BY kategori ORDER BY sum(harga) DESC",
    "SELECT upper(nama) FROM menu ORDER BY upper",
  ])("menyamai hasil asli: %s", async (sql) => {
    const trace = await engine.trace(sql);

    expect(trace.unsupported).toBeUndefined();
    expect(cells(trace, -1)).toEqual(trace.result.rows);
  });
});

describe("kolom yang diurutkan", () => {
  const daily = "SELECT kategori, count(*) AS banyak FROM menu GROUP BY kategori";

  it.each([
    [`${daily} ORDER BY banyak DESC, kategori`, [[1, true], [0, false]]],
    [`${daily} ORDER BY count(*) DESC`, [[1, true]]],
    [`${daily} ORDER BY 2, 1 DESC`, [[1, false], [0, true]]],
    [`${daily} ORDER BY menu.kategori`, [[0, false]]],
    [`${daily} ORDER BY sum(harga) DESC`, [[null, true]]],
    ["SELECT m.nama, m.harga AS uang FROM menu m ORDER BY harga", [[1, false]]],
    ["SELECT nama FROM menu ORDER BY harga DESC", [[null, true]]],
  ])("%s", async (sql, expected) => {
    const { steps } = await engine.trace(sql);
    expect(steps.at(-1)!.order!.map(({ column, descending }) => [column, descending])).toEqual(expected);
  });
});

describe("LIMIT", () => {
  it("memotong setelah urut dan menandai baris yang terbuang", async () => {
    const sql = "SELECT nama FROM menu ORDER BY harga LIMIT 2 OFFSET 1";
    const trace = await engine.trace(sql);

    expect(trace.coverage).toBe("full");
    expect(trace.steps.map((step) => step.kind)).toEqual(["scan", "project", "sort", "limit"]);
    const limit = trace.steps[3]!;
    expect(sql.slice(...limit.sqlRange)).toBe("LIMIT 2 OFFSET 1");
    expect(sql.slice(...trace.steps[2]!.sqlRange)).toBe("ORDER BY harga");
    expect(cells(trace, 3)).toEqual([["Americano"], ["Kopi Susu"]]);
    expect(limit.dropped.map((d) => d.reason)).toEqual(["cut", "cut", "cut", "cut"]);
    expect(limit.stats).toEqual({ rowsIn: 6, rowsOut: 2 });
  });

  it.each([
    "SELECT nama, kota FROM pelanggan ORDER BY kota LIMIT 2",
    "SELECT kota FROM pelanggan ORDER BY kota OFFSET 2 LIMIT 1",
    "SELECT nama FROM menu LIMIT 3",
    "SELECT nama FROM menu LIMIT 0",
    "SELECT nama FROM menu LIMIT ALL OFFSET 4",
    "SELECT nama FROM menu ORDER BY harga FETCH FIRST 2 ROWS ONLY",
  ])("menyamai hasil asli: %s", async (sql) => {
    const trace = await engine.trace(sql);

    expect(trace.unsupported).toBeUndefined();
    expect(cells(trace, -1)).toEqual(trace.result.rows);
  });
});
