import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestEngine, type TestEngine } from "./setup";

let engine: TestEngine;
beforeAll(async () => {
  engine = await createTestEngine();
  await engine.db.exec("CREATE TABLE setoran (hari text, uang integer); INSERT INTO setoran VALUES ('Senin', 10), ('Senin', NULL), ('Selasa', NULL), ('Rabu', 5)");
});
afterAll(async () => { await engine.close(); });

const daily = `SELECT tanggal, SUM(total) AS penjualan
FROM pesanan
GROUP BY tanggal
HAVING SUM(total) >= 100000
ORDER BY penjualan DESC`;

const havingOf = async (sql: string) => {
  const trace = await engine.trace(sql);
  expect(trace.unsupported).toBeUndefined();
  return trace.steps.find((step) => step.kind === "having")!;
};

describe("HAVING", () => {
  it("membuang kelompok setelah dihitung, sebelum SELECT", async () => {
    const trace = await engine.trace(daily);

    expect(trace.coverage).toBe("full");
    expect(trace.steps.map((step) => step.kind)).toEqual(["scan", "group", "having", "project", "sort"]);
    const [, group, having] = trace.steps;
    expect(group!.rowsOut).toHaveLength(2);
    expect(having!.rowsIn).toEqual(group!.rowsOut);
    expect(having!.rowsOut.map((row) => row.cells)).toEqual([{ "pesanan.tanggal": "2026-12-01", "sum(total)": "115000" }]);
    expect(having!.dropped).toEqual([{ key: "group:2", reason: "false" }]);
    expect(having!.stats).toEqual({ rowsIn: 2, rowsOut: 1 });
    expect(trace.result.rows).toEqual([["2026-12-01", "115000"]]);
  });

  it("menyorot klausanya sendiri", async () => {
    const trace = await engine.trace(daily);
    const written = (kind: string) => daily.slice(...trace.steps.find((step) => step.kind === kind)!.sqlRange);

    expect(written("group")).toBe("GROUP BY tanggal");
    expect(written("having")).toBe("HAVING SUM(total) >= 100000");
    expect(written("sort")).toBe("ORDER BY penjualan DESC");
  });

  it("hitungan yang hanya dipakai di HAVING tetap terlihat di kelompoknya", async () => {
    const having = await havingOf("SELECT kategori FROM menu GROUP BY kategori HAVING count(*) > 2");
    expect(having.rowsIn.map((row) => row.cells)).toContainEqual({ "menu.kategori": "kopi", "count(*)": "3" });
    expect(having.rowsOut).toHaveLength(1);
  });

  it("kelompok yang hitungannya NULL terbuang karena tidak diketahui", async () => {
    const having = await havingOf("SELECT hari, sum(uang) FROM setoran GROUP BY hari HAVING sum(uang) > 6");
    const day = (key: string) => having.rowsIn.find((row) => row.key === key)!.cells["setoran.hari"];
    expect(having.dropped.map(({ key, reason }) => [day(key), reason])).toEqual([["Rabu", "false"], ["Selasa", "unknown"]]);
  });

  it("tetap menghasilkan Trace kalau tidak ada kelompok yang lolos", async () => {
    const trace = await engine.trace("SELECT kategori FROM menu GROUP BY kategori HAVING count(*) > 99");
    expect(trace.coverage).toBe("full");
    expect(trace.steps.at(-1)!.rowsOut).toEqual([]);
  });
});

describe("HAVING: ujian tiap kelompok", () => {
  const testsOf = async (having: string, groupBy = "kategori") =>
    (await havingOf(`SELECT count(*) FROM menu GROUP BY ${groupBy} HAVING ${having}`)).tests;

  it("mengganti hitungan dengan hasilnya, jawabannya dari PostgreSQL", async () => {
    const { tests } = await havingOf(daily);
    expect(tests).toEqual({
      "group:1": [{ text: "115000 >= 100000", verdict: "true", reason: { kind: "compare", column: "sum(total)", operator: ">=", left: "115000", right: "100000" } }],
      "group:2": [{ text: "30000 >= 100000", verdict: "false", reason: { kind: "compare", column: "sum(total)", operator: ">=", left: "30000", right: "100000" } }],
    });
  });

  it("nama hitungan utuh walau kolomnya memakai alias tabel", async () => {
    const { tests } = await havingOf("SELECT o.tanggal FROM pesanan o GROUP BY o.tanggal HAVING max(o.total) != 1 AND o.tanggal != '2026-12-02'");
    expect(tests!["group:1"]).toMatchObject([
      { text: "75000 != 1", reason: { column: "max(o.total)" } },
      { text: "'2026-12-01' != '2026-12-02'", reason: { column: "tanggal" } },
    ]);
  });

  it("syarat AND dan OR diuraikan, juga BETWEEN dan IS NULL", async () => {
    const tests = await testsOf("count(*) BETWEEN 2 AND 5 AND (sum(harga) IS NULL OR kategori = 'kopi')");
    expect(tests!["group:1"]).toMatchObject([
      { text: "3 BETWEEN 2 AND 5", verdict: "true", reason: { kind: "between", left: "3", low: "2", high: "5" } },
      { verdict: "true", reason: { kind: "or", parts: [{ text: "58000 IS NULL", verdict: "false" }, { text: "'kopi' = 'kopi'", verdict: "true" }] } },
    ]);
  });

  it("hitungan yang diolah lagi tetap terbaca, tanpa jenis syarat", async () => {
    expect((await testsOf("sum(harga) / count(*) > 20000"))!["group:1"]).toEqual([{ text: "(58000 / 3) > 20000", verdict: "false" }]);
  });

  it("syarat yang tidak bisa diuraikan tidak menggagalkan Trace", async () => {
    expect(await testsOf("length(nama) > 6", "id")).toBeUndefined();
  });
});
