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
      { text: "20000 > 15000", verdict: "true", reason: { kind: "compare", column: "harga", operator: ">", left: "20000", right: "15000" } },
    ]);
    expect(fourth).toEqual([
      { text: "15000 > 15000", verdict: "false", reason: { kind: "compare", column: "harga", operator: ">", left: "15000", right: "15000" } },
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

  it.each([
    ["harga BETWEEN 15000 AND 20000", { kind: "between", column: "harga", left: "20000", low: "15000", high: "20000", negated: false }],
    ["harga NOT BETWEEN 1 AND 2", { kind: "between", column: "harga", left: "20000", low: "1", high: "2", negated: true }],
    ["kategori IN ('kopi', NULL)", { kind: "in", column: "kategori", left: "'kopi'", items: ["'kopi'", "NULL"], negated: false }],
    ["kategori NOT IN ('kopi')", { kind: "in", column: "kategori", left: "'kopi'", items: ["'kopi'"], negated: true }],
    ["nama LIKE '%Susu'", { kind: "like", column: "nama", left: "'Kopi Susu'", pattern: "'%Susu'", negated: false, anyCase: false }],
    ["nama NOT ILIKE 'teh%'", { kind: "like", column: "nama", left: "'Kopi Susu'", pattern: "'teh%'", negated: true, anyCase: true }],
    ["harga IS NULL", { kind: "null", column: "harga", left: "20000", negated: false }],
    ["harga IS NOT NULL", { kind: "null", column: "harga", left: "20000", negated: true }],
  ])("%s: jenis syarat dan nilainya", async (where, reason) => {
    expect((await testsOf(where))[0]![0]!.reason).toEqual(reason);
  });

  it("bagian OR dan NOT diuji sendiri-sendiri", async () => {
    const [ayu, , , dimas] = await testsOf("NOT (kota = 'Sleman' OR kota IS NULL)", "pelanggan");
    const brief = (row: typeof ayu) => {
      const not = row![0]!.reason;
      if (not?.kind !== "not" || not.part.reason?.kind !== "or") throw new Error("bukan NOT (… OR …)");
      return [row![0]!.verdict, not.part.verdict, ...not.part.reason.parts.map((part) => [part.text, part.verdict])];
    };
    expect(brief(ayu)).toEqual(["false", "true", ["'Sleman' = 'Sleman'", "true"], ["'Sleman' IS NULL", "false"]]);
    expect(brief(dimas)).toEqual(["false", "true", ["NULL = 'Sleman'", "unknown"], ["NULL IS NULL", "true"]]);
  });

  it("tanda != tampil seperti yang ditulis user, juga setelah huruf beraksen", async () => {
    const texts = async (where: string) => (await testsOf(where))[0]!.map((test) => test.text);
    expect(await texts("nama != 'é' AND kategori != 'teh' AND harga <> 1")).toEqual(["'Kopi Susu' != 'é'", "'kopi' != 'teh'", "20000 <> 1"]);
    expect(await texts("NOT (kategori!='kopi' OR harga <> 1)")).toEqual(["NOT ('kopi' != 'kopi' OR 20000 <> 1)"]);
    expect((await testsOf("harga != 1"))[0]![0]!.reason).toMatchObject({ operator: "!=" });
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
