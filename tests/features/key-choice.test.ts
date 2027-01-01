import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { lessons } from "@/content/modules";
import { isTaught } from "@/content/schema";
import { seeds } from "@/content/seeds";
import { clauseOf, matchRows } from "@/features/playground/key-choice";
import { createTestEngine, type TestEngine } from "@/tests/engine/setup";

let engine: TestEngine;
beforeAll(async () => { engine = await createTestEngine(seeds["kedai-senja-buku-baru"].data); });
afterAll(async () => { await engine.close(); });

const lesson = lessons.filter(isTaught).find((item) => item.play.kind === "keys")!;
const play = lesson.play.kind === "keys" ? lesson.play : null!;
const numbers = ["Nol", "Satu", "Dua", "Tiga", "Empat", "Lima", "Enam"];

describe("pilih kuncinya", () => {
  it.each(play.columns)("kunci $name: pasangannya sama dengan PostgreSQL, dan kalimatnya menyebut jumlahnya", async ({ name, says }) => {
    const [left, right] = [await engine.db.query(`SELECT * FROM ${play.table} ORDER BY id`), await engine.db.query(`SELECT * FROM ${play.other.table} ORDER BY id`)];
    const pairs = matchRows(left, name, right, play.other.key);
    const result = await engine.db.query(`SELECT ${play.table}.id, ${play.other.table}.id FROM ${play.table} ${clauseOf(play, name)} ORDER BY 1, 2`);

    expect(pairs.map(([a, b]) => [left.rows[a]![0], right.rows[b]![0]])).toEqual(result.rows);
    expect(says.replaceAll("*", "")).toMatch(new RegExp(`^(${numbers[pairs.length]}|${pairs.length}) baris`));
  });
});
