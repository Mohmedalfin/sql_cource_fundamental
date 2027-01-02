/** Kolom yang muat saat dua sisi berdampingan, dan setelah barisnya menyatu. Yang tidak muat disembunyikan, kuncinya selalu tampil. */
import type { SqlValue } from "@/engine/database";
import type { JoinSide, JoinTable } from "@/stage/join";
import { columnTracks, formatCell } from "./table-rows";

/** Ukuran dalam piksel. `room`: lebar untuk semua tabelnya. `head`: tempat kepala di baris yang sudah menyatu. `longest`: huruf terbanyak di satu kolom, sisanya dipotong. */
type Measures = { letter: number; gap: number; edges: number; tag: number; tagEdges: number; head: number; longest: number; room: { apart: number; merged: number } };
const wide: Measures = { letter: 9.6, gap: 12, edges: 30, tag: 9.65, tagEdges: 26, head: 38, longest: 20, room: { apart: 585, merged: 660 } };
const narrow: Measures = { letter: 8.4, gap: 12, edges: 22, tag: 8.45, tagEdges: 26, head: 0, longest: 10, room: { apart: 274, merged: 338 } };

/** Tabel yang semua kolomnya tersembunyi tinggal selebar ini, hanya warnanya. */
const STRIP = 18;

/** `short`: labelnya tinggal nama pendek. */
type Fitted = { shown: number[]; width: number; tracks: string; short: boolean };
export type TableColumns = { numeric: boolean[]; wide: Fitted; narrow: Fitted };

/** Satu tabel di panggung, dengan sisinya. */
type Placed = { table: JoinTable; side: 0 | 1; numeric: boolean[]; letters: number[] };
/** `required`: tanpa kolom ini barisnya sulit dikenali. `always`: tetap tampil walau tidak muat. */
type Wish = { place: number; at: number; required: boolean; always: boolean };

/** `state`: satu tabel memakai seluruh panggung (alone), kedua sisi berdampingan (apart), atau barisnya sudah menyatu (merged). `blanks`: sisi yang punya separuh baris berisi NULL. Hasilnya satu per tabel, dari kiri. */
export function joinColumns(sides: [JoinSide, JoinSide], state: "alone" | "apart" | "merged", blanks: [boolean, boolean] = [false, false]): TableColumns[] {
  const placed = ([0, 1] as const).flatMap((side) => sides[side].tables.map((table, part): Placed => {
    const { rows } = sides[side];
    const values = rows.flatMap((row) => (row.cells[part] ? [row.cells[part] as SqlValue[]] : []));
    const { numeric } = columnTracks(table.columns.map((name) => ({ name })), values);
    const shortest = blanks[side] || values.length < rows.length ? "NULL".length : 0;
    return { table, side, numeric, letters: table.columns.map((name, at) => Math.max(name.length, shortest, ...values.map((cells) => formatCell(cells[at]!, numeric[at]!).length))) };
  }));
  const many = placed.length > 2;
  const wishes = many ? chainWishes(placed, state) : pairWishes(placed);

  const fit = (size: Measures): Fitted[] => {
    const lettersOf = (place: number, at: number) => Math.min(state === "alone" ? Infinity : size.longest, placed[place]!.letters[at]!);
    const labelOf = ({ name, alias }: JoinTable, short: boolean) => (short ? alias ?? "" : alias ? `${name} ${alias}` : name).length;
    const widthOf = (place: number, columns: number[], short: boolean) => {
      const head = place === 0 && state === "merged" ? size.head : 0;
      if (columns.length === 0) return STRIP + head;
      const content = columns.reduce((sum, at) => sum + lettersOf(place, at) * size.letter, 0) + Math.max(0, columns.length - 1) * size.gap + size.edges;
      return Math.round(Math.max(content, labelOf(placed[place]!.table, short) * size.tag + size.tagEdges) + head);
    };
    const room = state === "alone" ? Infinity : size.room[state];
    const columnsOf = (chosen: Wish[], place: number) => chosen.filter((wish) => wish.place === place).map((wish) => wish.at);
    const total = (chosen: Wish[], short: boolean[]) => placed.reduce((sum, _, place) => sum + widthOf(place, columnsOf(chosen, place), short[place]!), 0);

    // Labelnya dipendekkan kalau tidak ada tempat: yang sudah menyatu dulu, baru yang baru datang.
    const required = wishes.filter((wish) => wish.required);
    const labels = [placed.map(() => false), ...(many ? [placed.map(({ side }) => side === 0), placed.map(() => true)] : [])];
    const short = labels.find((item) => total(required, item) <= room) ?? labels.at(-1)!;
    const chosen: Wish[] = [];
    for (const wish of wishes) {
      chosen.push(wish);
      if (!wish.always && total(chosen, short) > room) chosen.pop();
    }
    return placed.map((_, place): Fitted => {
      const shown = columnsOf(chosen, place).sort((a, b) => a - b);
      return {
        shown, short: short[place]!, width: widthOf(place, shown, short[place]!),
        tracks: shown.map((at) => `minmax(${Math.ceil(lettersOf(place, at) * size.letter)}px, ${lettersOf(place, at)}fr)`).join(" "),
      };
    });
  };
  const [large, small] = [fit(wide), fit(narrow)];
  return placed.map(({ numeric }, place) => ({ numeric, wide: large[place]!, narrow: small[place]! }));
}

type Pick = (item: Placed) => number[];
const keys: Pick = ({ table }) => table.keys;
const named: Pick = ({ table }) => table.columns.flatMap((name, at) => (name === "nama" ? [at] : []));
const used: Pick = ({ table }) => table.used;

/** Kolom yang diinginkan, menurut urutan kelompoknya. Yang sudah disebut tidak diulang. */
function ranked(placed: Placed[], groups: { pick: Pick; required?: boolean; always?: boolean }[]): Wish[] {
  const listed = groups.flatMap(({ pick, required = false, always = false }) => placed.flatMap((item, place) => pick(item).map((at) => ({ place, at, required, always }))));
  return listed.filter((wish, index) => listed.findIndex((other) => other.place === wish.place && other.at === wish.at) === index);
}

/** Dua tabel. Kunci dulu, lalu yang membuat barisnya dikenali (kolom pertama dan namanya), lalu yang dipakai setelah JOIN, lalu sisanya. */
const pairWishes = (placed: Placed[]) =>
  ranked(placed, [{ pick: keys, always: true }, { pick: () => [0] }, { pick: named }, { pick: used }, { pick: ({ table }) => table.columns.map((_, at) => at) }]);

/** Tiga tabel atau lebih. Hanya yang masih dipakai: kunci yang sudah selesai tugasnya tidak ditulis lagi. */
function chainWishes(placed: Placed[], state: "alone" | "apart" | "merged"): Wish[] {
  const first: Pick = ({ table, side }) => (side === 0 ? table.used.slice(0, 1) : []);
  const usedName: Pick = (item) => named(item).filter((at) => item.table.used.includes(at));
  const arriving = (pick: Pick): Pick => (item) => (item.side === 1 ? pick(item) : []);
  if (state === "merged") return ranked(placed, [{ pick: usedName, required: true }, { pick: (item) => item.table.used.slice(0, 1), required: true }, { pick: used }, { pick: keys }]);
  return ranked(placed, [
    { pick: keys, required: true, always: true }, { pick: arriving(named), required: true }, { pick: usedName, required: true }, { pick: first, required: true },
    { pick: used }, { pick: arriving(() => [0]) },
  ]);
}
