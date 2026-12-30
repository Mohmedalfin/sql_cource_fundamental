import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { describeCall, summarize, writeCall } from "@/features/playground/function-choice";
import type { Cells } from "@/features/animation/table-rows";
import { taughtLessons } from "@/content/modules";
import { kedaiSenjaMinggu } from "@/content/seeds/kedai-senja-minggu";
import { createTestEngine, type TestEngine } from "@/tests/engine/setup";

let engine: TestEngine;
let orders: Cells;
beforeAll(async () => {
  engine = await createTestEngine(kedaiSenjaMinggu);
  orders = await engine.db.query("SELECT * FROM pesanan");
});
afterAll(async () => { await engine.close(); });

const play = taughtLessons.map((lesson) => lesson.play).find((item) => item.kind === "functions")!;

describe("ganti fungsinya", () => {
  it.each(play.choices.map((choice) => [writeCall(choice), choice] as const))("%s sama dengan PostgreSQL", async (written, choice) => {
    const { tray, rows } = summarize(orders, choice);
    const [[real]] = (await engine.db.query(`SELECT ${written} FROM pesanan`)).rows as [[string]];
    expect(tray!.notes).toHaveLength(1);
    expect(Number(tray!.notes[0]!.value)).toBe(Number(real));
    expect(rows).toHaveLength(orders.rows.length);
  });

  it("baris yang dipakai saja yang bangun", () => {
    const awake = play.choices.map((choice) => summarize(orders, choice).tray!.seats.filter((seat) => seat.used).length);
    expect(awake).toEqual([10, 9, 10, 10, 1, 1]);
  });

  it("kalimatnya menyebut baris yang menentukan", () => {
    expect(play.choices.map((choice) => describeCall(orders, choice, "pesanan"))).toEqual([
      "Semua baris dihitung, apa pun isinya.",
      "Kolom bayar di pesanan 17 berisi NULL, jadi barisnya dilewati.",
      "Total dari semua baris dijumlahkan.",
      "413.000 dibagi 10 baris.",
      "Semua total dibandingkan. Yang terkecil ada di pesanan 14.",
      "Semua total dibandingkan. Yang terbesar ada di pesanan 18.",
    ]);
  });
});
