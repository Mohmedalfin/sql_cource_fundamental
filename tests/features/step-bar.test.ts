import { afterAll, beforeAll, expect, it } from "vitest";
import { seeds } from "@/content/seeds";
import { labelOf } from "@/features/animation/step-bar";
import { stopsOf } from "@/stage/process";
import { createTestEngine, type TestEngine } from "@/tests/engine/setup";

let engine: TestEngine;
beforeAll(async () => { engine = await createTestEngine(seeds["kedai-senja-buku-baru"].data); });
afterAll(async () => { await engine.close(); });

it.each([
  ["SELECT p.nama FROM pesanan o LEFT JOIN pelanggan p ON p.id = o.pelanggan_id", ["FROM", "LEFT JOIN", "SELECT"]],
  ["SELECT m.nama FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id LEFT JOIN menu m ON m.id = i.menu_id", ["FROM", "JOIN i", "LEFT JOIN m", "SELECT"]],
  ["SELECT menu.nama FROM pesanan JOIN item_pesanan ON item_pesanan.pesanan_id = pesanan.id JOIN menu ON menu.id = item_pesanan.menu_id", ["FROM", "JOIN item", "JOIN menu", "SELECT"]],
])("nama langkah: %s", async (sql, labels) => {
  const trace = await engine.trace(sql);
  expect(stopsOf(trace).map((step) => labelOf(trace, step))).toEqual(labels);
});
