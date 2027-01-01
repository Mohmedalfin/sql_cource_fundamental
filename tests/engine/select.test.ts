import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestEngine, type TestEngine } from "./setup";

let engine: TestEngine;
beforeAll(async () => { engine = await createTestEngine(); });
afterAll(async () => { await engine.close(); });

describe("SELECT dari satu tabel", () => {
  it("memecah query menjadi langkah scan lalu project", async () => {
    const trace = await engine.trace("SELECT nama, harga FROM menu");

    expect(trace.coverage).toBe("full");
    expect(trace.steps.map((step) => step.kind)).toEqual(["scan", "project"]);

    const [scan, project] = trace.steps;
    expect(scan?.rowsOut).toHaveLength(6);
    expect(scan?.rowsOut[0]).toEqual({
      key: "menu:(0,1)",
      sources: [{ table: "menu", rid: "(0,1)" }],
      cells: { "menu.id": "1", "menu.nama": "Kopi Susu", "menu.kategori": "kopi", "menu.harga": "20000" },
    });
    expect(project?.rowsOut[0]).toEqual({
      key: "menu:(0,1)",
      sources: [{ table: "menu", rid: "(0,1)" }],
      cells: { nama: "Kopi Susu", harga: "20000" },
    });
    expect(trace.result.columns).toEqual(["nama", "harga"]);
    expect(trace.result.rows[3]).toEqual(["Americano", "15000"]);
  });

  it("menandai potongan query untuk tiap langkah, juga dengan huruf non-ASCII", async () => {
    const sql = "SELECT 'é☕' AS ikon, nama\nFROM menu -- daftar\n;";
    const trace = await engine.trace(sql);

    expect(trace.steps.map((step) => sql.slice(...step.sqlRange))).toEqual([
      "FROM menu",
      "SELECT 'é☕' AS ikon, nama",
    ]);
  });

  it("menjaga urutan kolom di cells walau aliasnya berupa angka", async () => {
    const trace = await engine.trace('SELECT nama "1", harga "0" FROM menu');

    expect(trace.coverage).toBe("full");
    expect(Object.values(trace.steps.at(-1)!.rowsOut[0]!.cells)).toEqual(["Kopi Susu", "20000"]);
  });

  it("tidak menimpa kolom yang bernama sama", async () => {
    const trace = await engine.trace("SELECT m.nama, m.nama, m.id AS nama FROM menu m");

    expect(trace.coverage).toBe("full");
    expect(Object.values(trace.steps.at(-1)!.rowsOut[0]!.cells)).toEqual(["Kopi Susu", "Kopi Susu", "1"]);
    expect(trace.result.columns).toEqual(["nama", "nama", "nama"]);
  });
});
