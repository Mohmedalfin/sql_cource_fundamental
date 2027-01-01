/**
 * Tempat di kolam panggung nampan. Isinya baris yang terbuang di WHERE dan nampan yang terbuang di HAVING,
 * dan lebarnya mengikuti tulisannya. Fungsi murni. Ukuran ke samping dalam persen lebar kolam, ke bawah dalam piksel.
 */

/** `letters`: panjang tulisannya. `seats`: baris di atas nampan, atau null kalau ini satu baris. */
export type Floater = { key: string; letters: number; seats: number | null };

type Spot = { x: number; w: number; y: number; h: number };
export type Place = Spot & {
  /** Tempat baris pertama di atas nampan kecil, dan jarak ke baris berikutnya. */
  first: number;
  seat: number;
  /** Barisnya tidak muat, jadi tinggal labelnya dan jumlah barisnya. */
  folded: boolean;
  /** Hanya terhitung di "lainnya". */
  tucked: boolean;
};

export type PoolPlan = { height: number; places: Record<string, Place>; more: (Spot & { count: number }) | null };

/** Lebar satu baris: `row`, ditambah `letter` untuk tiap huruf. Nampan: labelnya, lalu `seat` untuk tiap baris di atasnya. */
type Measures = { row: number; letter: number; label: number; labelLetter: number; seat: number; edge: number; gap: number; more: number; lines: number; rowLine: number; trayLine: number };
const wide: Measures = { row: 4.4, letter: 1.02, label: 3.6, labelLetter: 1.24, seat: 12.4, edge: 1.4, gap: 1.6, more: 17, lines: 2, rowLine: 38, trayLine: 54 };
const narrow: Measures = { row: 8, letter: 2.2, label: 5, labelLetter: 3.1, seat: 22, edge: 2.4, gap: 2, more: 30, lines: 4, rowLine: 46, trayLine: 56 };

/** " · 4 baris" di label nampan yang dilipat. */
const SIZE_LETTERS = 10;

/** Kolam yang lengang membuat isinya melebar sampai sebanyak ini. */
const MOST_STRETCHED = 1.5;

export const planPool = (floaters: Floater[]) => ({ wide: plan(floaters, wide), narrow: plan(floaters, narrow) });

function plan(floaters: Floater[], size: Measures): PoolPlan {
  const labelOf = ({ letters }: Floater) => size.label + size.labelLetter * letters;
  const trayWidth = (item: Floater, stretch: number) => labelOf(item) + item.seats! * size.seat * stretch + size.edge;
  // Nampan yang terlalu lebar dilipat sendiri. Kalau kolamnya penuh, semuanya dilipat.
  const tooWide = (item: Floater) => item.seats !== null && trayWidth(item, 1) > 100;
  const widthOf = (item: Floater, stretch: number, folded: boolean) =>
    Math.min(100, item.seats === null ? (size.row + size.letter * item.letters) * stretch : folded ? labelOf(item) + SIZE_LETTERS * size.labelLetter + size.edge : trayWidth(item, stretch));

  const crowded = arrange(floaters.map((item) => widthOf(item, 1, tooWide(item))), size.gap).lines > size.lines;
  const folds = (item: Floater) => item.seats !== null && (crowded || tooWide(item));

  let shown = floaters.length;
  const arranged = (stretch: number) => arrange([
    ...floaters.slice(0, shown).map((item) => widthOf(item, stretch, folds(item))),
    ...(shown < floaters.length ? [size.more] : []),
  ], size.gap);
  while (shown > 0 && arranged(1).lines > size.lines) shown -= 1;

  const { lines } = arranged(1);
  let stretch = MOST_STRETCHED;
  while (stretch > 1 && arranged(stretch).lines > lines) stretch = Math.max(1, stretch - 0.05);
  const { placed } = arranged(stretch);

  const heights = Array.from({ length: lines }, (_, line) => (floaters.some((item, index) => item.seats !== null && index < shown && placed[index]!.line === line) ? size.trayLine : size.rowLine));
  const spotOf = ({ line, x, w }: Placed, tall: boolean): Spot => {
    const h = (tall ? size.trayLine : size.rowLine) - 8;
    return { x, w, h, y: heights.slice(0, line).reduce((sum, height) => sum + height, 0) + (heights[line]! - h) / 2 };
  };
  const more = shown < floaters.length ? { count: floaters.length - shown, ...spotOf(placed.at(-1)!, false) } : null;
  const places = floaters.map((item, index): [string, Place] => {
    const tucked = index >= shown;
    const spot = tucked ? more! : spotOf(placed[index]!, item.seats !== null);
    const first = labelOf(item);
    return [item.key, { x: spot.x, w: spot.w, y: spot.y, h: spot.h, first, seat: item.seats ? (spot.w - first - size.edge) / item.seats : 0, folded: folds(item), tucked }];
  });
  return { height: heights.reduce((sum, height) => sum + height, 0), places: Object.fromEntries(places), more };
}

type Placed = { line: number; x: number; w: number };

function arrange(widths: number[], gap: number): { lines: number; placed: Placed[] } {
  let [line, x] = [0, 0];
  const placed = widths.map((w): Placed => {
    if (x > 0 && x + w > 100.01) [line, x] = [line + 1, 0];
    const place = { line, x, w };
    x += w + gap;
    return place;
  });
  return { lines: line + 1, placed };
}
