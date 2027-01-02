import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seeds } from "@/content/seeds";
import { joinColumns } from "@/features/animation/join-columns";
import { joinStageAt } from "@/stage/join";
import { createTestEngine, type TestEngine } from "@/tests/engine/setup";

let engine: TestEngine;
beforeAll(async () => { engine = await createTestEngine(seeds["kedai-senja-buku-baru"].data); });
afterAll(async () => { await engine.close(); });

async function shown(sql: string, state: "apart" | "merged", size: "wide" | "narrow") {
  const { sides } = joinStageAt(await engine.trace(sql), { step: 0, tested: 0 });
  const tables = sides.flatMap((side) => side.tables);
  return joinColumns(sides, state).map((side, at) => side[size].shown.map((column) => tables[at]!.columns[column]).join(" "));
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

  describe("empat tabel", () => {
    const sql = "SELECT p.nama AS pelanggan, m.nama AS menu FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id";
    const fitted = async (step: number, state: "apart" | "merged", size: "wide" | "narrow") => {
      const { sides } = joinStageAt(await engine.trace(sql), { step, tested: 1 });
      const tables = sides.flatMap((side) => side.tables);
      return joinColumns(sides, state).map(({ [size]: { shown, short } }, at) => [short ? tables[at]!.alias : tables[at]!.name, ...shown.map((column) => tables[at]!.columns[column])].join(" "));
    };

    it("hanya yang masih dipakai, dengan kuncinya selalu terlihat", async () => {
      expect(await fitted(4, "apart", "wide")).toEqual(["pelanggan nama", "pesanan id", "item_pesanan id pesanan_id menu_id"]);
      expect(await fitted(6, "merged", "wide")).toEqual(["pelanggan nama", "pesanan id", "item_pesanan menu_id", "menu nama"]);
      expect(await fitted(4, "apart", "narrow")).toEqual(["p nama", "o id", "item_pesanan id pesanan_id"]);
    });

    it("kalau tempatnya kurang, labelnya dipendekkan dan kolom yang tidak penting disembunyikan", async () => {
      expect(await fitted(6, "apart", "wide")).toEqual(["p nama", "o id", "i menu_id", "menu id nama"]);
      expect(await fitted(6, "apart", "narrow")).toEqual(["p", "o id", "i menu_id", "m id nama"]);
    });

    it("lebarnya tidak melebihi tempatnya", async () => {
      for (const step of [2, 4, 6]) {
        const { sides } = joinStageAt(await engine.trace(sql), { step, tested: 1 });
        for (const [state, size, room] of [["apart", "wide", 585], ["merged", "wide", 660], ["apart", "narrow", 274], ["merged", "narrow", 338]] as const) {
          expect(joinColumns(sides, state).reduce((sum, item) => sum + item[size].width, 0), `${step} ${state} ${size}`).toBeLessThanOrEqual(room);
        }
      }
    });
  });
});
