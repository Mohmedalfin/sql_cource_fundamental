import { afterAll, beforeAll, expect, it } from "vitest";
import { totalDobelSql } from "@/content/demos/total-dobel-query";
import { createTestEngine, type TestEngine } from "@/tests/engine/setup";

let engine: TestEngine;
beforeAll(async () => { engine = await createTestEngine(); });
afterAll(async () => { await engine.close(); });

// Perbarui berkasnya dengan: npm test -- -u
it("Trace tersimpan untuk contoh total dobel sama dengan keluaran mesin", async () => {
  const trace = await engine.trace(totalDobelSql);

  expect(trace.coverage).toBe("full");
  await expect(JSON.stringify(trace, null, 1) + "\n").toMatchFileSnapshot("../../content/generated/total-dobel.trace.json");
});
