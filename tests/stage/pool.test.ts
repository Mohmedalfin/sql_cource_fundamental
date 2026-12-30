import { describe, expect, it } from "vitest";
import { planPool, type Floater, type PoolPlan } from "../../stage/pool";

const row = (key: string, letters = 9): Floater => ({ key, letters, seats: null });
const tray = (key: string, seats: number, letters = 10): Floater => ({ key, letters, seats });
const rows = (count: number, letters?: number) => Array.from({ length: count }, (_, index) => row(`r${index}`, letters));

/** Tidak ada yang keluar dari kolam atau menimpa tetangganya. */
function check({ places, more, height }: PoolPlan) {
  const spots = [...Object.values(places).filter((place) => !place.tucked), ...(more ? [more] : [])];
  for (const [index, spot] of spots.entries()) {
    expect(spot.x + spot.w).toBeLessThanOrEqual(100.1);
    expect(spot.y + spot.h).toBeLessThanOrEqual(height);
    for (const other of spots.slice(index + 1)) {
      const apart = spot.x + spot.w <= other.x || other.x + other.w <= spot.x || spot.y + spot.h <= other.y || other.y + other.h <= spot.y;
      expect(apart).toBe(true);
    }
  }
}

describe("tempat di kolam nampan", () => {
  it.each([
    ["kosong", []],
    ["lima baris dan satu nampan", [...rows(5), tray("t", 1, 1)]],
    ["sepuluh baris", rows(10)],
    ["dua puluh baris bernama panjang", rows(20, 26)],
    ["nampan empat dan satu baris", [tray("a", 4), tray("b", 1)]],
    ["tujuh nampan berlabel panjang", Array.from({ length: 7 }, (_, index) => tray(`t${index}`, 2, 18))],
    ["satu nampan yang sangat penuh", [tray("t", 12)]],
  ])("%s: semua muat", (_, floaters) => {
    const { wide, narrow } = planPool(floaters);
    check(wide);
    check(narrow);
    expect(wide.height).toBeLessThanOrEqual(108);
  });

  it("isi yang sedikit cukup satu baris, dan nampan di laptop tetap bersama barisnya", () => {
    const { wide } = planPool([...rows(5), tray("t", 1, 1)]);
    expect([wide.height, wide.more, wide.places["t"]!.folded]).toEqual([54, null, false]);
  });

  it("yang tidak muat terhitung di lainnya", () => {
    const { wide } = planPool(rows(20, 26));
    const tucked = Object.values(wide.places).filter((place) => place.tucked).length;
    expect(wide.more!.count).toBe(tucked);
    expect(tucked).toBeGreaterThan(0);
  });
});
