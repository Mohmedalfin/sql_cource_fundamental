import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { describeGroups, gatherRows, groupClause, toggleGroup } from "@/features/playground/grouping-choice";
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

const columns = ["tanggal", "bayar"];

describe("nyalakan kolom pengelompoknya", () => {
  it.each([[[], 1], [["tanggal"], 4], [["bayar"], 3], [columns, 7]] as [string[], number][])("%j: %i nampan, sama dengan PostgreSQL", async (chosen, count) => {
    const { trays, rows } = gatherRows(orders, chosen, "total");
    const by = chosen.join(", ");
    const real = await engine.db.query(`SELECT ${by ? `${by},` : ""} SUM(total) FROM pesanan ${by ? `GROUP BY ${by} ORDER BY ${by}` : ""}`);
    expect(trays).toHaveLength(count);
    expect(trays.map((tray) => [...tray.values, ...tray.counts])).toEqual(real.rows);
    expect(trays.reduce((sum, tray) => sum + tray.size, 0)).toBe(rows.length);
  });

  it("urutan menekannya tidak mengubah query", () => {
    expect(toggleGroup(columns, ["bayar"], "tanggal")).toEqual(columns);
    expect(toggleGroup(columns, columns, "tanggal")).toEqual(["bayar"]);
    expect(groupClause(columns)).toBe("GROUP BY tanggal, bayar");
    expect(groupClause([])).toBe("GROUP BY …");
  });

  it("kalimatnya menyebut banyaknya nampan", () => {
    const say = (chosen: string[]) => describeGroups(chosen, gatherRows(orders, chosen, "total"));
    expect(say(columns)).toBe("7 nampan, satu untuk tiap pasangan tanggal dan bayar. Hasilnya 7 baris.");
    expect(say(["bayar"])).toBe("3 nampan, satu untuk tiap bayar. Hasilnya 3 baris.");
    expect(say([])).toBe("Tanpa GROUP BY, 10 baris naik ke satu nampan. Hasilnya 1 baris.");
  });
});
