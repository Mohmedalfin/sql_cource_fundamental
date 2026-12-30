/** Adegan WHERE di landing page: siapa yang lolos, urutan jalannya, dan letak tiap baris. */
import { COS, createSpace, SIN } from "@/components/iso/space";

export type Sign = ">" | ">=";
export type Condition = { sign: Sign; amount: number };
export type Place = "table" | "gate" | "result" | "pool";

export const LIMITS = { min: 10000, max: 25000, step: 5000 };

export const passes = (price: number, { sign, amount }: Condition) => (sign === ">" ? price > amount : price >= amount);

export const restingPlaces = (menu: { price: number }[], condition: Condition): Place[] =>
  menu.map((row) => (passes(row.price, condition) ? "result" : "pool"));

export type ParadeFrame = { places: Place[]; walking: number | null; lamp: "wait" | "result" | "pool"; hold: number };

/** Semua kembali ke tabel, lalu diuji satu per satu mulai dari yang paling dekat gerbang. */
export function paradeFrames(rest: Place[]): ParadeFrame[] {
  const places: Place[] = rest.map(() => "table");
  const frames: ParadeFrame[] = [{ places: [...places], walking: null, lamp: "wait", hold: 850 }];
  for (let row = rest.length - 1; row >= 0; row--) {
    places[row] = "gate";
    frames.push({ places: [...places], walking: row, lamp: "wait", hold: 820 });
    places[row] = rest[row]!;
    frames.push({ places: [...places], walking: row, lamp: rest[row] as "result" | "pool", hold: 620 });
  }
  return [...frames, { ...frames.at(-1)!, walking: null, hold: 0 }];
}

type WorldOptions = {
  unit: number; rows: number; length: number; origin: [number, number]; width: number; height: number;
  pool: { shift: number; width: number }; labels: boolean;
};

/** Jarak antarbaris. */
const GAP = 1.25;

/** Letak pulau, gerbang, dan kolam, dihitung dari jumlah dan panjang barisnya. */
function createWorld({ unit, rows, length, origin, width, height, pool, labels }: WorldOptions) {
  const tableEnd = 0.35 + rows * GAP;
  const gate = tableEnd + 1.55;
  const result = gate + 1.15;
  return {
    unit, rows, length, width, height, labels, tableEnd, gate, result,
    gap: GAP,
    end: result + 0.35 + rows * GAP,
    space: createSpace(unit, ...origin),
    origin,
    pool: { x: gate - pool.shift, y: length + 1.7, width: pool.width },
  };
}
export type World = ReturnType<typeof createWorld>;

export const worlds = {
  wide: createWorld({
    unit: 30, rows: 5, length: 4.8, origin: [173, 113], width: 629, height: 473,
    pool: { shift: 3.1, width: 5 * GAP - 0.9 }, labels: true,
  }),
  narrow: createWorld({
    unit: 21.4, rows: 4, length: 3.9, origin: [110, 86], width: 358, height: 330,
    pool: { shift: 2.5, width: 3.3 }, labels: false,
  }),
};
export type WorldSize = keyof typeof worlds;

/** Titik satu baris di layar. Tempat akhirnya dihitung dari `rest`, supaya urutannya tetap. */
export function rowPosition(world: World, row: number, places: Place[], rest: Place[]): [number, number] {
  const place = places[row] ?? "table";
  const order = rest.slice(0, row).filter((item) => item === place).length;
  const poolStep = (world.pool.width - 1.15) / (world.labels ? 3 : 2);
  const [x, y, z] = {
    table: [0.3 + row * world.gap, 0, 0],
    gate: [world.tableEnd + 0.12, 0, 0],
    result: [world.result + 0.35 + order * world.gap, 0, 0],
    pool: [world.pool.x + 0.08 + order * poolStep, world.pool.y + 0.3 + (order % 2 ? 0.22 : -0.05), -0.42],
  }[place] as [number, number, number];
  return [
    world.origin[0] + (x - y) * COS * world.unit,
    world.origin[1] + (x + y) * SIN * world.unit - z * world.unit,
  ];
}
