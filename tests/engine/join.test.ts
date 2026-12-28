import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestEngine, type TestEngine } from "./setup";

let engine: TestEngine;
beforeAll(async () => { engine = await createTestEngine(); });
afterAll(async () => { await engine.close(); });

describe("JOIN", () => {
  it("memperlihatkan pesanan #1 menjadi tiga baris", async () => {
    const sql =
      "SELECT o.id, o.total FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id WHERE i.jumlah > 0";
    const trace = await engine.trace(sql);

    expect(trace.coverage).toBe("full");
    expect(trace.steps.map((step) => step.kind)).toEqual(["scan", "scan", "join", "filter", "project"]);
    expect(trace.steps.slice(0, 3).map((step) => sql.slice(...step.sqlRange))).toEqual([
      "FROM pesanan o",
      "item_pesanan i",
      "JOIN item_pesanan i ON i.pesanan_id = o.id",
    ]);

    const join = trace.steps[2]!;
    expect(join.stats).toEqual({ rowsIn: 9, rowsOut: 6 });
    const fromOrderOne = join.rowsOut.filter((row) => row.cells["o.id"] === "1");
    expect(fromOrderOne.map((row) => row.key)).toEqual([
      "o:(0,1)|i:(0,1)",
      "o:(0,1)|i:(0,2)",
      "o:(0,1)|i:(0,3)",
    ]);
    expect(fromOrderOne[0]!.sources).toEqual([
      { table: "pesanan", rid: "(0,1)" },
      { table: "item_pesanan", rid: "(0,1)" },
    ]);
    expect(fromOrderOne[0]!.cells["o.total"]).toBe("75000");
  });

  it("membuang baris tanpa pasangan pada INNER JOIN", async () => {
    const trace = await engine.trace(
      "SELECT p.nama FROM pelanggan p INNER JOIN pesanan o ON o.pelanggan_id = p.id",
    );

    expect(trace.coverage).toBe("full");
    expect(trace.steps[2]!.dropped).toEqual([
      { key: "p:(0,4)", reason: "no_match" },
      { key: "p:(0,5)", reason: "no_match" },
    ]);
  });

  it("mempertahankan baris kiri pada LEFT JOIN dengan sel NULL", async () => {
    const sql =
      "SELECT p.nama, o.total FROM pelanggan p LEFT OUTER JOIN pesanan o ON o.pelanggan_id = p.id";
    const trace = await engine.trace(sql);

    expect(trace.coverage).toBe("full");
    const join = trace.steps[2]!;
    expect(sql.slice(...join.sqlRange)).toBe("LEFT OUTER JOIN pesanan o ON o.pelanggan_id = p.id");
    expect(join.dropped).toEqual([]);
    expect(join.rowsOut).toHaveLength(5);
    const dimas = join.rowsOut.find((row) => row.cells["p.nama"] === "Dimas")!;
    expect(dimas.key).toBe("p:(0,4)");
    expect(dimas.cells["o.total"]).toBeNull();
    expect(dimas.sources).toEqual([{ table: "pelanggan", rid: "(0,4)" }]);
  });

  it("menggabungkan empat tabel, satu langkah per JOIN", async () => {
    const trace = await engine.trace(`
      SELECT p.kota, m.nama, i.jumlah
      FROM pesanan o
      JOIN pelanggan p ON p.id = o.pelanggan_id
      JOIN item_pesanan i ON i.pesanan_id = o.id
      JOIN menu m ON m.id = i.menu_id`);

    expect(trace.coverage).toBe("full");
    expect(trace.steps.map((step) => step.kind)).toEqual([
      "scan", "scan", "join", "scan", "join", "scan", "join", "project",
    ]);
    expect(trace.steps.filter((step) => step.kind === "join").map((step) => step.rowsOut.length)).toEqual([3, 6, 6]);
  });

  it("menyorot seluruh FROM, bukan tabel yang salah, kalau JOIN diberi kurung", async () => {
    const sql =
      "SELECT m.nama FROM (menu m JOIN item_pesanan i ON i.menu_id = m.id) JOIN pesanan o ON o.id = i.pesanan_id";
    const trace = await engine.trace(sql);

    expect(trace.coverage).toBe("full");
    const from = sql.slice(sql.indexOf("FROM"));
    expect(trace.steps.slice(0, -1).map((step) => sql.slice(...step.sqlRange))).toEqual(Array(5).fill(from));
  });

  it("membedakan dua salinan tabel pada self join", async () => {
    const trace = await engine.trace(
      "SELECT a.nama, b.nama FROM pelanggan a JOIN pelanggan b ON a.kota = b.kota AND a.id < b.id",
    );

    expect(trace.coverage).toBe("full");
    expect(trace.steps[2]!.rowsOut.map((row) => row.key)).toEqual(["a:(0,1)|b:(0,2)"]);
    expect(Object.values(trace.steps.at(-1)!.rowsOut[0]!.cells)).toEqual(["Ayu", "Bima"]);
  });
});
