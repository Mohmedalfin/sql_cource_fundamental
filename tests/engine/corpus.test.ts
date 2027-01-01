import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestEngine, type TestEngine } from "./setup";
import { corpus } from "./corpus";

let engine: TestEngine;
beforeAll(async () => { engine = await createTestEngine(); });
afterAll(async () => { await engine.close(); });

describe("langkah terakhir sama dengan hasil query asli", () => {
  it("korpus berisi paling sedikit 50 query berbeda", () => {
    expect(new Set(corpus).size).toBeGreaterThanOrEqual(50);
  });

  it.each(corpus)("%s", async (sql) => {
    // Dijalankan langsung, terpisah dari mesin.
    const expected = await engine.db.query(sql);
    const trace = await engine.trace(sql);

    expect(trace.unsupported).toBeUndefined();
    expect(trace.coverage).toBe("full");

    const final = trace.steps.at(-1)!.rowsOut.map((row) => Object.values(row.cells));
    expect(final).toEqual(expected.rows);

    for (const step of trace.steps) {
      expect(step.sqlRange[1]).toBeGreaterThan(step.sqlRange[0]);
      expect(sql.slice(...step.sqlRange)).not.toBe("");
      const keys = step.rowsOut.map((row) => row.key);
      expect(new Set(keys).size).toBe(keys.length);
      expect(step.stats.rowsIn).toBe(step.rowsIn.length);
      expect(step.stats.rowsOut).toBe(step.rowsOut.length);
    }

    // Tidak ada baris yang hilang atau muncul begitu saja di antara langkah.
    for (const step of trace.steps) {
      if (["filter", "having", "limit"].includes(step.kind)) {
        expect(step.rowsOut.length + step.dropped.length).toBe(step.rowsIn.length);
      }
      if (step.kind === "project" || step.kind === "sort") {
        expect(step.rowsOut.map((row) => row.key).sort()).toEqual(step.rowsIn.map((row) => row.key).sort());
      }
      if (step.kind === "group") {
        const members = step.groups!.flatMap((group) => group.members);
        expect(members.sort()).toEqual(step.rowsIn.map((row) => row.key).sort());
      }
    }
  });
});
