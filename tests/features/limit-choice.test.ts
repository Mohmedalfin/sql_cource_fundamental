import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { describeLimit, describePlace, keptDays, limitRows, type LimitPlay } from "@/features/playground/limit-choice";
import type { Cells } from "@/features/animation/table-rows";
import { kedaiSenjaMinggu } from "@/content/seeds/kedai-senja-minggu";
import { createTestEngine, type TestEngine } from "@/tests/engine/setup";

let engine: TestEngine;
let orders: Cells;
beforeAll(async () => {
  engine = await createTestEngine(kedaiSenjaMinggu);
  orders = await engine.db.query("SELECT * FROM pesanan");
});
afterAll(async () => { await engine.close(); });

const counting: LimitPlay = { by: "tanggal", sum: "total", count: "COUNT(*)" };
const summing: LimitPlay = { by: "tanggal", sum: "total", count: "SUM" };

describe("geser batasnya", () => {
  it.each(Array.from({ length: 10 }, (_, index) => (index + 1) * 10000))("WHERE total >= %i sama dengan PostgreSQL", async (limit) => {
    const { trays, pool } = limitRows(orders, counting, limit, "WHERE");
    const real = await engine.db.query(`SELECT tanggal, COUNT(*) FROM pesanan WHERE total >= ${limit} GROUP BY tanggal ORDER BY tanggal`);
    expect(trays.filter((tray) => tray.state !== "dropped").map((tray) => [tray.values[0], tray.counts[0]])).toEqual(real.rows);
    expect(trays).toHaveLength(4);
    expect(pool!.wide.height).toBe(limitRows(orders, counting, 100000, "WHERE").pool!.wide.height);
    expect(pool!.wide.more).toBeNull();
  });

  it("kalimatnya menyebut yang terbuang dan tanggal yang hilang", () => {
    const say = (limit: number) => describeLimit(limitRows(orders, counting, limit, "WHERE"));
    expect(say(10000)).toBe("Semua pesanan lolos, jadi tidak ada yang masuk kolam.");
    expect(say(30000)).toBe("4 pesanan terbuang lebih dulu. 6 sisanya naik ke 4 nampan.");
    expect(say(50000)).toBe("7 pesanan terbuang lebih dulu. 3 sisanya naik ke 3 nampan. Tanggal 6 hilang.");
    expect(say(100000)).toBe("Semua pesanan terbuang. Tidak ada nampan, jadi hasilnya kosong.");
  });
});

describe("satu syarat, dua tempat", () => {
  it.each([[40000, "WHERE"], [90000, "WHERE"], [100000, "WHERE"], [40000, "HAVING"], [90000, "HAVING"], [100000, "HAVING"]] as const)("%i di %s sama dengan PostgreSQL", async (limit, place) => {
    const { trays } = limitRows(orders, summing, limit, place);
    const real = await engine.db.query(place === "WHERE"
      ? `SELECT tanggal, SUM(total) FROM pesanan WHERE total >= ${limit} GROUP BY tanggal ORDER BY tanggal`
      : `SELECT tanggal, SUM(total) FROM pesanan GROUP BY tanggal HAVING SUM(total) >= ${limit} ORDER BY tanggal`);
    expect(trays.filter((tray) => tray.state !== "dropped").map((tray) => [tray.values[0], tray.counts[0]])).toEqual(real.rows);
  });

  it("kedua tempat dibandingkan, dan alasannya disebut", () => {
    const view = (limit: number, place: "WHERE" | "HAVING") => limitRows(orders, summing, limit, place);
    const say = (limit: number, place: "WHERE" | "HAVING") => describePlace(view(limit, place), limit, place);
    expect([keptDays(view(90000, "WHERE")), keptDays(view(90000, "HAVING")), keptDays(view(100000, "WHERE"))]).toEqual([
      { count: 1, days: "tanggal 7" }, { count: 3, days: "tanggal 4, 5, dan 7" }, { count: 0, days: "tidak ada yang lolos" },
    ]);
    expect(say(90000, "HAVING")).toBe("Total tanggal 6 hanya 83.000, jadi nampannya masuk kolam bersama isinya.");
    expect(say(100000, "HAVING")).toBe("Tanggal 5 tepat 100.000, jadi lolos. Tanggal 6 dan 7 terbuang.");
    expect(say(90000, "WHERE")).toBe("Hanya satu pesanan yang sampai 90.000. Tanggal 4, 5, dan 6 hilang.");
    expect(say(100000, "WHERE")).toBe("Tidak ada satu pesanan pun yang sampai 100.000.");
    expect(say(40000, "HAVING")).toBe("Total tiap tanggal sampai 40.000, jadi semua nampan lolos.");
    expect(say(40000, "WHERE")).toBe("5 pesanan yang sampai 40.000. Tanggal 6 hilang.");
  });
});
