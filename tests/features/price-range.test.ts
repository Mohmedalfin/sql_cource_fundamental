import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { describeRange, inRange, levelsOf } from "@/features/playground/price-range";
import { createTestEngine, type TestEngine } from "@/tests/engine/setup";

let engine: TestEngine;
beforeAll(async () => { engine = await createTestEngine(); });
afterAll(async () => { await engine.close(); });

describe("geser batasnya", () => {
  it("semua pasangan batas sama dengan PostgreSQL, juga yang terbalik", async () => {
    const limits = (name: string) => `generate_series(10000, 30000, 1000) AS ${name}`;
    const { rows } = await engine.db.query(`SELECT harga, awal, akhir, harga BETWEEN awal AND akhir FROM menu, ${limits("awal")}, ${limits("akhir")}`);
    expect(rows).toHaveLength(6 * 21 * 21);
    const different = rows.filter(([price, first, second, answer]) => inRange(Number(price), [Number(first), Number(second)]) !== (answer === "t"));
    expect(different).toEqual([]);
  });

  it("kalimatnya menyebut nasib kedua batas", () => {
    expect(describeRange([15000, 20000])).toBe("Dari 15.000 sampai 20.000, dan kedua batasnya ikut.");
    expect(describeRange([18000, 18000])).toBe("Hanya yang tepat 18.000.");
    expect(describeRange([20000, 15000])).toBe("Tidak ada angka yang mulai dari 20.000 dan berhenti di 15.000, jadi nol baris.");
  });

  it("benda yang berdekatan naik ke tingkat berikutnya, yang jauh kembali ke bawah", () => {
    const at = (center: number) => ({ center, width: 100 });
    expect(levelsOf([at(50), at(100), at(140), at(160), at(400)], 8)).toEqual([0, 1, 2, 0, 0]);
  });
});
