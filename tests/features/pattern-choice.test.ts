import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { describePattern, findWord, patternOf, places } from "@/features/playground/pattern-choice";
import { createTestEngine, type TestEngine } from "@/tests/engine/setup";

let engine: TestEngine;
beforeAll(async () => { engine = await createTestEngine(); });
afterAll(async () => { await engine.close(); });

const names = ["Kopi", "Kopi Susu", "Es Kopi Hitam", "Donat Kopi", "Kopi Tanpa Kopi", "Teh Susu", "Susu Teh Susu", "kopi", "Tehnik", "Air"];

describe("susun polanya", () => {
  it.each(["Kopi", "Susu", "Teh"].flatMap((word) => places.map(({ place }) => [patternOf(word, place), word, place] as const)))(
    "%s memilih nama yang sama dengan PostgreSQL", async (pattern, word, place) => {
      const values = names.map((name) => `('${name}')`).join(", ");
      const { rows } = await engine.db.query(`SELECT nama FROM (VALUES ${values}) AS t(nama) WHERE nama LIKE '${pattern}'`);
      expect(names.filter((name) => findWord(name, word, place).matches)).toEqual(rows.map(([name]) => name));
    });

  it("kata yang ada di tempat lain tetap ditunjuk", () => {
    expect(findWord("Es Kopi Hitam", "Kopi", "start")).toEqual({ at: 3, matches: false });
    expect(findWord("Susu Teh Susu", "Susu", "end")).toEqual({ at: 9, matches: true });
    expect(findWord("Matcha", "Kopi", "anywhere")).toEqual({ at: null, matches: false });
  });

  it("kalimatnya mengatakan kalau tidak ada yang cocok", () => {
    expect(describePattern("Susu", "start", 0)).toBe("Tidak ada nama yang diawali Susu.");
    expect(describePattern("Kopi", "anywhere", 4)).toContain("mengandung Kopi");
  });
});
