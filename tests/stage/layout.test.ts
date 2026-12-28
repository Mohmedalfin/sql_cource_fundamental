import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { totalDobel } from "../../content/demos/total-dobel";
import { layoutScene, type Seg } from "../../stage/layout";
import type { Trace } from "../../engine/trace/types";
import { corpus } from "../engine/corpus";
import { createTestEngine, type TestEngine } from "../engine/setup";

let engine: TestEngine;
beforeAll(async () => { engine = await createTestEngine(); });
afterAll(async () => { await engine.close(); });

const scene = (trace: Trace, index: number, width = 760) => layoutScene(trace, index, { width, keep: ["o.id"] });
const text = (seg: Seg) => seg.cells.map((cell) => cell.text);

describe("tata letak JOIN total dobel", () => {
  const { trace } = totalDobel;
  const join = trace.steps.findIndex((step) => step.id === "5-join");

  it("menerbangkan tiga salinan pesanan #1 dari satu baris yang sama", () => {
    const copies = scene(trace, join).segs.filter((seg) => seg.from === "o:(0,1)|p:(0,1)#o");

    expect(copies.filter((seg) => !seg.id.startsWith("src:"))).toHaveLength(3);
    expect(copies.every((seg) => text(seg).join() === "#1,75.000")).toBe(true);
    expect(scene(trace, join - 1).segs.map((seg) => seg.id)).toContain("o:(0,1)|p:(0,1)#o");
  });

  it("menandai hanya bagian yang tersalin, bukan item-nya", () => {
    const bad = scene(trace, join).segs.filter((seg) => seg.tone === "problem");

    expect(bad.map((seg) => seg.id.split("#").at(-1))).toEqual(["o", "p", "o", "p", "o", "p"]);
    expect(scene(trace, join).chips.map((chip) => chip.text)).toEqual(["salinan ke-2", "salinan ke-3", "salinan ke-2"]);
  });

  it("menandai hanya angka yang salah pada baris hasil, bukan kolom gelas", () => {
    const watch = ["o.total", "sum(o.total)", "penjualan"];
    const marked = (index: number) =>
      layoutScene(trace, index, { width: 760, keep: ["o.id"], watch })
        .segs.filter((seg) => seg.id.startsWith("group:"))
        .flatMap((seg) => seg.cells.filter((cell) => cell.problem).map((cell) => cell.text));

    expect(marked(join + 1)).toEqual(["60.000", "265.000"]);
    expect(marked(join + 2)).toEqual(["60.000", "265.000"]);
  });

  it("muat tanpa digeser di panggung desktop", () => {
    expect(trace.steps.map((_, index) => scene(trace, index, 785).width)).toEqual(trace.steps.map(() => 785));
  });

  it("menurunkan baris tanpa pasangan sebagai terbuang", () => {
    const first = scene(trace, 2);
    expect(first.segs.filter((seg) => seg.tone === "dropped").map((seg) => text(seg))).toEqual([
      ["#4", "NULL"], ["#5", "Yogyakarta"],
    ]);
  });
});

describe("tata letak untuk semua query korpus", () => {
  it.each(corpus)("%s", async (sql) => {
    const trace = await engine.trace(sql);

    trace.steps.forEach((step, index) => {
      for (const width of [340, 760]) {
        const { segs, width: used, height } = scene(trace, index, width);

        // Setiap baris hasil ada di panggung.
        for (const row of step.rowsOut) expect(segs.some((seg) => seg.id.startsWith(`${row.key}#`))).toBe(true);
        expect(new Set(segs.map((seg) => seg.id)).size).toBe(segs.length);

        // Gerak terakhir 0,5 detik, jadi seluruh langkah selesai dalam 1,2 detik.
        expect(Math.max(0, ...segs.map((seg) => seg.delay))).toBeLessThanOrEqual(0.7);

        // Tidak ada yang bertumpuk atau keluar panggung.
        segs.forEach((a, i) => {
          expect(a.x).toBeGreaterThanOrEqual(0);
          expect(a.x + a.w).toBeLessThanOrEqual(used + 0.01);
          expect(a.y + a.h).toBeLessThanOrEqual(height);
          for (const b of segs.slice(i + 1)) {
            const apart = a.x + a.w <= b.x + 0.01 || b.x + b.w <= a.x + 0.01 || a.y + a.h <= b.y || b.y + b.h <= a.y;
            expect(apart, `${a.id} menimpa ${b.id}`).toBe(true);
          }
        });
      }
    });
  });
});
