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
