import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { combinations, meaningOf, meets, passes, placesOf, shortOf, whereOf, type Condition } from "@/features/playground/combined-conditions";
import { createTestEngine, type TestEngine } from "@/tests/engine/setup";

const conditions: [Condition, Condition] = [{ column: "kategori", sign: "=", value: "kopi" }, { column: "harga", sign: "<", value: 20000 }];
let engine: TestEngine;
beforeAll(async () => { engine = await createTestEngine(); });
afterAll(async () => { await engine.close(); });

describe("gabungkan syaratnya", () => {
  it.each(combinations)("$joiner, dibalik: $not, sama dengan PostgreSQL", async (combination) => {
    const { rows } = await engine.db.query("SELECT nama, kategori, harga FROM menu");
    const passed = await engine.db.query(`SELECT nama FROM menu ${whereOf(conditions, combination)}`);
    const ours = rows.filter(([, category, price]) => passes([meets(category!, conditions[0]), meets(price!, conditions[1])], combination));
    expect(ours.map(([name]) => name)).toEqual(passed.rows.map(([name]) => name));
    expect(ours.length).toBeGreaterThan(0);
  });

  it("NOT membungkus kedua syarat dengan tanda kurung", () => {
    expect(whereOf(conditions, { joiner: "OR", not: true })).toBe("WHERE NOT (kategori = 'kopi' OR harga < 20000)");
    expect(new Set(combinations.map(meaningOf)).size).toBe(4);
    expect(conditions.map(shortOf)).toEqual(["kopi", "< 20.000"]);
  });

  it("yang ikut dan yang terbuang masing-masing mengisi barisannya dari kiri", () => {
    expect(placesOf([false, true, false, false, true], 2)).toEqual([
      { column: 0, line: 0 }, { column: 0, line: 0 }, { column: 1, line: 0 }, { column: 0, line: 1 }, { column: 1, line: 0 },
    ]);
  });
});
