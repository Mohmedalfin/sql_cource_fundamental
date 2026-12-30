import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { rankRows } from "@/features/playground/order-choice";
import type { Cells } from "@/features/animation/table-rows";
import { lessons } from "@/content/modules";
import type { OrderPlay, TaughtLesson } from "@/content/schema";
import { kedaiSenjaMinggu } from "@/content/seeds/kedai-senja-minggu";
import { createTestEngine, type TestEngine } from "@/tests/engine/setup";

const play = (lessons.find((lesson) => lesson.id === "5.5") as TaughtLesson).play as OrderPlay;
let engine: TestEngine;
let orders: Cells;
beforeAll(async () => {
  engine = await createTestEngine(kedaiSenjaMinggu);
  orders = await engine.db.query("SELECT * FROM pesanan");
});
afterAll(async () => { await engine.close(); });

const ranked = (column: string, descending: boolean) => rankRows(orders, play, column, descending).sort((a, b) => a.place - b.place);

describe("pilih kolomnya, lalu arahnya", () => {
  it.each(play.columns.flatMap(({ title }) => [[title, false], [title, true]] as [string, boolean][]))("%s, DESC: %s sama dengan PostgreSQL", async (column, descending) => {
    const real = await engine.db.query(
      `SELECT tanggal, COUNT(*) AS banyak_pesanan, SUM(total) AS penjualan FROM pesanan GROUP BY tanggal ORDER BY ${column}${descending ? " DESC" : ""}`);
    expect(play.columns.map(({ title }) => title)).toEqual(real.columns);
    expect(ranked(column, descending).map((row) => row.cells)).toEqual(real.rows);
  });

  it("tiap kalimatnya menyebut arah yang benar, dan tanggal yang disebut memang di ujungnya", () => {
    for (const { title, says } of play.columns) {
      for (const [descending, text] of [[false, says.ascending], [true, says.descending]] as const) {
        const rows = ranked(title, descending);
        const ends = [rows[0]!, rows.at(-1)!].map((row) => String(Number(row.key.slice(-2))));
        for (const [, day] of text.matchAll(/tanggal (\d+)/gi)) expect(ends, text).toContain(day);
      }
    }
  });

  it("urutan penulisannya tetap, supaya barisnya bergeser", () => {
    expect(rankRows(orders, play, "penjualan", true).map((row) => row.key)).toEqual(rankRows(orders, play, "tanggal", false).map((row) => row.key));
  });
});
