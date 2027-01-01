import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { describeChoice, pickColumns, selectOf, toggleColumn } from "@/features/playground/column-choice";
import type { Cells } from "@/features/animation/table-rows";
import { createTestEngine, type TestEngine } from "@/tests/engine/setup";

let engine: TestEngine;
let menu: Cells;
beforeAll(async () => {
  engine = await createTestEngine();
  menu = await engine.db.query("SELECT * FROM menu");
});
afterAll(async () => { await engine.close(); });

/** Semua pilihan kolom dengan semua urutannya, paling sedikit satu. */
const choices = (left: string[]): string[][] => left.flatMap((name) => [[name], ...choices(left.filter((item) => item !== name)).map((rest) => [name, ...rest])]);

describe("nyalakan kolomnya", () => {
  it("ke-64 pilihan sama dengan PostgreSQL", async () => {
    const all = choices(["id", "nama", "kategori", "harga"]);
    expect(all).toHaveLength(64);
    for (const chosen of all) expect(pickColumns(menu, chosen), chosen.join()).toEqual(await engine.db.query(selectOf(chosen, "menu")));
  });

  it("kolom yang baru dinyalakan masuk paling akhir", () => {
    expect(toggleColumn(["harga"], "nama")).toEqual(["harga", "nama"]);
    expect(toggleColumn(["harga", "nama"], "harga")).toEqual(["nama"]);
  });

  it("kalimatnya menyebut urutan kolom, dan bahwa barisnya tetap", () => {
    expect(describeChoice(["harga", "nama"], menu)).toBe("2 kolom: harga, lalu nama. Barisnya tetap 6.");
    expect(describeChoice(["id", "nama", "kategori", "harga"], menu)).toContain("SELECT *");
    expect(describeChoice([], menu)).toContain("Tekan salah satu");
    expect(selectOf([], "menu")).toBe("SELECT …\nFROM menu");
  });
});
