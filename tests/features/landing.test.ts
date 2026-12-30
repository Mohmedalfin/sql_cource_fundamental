import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { doubleTotal, landingMenu } from "@/features/landing/data";
import { doubleTotalFrames } from "@/features/landing/double-total";
import { LIMITS, paradeFrames, passes, restingPlaces, rowPosition, worlds, type Sign } from "@/features/landing/filter";
import { createTestEngine, type TestEngine } from "@/tests/engine/setup";

describe("WHERE yang bisa diubah", () => {
  let engine: TestEngine;
  beforeAll(async () => { engine = await createTestEngine(); });
  afterAll(() => engine.close());

  const amounts: number[] = [];
  for (let amount = LIMITS.min; amount <= LIMITS.max; amount += LIMITS.step) amounts.push(amount);
  const choices = ([">", ">="] as Sign[]).flatMap((sign) => amounts.map((amount) => ({ sign, amount })));

  test.each(choices)("harga $sign $amount meloloskan menu yang sama dengan PostgreSQL", async ({ sign, amount }) => {
    const result = await engine.db.query(`SELECT nama FROM menu WHERE harga ${sign} ${amount} ORDER BY id`);
    const shown = landingMenu.map((item) => item.name);
    expect(landingMenu.filter((item) => passes(item.price, { sign, amount })).map((item) => item.name))
      .toEqual(result.rows.map((row) => String(row[0])).filter((name) => shown.includes(name)));
  });

  test("baris berjalan satu per satu dari ujung tabel, lalu berhenti di tempat akhirnya", () => {
    const rest = restingPlaces(landingMenu, { sign: ">=", amount: 20000 });
    expect(rest).toEqual(["result", "result", "result", "pool", "pool"]);

    const frames = paradeFrames(rest);
    expect(frames[0]!.places).toEqual(["table", "table", "table", "table", "table"]);
    expect(frames.map((frame) => frame.places.filter((place) => place === "gate").length)).not.toContain(2);
    expect(frames[1]!.places).toEqual(["table", "table", "table", "table", "gate"]);
    expect(frames.at(-1)).toMatchObject({ places: rest, walking: null });
  });

  test.each(["wide", "narrow"] as const)("tidak ada dua baris di tempat yang sama, %s", (size) => {
    const world = worlds[size];
    for (const choice of choices) {
      const rest = restingPlaces(landingMenu.slice(0, world.rows), choice);
      for (const { places } of paradeFrames(rest)) {
        const spots = places.map((_, row) => rowPosition(world, row, places, rest).join());
        expect(new Set(spots).size).toBe(world.rows);
      }
    }
  });
});

describe("Kenapa totalnya dobel?", () => {
  test("barisnya datang dari hasil JOIN di Trace, salinannya ditandai", () => {
    expect(doubleTotal.rows).toEqual([
      { customer: "Ayu", item: "Kopi Susu", total: 75000, copy: false },
      { customer: "Ayu", item: "Matcha", total: 75000, copy: true },
      { customer: "Ayu", item: "Croissant", total: 75000, copy: true },
      { customer: "Bima", item: "Kopi Susu", total: 40000, copy: false },
    ]);
  });

  test("penjumlahannya berakhir di angka laporan yang salah", () => {
    expect(doubleTotal.sums).toEqual([0, 75000, 150000, 225000, 265000]);
    expect(doubleTotal.reported).toBe(265000);
    expect(doubleTotal.actual).toBe(115000);
  });

  test("diputar dari FROM sampai SUM, dan berakhir setelah semua baris terhitung", () => {
    const frames = doubleTotalFrames(4);
    expect(frames.map((frame) => frame.step)).toEqual([0, 1, 2, 2, 2, 2, 2, 2]);
    expect(frames.at(-1)).toMatchObject({ step: 2, added: 4, adding: null });
    expect(doubleTotalFrames(4, 1, 1)).toMatchObject([{ step: 1, added: 0 }]);
  });
});
