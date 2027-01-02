import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seeds } from "@/content/seeds";
import { findCause } from "@/engine/diagnose/cause";
import { canJoin, joinStageAt } from "@/stage/join";
import { askAbout, blamedAt, JOINING, momentAt, momentsOf, settled, stopsOf } from "@/stage/process";
import { createTestEngine, type TestEngine } from "@/tests/engine/setup";

let engine: TestEngine;
beforeAll(async () => { engine = await createTestEngine(seeds["kedai-senja-buku-baru"].data); });
afterAll(async () => { await engine.close(); });

const owned = "SELECT pelanggan.nama, pesanan.total FROM pesanan JOIN pelanggan ON pelanggan.id = pesanan.pelanggan_id";
const JOIN = 2;
const everyone = "SELECT p.nama AS pelanggan, m.nama AS menu FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id";

describe("panggung JOIN", () => {
  it.each([
    [owned, true],
    [owned.replace("JOIN", "LEFT JOIN"), true],
    [`${owned} ORDER BY total DESC LIMIT 3`, true],
    ["SELECT p.nama FROM pesanan o JOIN pelanggan p ON p.id = o.id", true],
    [`${owned} WHERE total > 30000`, false],
    ["SELECT COUNT(*) FROM pesanan JOIN pelanggan ON pelanggan.id = pesanan.pelanggan_id", false],
    ["SELECT p.nama FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id JOIN item_pesanan i ON i.pesanan_id = o.id", true],
    [everyone, true],
    [`${everyone} WHERE p.nama = 'Ayu'`, false],
    ["SELECT p.nama FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id CROSS JOIN menu m", false],
    ["SELECT pelanggan.nama FROM pesanan CROSS JOIN pelanggan", false],
    ["SELECT nama FROM pelanggan", false],
  ])("%s: %s", async (sql, expected) => {
    expect(canJoin(await engine.trace(sql))).toBe(expected);
  });

  it("membaca tabel kedua tidak punya titik langkah sendiri, dan JOIN punya tiga saat", async () => {
    const trace = await engine.trace(owned);
    expect(stopsOf(trace)).toEqual([0, 2, 3]);
    expect(momentsOf(trace).map((moment) => joinStageAt(trace, moment).phase)).toEqual(["from", "first", "lines", "merged", "result"]);
    expect(momentAt(trace, owned.indexOf("pelanggan ON"))).toEqual(settled(trace, JOIN));
  });

  it("tanpa satu pasangan pun, tidak ada garis pertama", async () => {
    const trace = await engine.trace(owned.replace("pesanan.pelanggan_id", "pesanan.total"));
    expect(momentsOf(trace).map((moment) => joinStageAt(trace, moment).phase)).toEqual(["from", "lines", "merged", "result"]);
    expect(joinStageAt(trace, settled(trace, JOIN))).toMatchObject({ merged: 0, pool: { count: 14 } });
  });

  it("garisnya menghubungkan kunci yang sama", async () => {
    const trace = await engine.trace(owned);
    const { lines, sides } = joinStageAt(trace, { step: JOIN, tested: 1 });
    expect(sides.flatMap((side) => side.tables).map(({ name, columns, keys }) => [name, keys.map((at) => columns[at])])).toEqual([["pesanan", ["pelanggan_id"]], ["pelanggan", ["id"]]]);
    expect(lines.map(({ left, right }) => [sides[0].rows[left]!.name, sides[1].rows[right]!.name]).sort()).toEqual([
      ["Pesanan 1", "Bima"], ["Pesanan 2", "Ayu"], ["Pesanan 4", "Citra"], ["Pesanan 5", "Ayu"], ["Pesanan 6", "Fitri"], ["Pesanan 8", "Bima"],
    ]);
    expect(lines.every((line) => line.label === null && !line.faded)).toBe(true);
    expect(joinStageAt(trace, { step: JOIN, tested: 0 }).lines).toMatchObject([{ label: "2 = 2" }]);
  });

  it("baris yang pasangannya banyak tersalin, dan yang tidak punya pasangan masuk kolam", async () => {
    const trace = await engine.trace(owned);
    const { halves, sides, pool, merged } = joinStageAt(trace, settled(trace, JOIN));
    expect(merged).toBe(6);
    const placesOf = (name: string) => halves.filter(({ side, row }) => row !== null && sides[side].rows[row]!.name === name).map(({ lead, joined }) => [lead, joined === null]);
    expect(placesOf("Ayu")).toEqual([[true, false], [false, false]]);
    expect(placesOf("Dimas")).toEqual([[true, true]]);
    expect(pool!.count).toBe(4);
    expect(Object.keys(pool!.wide.places)).toHaveLength(4);
    // Tiap tempat terisi dua separuh: satu dari kiri, satu dari kanan.
    for (let slot = 0; slot < merged; slot++) expect(halves.filter((half) => half.joined === slot).map((half) => half.side)).toEqual([0, 1]);
  });

  it("LEFT JOIN: separuh yang kosong tidak punya baris", async () => {
    const trace = await engine.trace(owned.replace("JOIN", "LEFT JOIN"));
    const { halves, merged, pool } = joinStageAt(trace, settled(trace, JOIN));
    expect(merged).toBe(8);
    expect(halves.filter((half) => half.row === null).map((half) => half.side)).toEqual([1, 1]);
    expect(pool!.count).toBe(2);
  });

  it("menanyakan satu baris menyorot garisnya, dan menekannya lagi kembali ke yang sudah menyatu", async () => {
    const trace = await engine.trace(owned);
    const ayu = trace.steps[1]!.rowsOut[0]!.key;
    const moment = askAbout(trace, settled(trace, JOIN), ayu);
    const view = joinStageAt(trace, moment);
    expect(view).toMatchObject({ phase: "lines", asked: { side: 1, row: 0 } });
    expect(view.lines.filter((line) => !line.faded).map((line) => line.label)).toEqual(["1 = 1", "1 = 1"]);
    expect(askAbout(trace, moment, ayu)).toEqual(settled(trace, JOIN));
  });

  it("penyebabnya: garis yang dibuat merah, dan yang seharusnya ikut digambar", async () => {
    const [trace, wanted] = await Promise.all([engine.trace(owned.replace("pesanan.pelanggan_id", "pesanan.id")), engine.trace(owned)]);
    const cause = findCause(trace, wanted)!;
    const { lines, asked } = joinStageAt(trace, blamedAt(trace, cause), { cause });
    expect(asked).toEqual({ side: 0, row: 0 });
    expect(lines.filter((line) => !line.faded).map(({ left, right, kind, label }) => [left, right, kind, label])).toEqual([[0, 0, "wrong", "1 = 1"], [0, 1, "wanted", null]]);
    // Selama diputar belum ada yang disebut salah.
    expect(joinStageAt(trace, { step: JOIN, tested: 1 }, { cause }).lines.every((line) => line.kind === "right")).toBe(true);
  });

  it("ORDER BY dan LIMIT memindahkan dan memotong baris hasil", async () => {
    const trace = await engine.trace(`${owned} ORDER BY total DESC LIMIT 3`);
    const view = joinStageAt(trace, settled(trace, 5));
    expect(view.limit).toEqual({ text: "LIMIT 3", at: 3 });
    expect(view.sorted).toEqual([{ column: 1, descending: true }]);
    expect(view.results.map(({ cells, slot, cut }) => [cells[0], slot, cut])).toEqual([
      ["Bima", 0, false], ["Citra", 1, false], ["Ayu", 2, false], ["Bima", 3, true], ["Ayu", 4, true], ["Fitri", 5, true],
    ]);
    expect(new Set(view.results.map((row) => row.joined)).size).toBe(6);
  });

  it("sebutan item_pesanan dipendekkan", async () => {
    const trace = await engine.trace("SELECT menu.nama FROM item_pesanan JOIN menu ON menu.id = item_pesanan.menu_id");
    expect(joinStageAt(trace, settled(trace, 0)).sides[0].rows[2]!.name).toBe("Item 3");
  });
});

describe("JOIN banyak tabel", () => {
  const [ORDERS, ITEMS, MENU, SELECT] = [2, 4, 6, 7];

  it("tiap JOIN mempertemukan baris yang sudah menyatu dengan satu tabel baru", async () => {
    const trace = await engine.trace(everyone);
    expect(stopsOf(trace)).toEqual([0, ORDERS, ITEMS, MENU, SELECT]);
    const met = [0, ORDERS, ITEMS, MENU, SELECT].map((step) => {
      const { phase, sides, merged, pool } = joinStageAt(trace, settled(trace, step));
      return [phase, sides.map((side) => `${side.tables.map((table) => table.alias).join("")} ${side.rows.length}`).join(" dengan "), merged, pool?.count];
    });
    expect(met).toEqual([
      ["from", "p 6 dengan o 8", 6, 4], ["merged", "p 6 dengan o 8", 6, 4], ["merged", "po 6 dengan i 11", 9, 2],
      ["merged", "poi 9 dengan m 6", 9, 2], ["result", "poi 9 dengan m 6", 9, 2],
    ]);
  });

  it("kuncinya milik tabel yang disebut di ON, dan barisnya disebut dengan nama dari tabel itu", async () => {
    const trace = await engine.trace(everyone);
    const { sides: [left, right], lines } = joinStageAt(trace, { step: MENU, tested: JOINING.lines });
    expect(left.tables.map(({ columns, keys }) => keys.map((at) => columns[at]))).toEqual([[], [], ["menu_id"]]);
    expect(left.tables.map(({ columns, used }) => used.map((at) => columns[at]))).toEqual([["nama"], ["id"], ["menu_id"]]);
    expect(left.rows[0]!.name).toMatch(/^Item \d+$/);
    expect(new Set(lines.map((line) => right.rows[line.right]!.name))).toEqual(new Set(["Kopi Susu", "Matcha", "Croissant", "Americano"]));
    for (const line of lines) expect(left.rows[line.left]!.cells[2]![2]).toBe(right.rows[line.right]!.cells[0]![0]);
  });

  it("bagian baris membawa tanda pengenal yang sama ke JOIN berikutnya", async () => {
    const trace = await engine.trace(everyone);
    for (const [before, next] of [[ORDERS, ITEMS], [ITEMS, MENU]] as const) {
      const { halves, merged } = joinStageAt(trace, settled(trace, before));
      const joined = Array.from({ length: merged }, (_, slot) => halves.filter((half) => half.joined === slot).flatMap((half) => half.pieces));
      const waiting = joinStageAt(trace, { step: next, tested: JOINING.lines }).halves.filter((half) => half.side === 0 && half.lead).map((half) => half.pieces);
      expect(waiting).toEqual(joined);
      const all = halves.flatMap((half) => half.pieces);
      expect(new Set(all).size).toBe(all.length);
    }
  });

  it("LEFT JOIN: bagian yang NULL ikut ke JOIN berikutnya", async () => {
    const trace = await engine.trace("SELECT o.id, p.nama, i.jumlah FROM pesanan o LEFT JOIN pelanggan p ON p.id = o.pelanggan_id JOIN item_pesanan i ON i.pesanan_id = o.id");
    const { sides, merged, pool } = joinStageAt(trace, { step: ITEMS, tested: JOINING.lines });
    expect(sides[0].rows.filter((row) => row.cells[1] === null).map((row) => row.name)).toEqual(["Pesanan 3", "Pesanan 7"]);
    expect([merged, pool]).toEqual([11, null]);
  });

  it("JOIN pertama yang kosong tidak menghentikan panggungnya", async () => {
    const trace = await engine.trace("SELECT p.nama FROM pelanggan p JOIN pesanan o ON o.total = p.id JOIN item_pesanan i ON i.pesanan_id = o.id");
    expect(canJoin(trace)).toBe(true);
    expect(joinStageAt(trace, settled(trace, ITEMS))).toMatchObject({ merged: 0, pool: { count: 11 } });
    expect(momentsOf(trace).filter((moment) => moment.step === ITEMS).map((moment) => moment.tested)).toEqual([JOINING.lines, JOINING.merged]);
  });
});
