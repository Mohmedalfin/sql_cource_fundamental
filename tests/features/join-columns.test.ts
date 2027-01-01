import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seeds } from "@/content/seeds";
import { joinColumns } from "@/features/animation/join-columns";
import { joinStageAt } from "@/stage/join";
import { createTestEngine, type TestEngine } from "@/tests/engine/setup";

let engine: TestEngine;
beforeAll(async () => { engine = await createTestEngine(seeds["kedai-senja-buku-baru"].data); });
afterAll(async () => { await engine.close(); });

async function shown(sql: string, state: "apart" | "merged", size: "wide" | "narrow") {
  const { tables } = joinStageAt(await engine.trace(sql), { step: 0, tested: 0 });
  return joinColumns(tables, state).map((side, at) => side[size].shown.map((column) => tables[at]!.columns[column]).join(" "));
}
const owned = "SELECT pesanan.id, pelanggan.nama, pesanan.total FROM pesanan JOIN pelanggan ON pelanggan.id = pesanan.pelanggan_id";

describe("kolom yang tampil di panggung JOIN", () => {
  it("laptop", async () => {
    expect(await shown(owned, "apart", "wide")).toEqual(["id pelanggan_id tanggal total", "id nama kota"]);
    expect(await shown(owned, "merged", "wide")).toEqual(["id pelanggan_id tanggal total", "id nama kota"]);
  });

  it("ponsel: kuncinya dulu, lalu yang dipakai SELECT", async () => {
    expect(await shown(owned, "apart", "narrow")).toEqual(["id pelanggan_id", "id nama"]);
    expect(await shown(owned, "merged", "narrow")).toEqual(["id pelanggan_id total", "id nama"]);
  });

  it("dua tabel yang lebar tetap memperlihatkan kedua kuncinya", async () => {
    const sql = "SELECT * FROM item_pesanan JOIN menu ON menu.id = item_pesanan.menu_id";
    for (const size of ["wide", "narrow"] as const) {
      for (const state of ["apart", "merged"] as const) {
        const [left, right] = await shown(sql, state, size);
        expect(left!.split(" ")).toContain("menu_id");
        expect(right!.split(" ")).toContain("id");
      }
    }
    expect(await shown(sql, "apart", "narrow")).toEqual(["id menu_id", "id nama"]);
  });
});
