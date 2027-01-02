import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { lessons } from "@/content/modules";
import { isTaught, type TablePlay } from "@/content/schema";
import { seeds } from "@/content/seeds";
import type { Cells } from "@/features/animation/table-rows";
import { inWords } from "@/features/animation/process-text";
import { arrange, clausesOf, combineAll, countsOf, isLocked, toggleTable } from "@/features/playground/table-choice";
import { createTestEngine, type TestEngine } from "@/tests/engine/setup";

const play = lessons.filter(isTaught).map((item) => item.play).find((item): item is TablePlay => item.kind === "tables")!;
const { parts } = play;
let engine: TestEngine;
let sources: Cells[];
beforeAll(async () => {
  engine = await createTestEngine(seeds["kedai-senja-buku-baru"].data);
  sources = [];
  for (const { table } of parts) sources.push(await engine.db.query(`SELECT * FROM ${table} ORDER BY id`));
});
afterAll(async () => { await engine.close(); });

const states = Object.keys(play.says).map((name) => [name, [...name]] as const);

describe("nyalakan tabelnya", () => {
  it.each(states)("%s: barisnya sama dengan PostgreSQL, dan kalimatnya menyebut jumlahnya", async (name, lit) => {
    const combinations = combineAll(parts, sources);
    const { rows, count, lost } = arrange(parts, combinations, lit);
    const shining = parts.flatMap((part, at) => (lit.includes(part.alias) ? [at] : []));
    const from = shining.map((at) => Object.values(clausesOf(parts[at]!)).filter(Boolean).join(" ")).join(" ");
    const real = await engine.db.query(`SELECT ${lit.map((alias) => `${alias}.id`).join(", ")} ${from} ORDER BY 1${lit.includes("i") ? ", 2" : ""}`);

    const shown = rows.flatMap(({ place, lead }, index) => (place !== null && lead ? [[place, shining.map((at) => sources[at]!.rows[combinations[index]![at]!]![0])] as const] : []));
    expect(shown.map(([place]) => place)).toEqual(Array.from({ length: count }, (_, at) => at));
    expect(shown.map(([, ids]) => ids)).toEqual(real.rows);
    expect(lost.map((row) => row + 1)).toEqual(lit.includes("p") ? [3, 7] : []);
    expect(play.says[name]!.toLowerCase()).toContain(inWords(count) === String(count) ? { 11: "sebelas" }[count] : inWords(count));
  });

  it("jumlah barisnya dicatat setelah tiap tabel", () => {
    expect(countsOf(parts, combineAll(parts, sources), ["o", "i", "m", "p"]).map(({ count }) => count)).toEqual([8, 11, 11, 9]);
  });

  it("menu menunggu item_pesanan, dan ikut mati bersamanya", () => {
    expect(isLocked(parts, ["o"], "m")).toBe(true);
    expect(toggleTable(parts, ["o"], "m")).toEqual(["o"]);
    expect(toggleTable(parts, ["o", "i"], "m")).toEqual(["o", "i", "m"]);
    expect(toggleTable(parts, ["o", "i", "m", "p"], "i")).toEqual(["o", "p"]);
    expect(toggleTable(parts, ["o"], "o")).toEqual(["o"]);
  });

  it("semua susunan yang bisa dicapai punya kalimat, dan yang menyala selalu bersebelahan", () => {
    const reached = new Set(["o"]);
    for (const name of reached) for (const { alias } of parts) reached.add(toggleTable(parts, [...name], alias).join(""));
    expect([...reached].sort()).toEqual(Object.keys(play.says).sort());
    for (const name of reached) expect(play.slots.map((alias) => (name.includes(alias) ? "x" : " ")).join("").trim()).not.toContain(" ");
  });
});
