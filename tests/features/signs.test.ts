import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { joins, meaningOf, signs } from "@/features/playground/signs";
import { createTestEngine, type TestEngine } from "@/tests/engine/setup";

let engine: TestEngine;
beforeAll(async () => { engine = await createTestEngine(); });
afterAll(async () => { await engine.close(); });

describe("ganti tandanya", () => {
  it.each(signs)("$sign memilih baris yang sama dengan PostgreSQL", async ({ sign }) => {
    const { rows } = await engine.db.query(`SELECT harga, harga ${sign} 20000 FROM menu`);
    expect(rows).toHaveLength(6);
    for (const [price, answer] of rows) expect(joins(Number(price), sign, 20000), `${price} ${sign} 20000`).toBe(answer === "t");
  });

  it("artinya menyebut nasib angka batasnya", () => {
    expect(meaningOf(">", 20000)).toBe("Yang di atas 20.000. Angka 20.000 sendiri tidak ikut.");
    expect(meaningOf("<=", 20000)).toBe("Yang di bawah 20.000, dan angka 20.000 juga ikut.");
    expect(meaningOf("!=", 20000)).toBe("Semuanya, kecuali yang tepat 20.000.");
  });
});
