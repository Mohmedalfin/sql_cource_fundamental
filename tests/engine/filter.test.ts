import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestEngine, type TestEngine } from "./setup";

let engine: TestEngine;
beforeAll(async () => { engine = await createTestEngine(); });
afterAll(async () => { await engine.close(); });

describe("WHERE", () => {
  it("memisahkan baris yang lolos, salah, dan tidak diketahui (NULL)", async () => {
    const sql = "SELECT nama FROM pelanggan WHERE kota = 'Sleman' ";
    const trace = await engine.trace(sql);

    expect(trace.coverage).toBe("full");
    expect(trace.steps.map((step) => step.kind)).toEqual(["scan", "filter", "project"]);

    const filter = trace.steps[1]!;
    expect(sql.slice(...filter.sqlRange)).toBe("WHERE kota = 'Sleman'");
    expect(filter.rowsOut.map((row) => row.cells["pelanggan.nama"])).toEqual(["Ayu", "Bima"]);
    expect(filter.dropped).toEqual([
      { key: "pelanggan:(0,3)", reason: "false" },
      { key: "pelanggan:(0,4)", reason: "unknown" },
      { key: "pelanggan:(0,5)", reason: "false" },
    ]);
    expect(filter.stats).toEqual({ rowsIn: 5, rowsOut: 2 });
    expect(trace.result.rows).toEqual([["Ayu"], ["Bima"]]);
  });

  it("tetap menghasilkan Trace kalau tidak ada baris yang lolos", async () => {
    const trace = await engine.trace("SELECT * FROM menu WHERE harga > 999999");

    expect(trace.coverage).toBe("full");
    expect(trace.steps[1]!.rowsOut).toEqual([]);
    expect(trace.steps[2]!.rowsOut).toEqual([]);
    expect(trace.result.rows).toEqual([]);
  });
});

describe("WHERE: ujian tiap baris", () => {
  const testsOf = async (where: string, table = "menu") => {
    const trace = await engine.trace(`SELECT * FROM ${table} WHERE ${where}`);
    expect(trace.coverage).toBe("full");
    return Object.values(trace.steps[1]!.tests ?? {});
  };

  it("mengganti nama kolom dengan isi barisnya, hasilnya dari PostgreSQL", async () => {
    const [first, , , fourth] = await testsOf("harga > 15000");
    expect(first).toEqual([
      { text: "20000 > 15000", verdict: "true", compare: { column: "harga", operator: ">", left: "20000", right: "15000" } },
    ]);
    expect(fourth).toEqual([
      { text: "15000 > 15000", verdict: "false", compare: { column: "harga", operator: ">", left: "15000", right: "15000" } },
    ]);
  });

  it("syarat yang digabung AND diuji sendiri-sendiri", async () => {
    const all = await testsOf("m.kategori = 'kopi' AND harga >= 20000", "menu m");
    expect(all.map((tests) => tests.map((test) => [test.text, test.verdict]))[3]).toEqual([
      ["'kopi' = 'kopi'", "true"], ["15000 >= 20000", "false"],
    ]);
  });

  it("syarat OR tetap satu kalimat", async () => {
    const [first] = await testsOf("harga < 13000 OR kategori = 'kopi'");
    expect(first!.map((test) => [test.text, test.verdict])).toEqual([["20000 < 13000 OR 'kopi' = 'kopi'", "true"]]);
  });

  it("kolom di dalam subquery tidak ikut diganti", async () => {
    const trace = await engine.trace("SELECT nama FROM menu WHERE harga > (SELECT avg(harga) FROM menu)");
    const [first] = Object.values(trace.steps[1]?.tests ?? {});
    expect(first?.[0]?.text ?? "").not.toContain("avg(20000)");
  });

  it("nilai kosong tidak salah dan tidak benar", async () => {
    const all = await testsOf("kota = 'Sleman'", "pelanggan");
    expect(all[3]).toMatchObject([{ text: "NULL = 'Sleman'", verdict: "unknown" }]);
  });

  it("syarat kedua yang gagal dihitung sendiri tidak merusak Trace", async () => {
    // Syarat pertama melindungi yang kedua dari pembagian dengan nol.
    const trace = await engine.trace("SELECT nama FROM menu WHERE id <> 1 AND harga / (id - 1) > 12000");
    expect(trace.steps.at(-1)?.kind ?? trace.coverage).toMatch(/project|result_only/);
  });
});
