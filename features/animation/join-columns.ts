/** Kolom yang muat saat dua tabel berdampingan, dan setelah barisnya menyatu. Yang tidak muat disembunyikan, kuncinya selalu tampil. */
import type { SqlValue } from "@/engine/database";
import type { JoinTable } from "@/stage/join";
import { columnTracks, formatCell } from "./table-rows";

/** Ukuran dalam piksel. `room`: lebar untuk kedua tabelnya. `head`: tempat kepala di baris yang sudah menyatu. `longest`: huruf terbanyak di satu kolom, sisanya dipotong. */
type Measures = { letter: number; gap: number; edges: number; tag: number; tagEdges: number; head: number; longest: number; room: { apart: number; merged: number } };
const wide: Measures = { letter: 9.6, gap: 12, edges: 30, tag: 9.65, tagEdges: 26, head: 38, longest: 20, room: { apart: 585, merged: 660 } };
const narrow: Measures = { letter: 8.4, gap: 12, edges: 22, tag: 8.45, tagEdges: 26, head: 0, longest: 10, room: { apart: 274, merged: 338 } };

export type SideColumns = {
  numeric: boolean[];
  /** Nomor kolom yang tampil, lebar yang dibutuhkan, dan pembagiannya. */
  wide: Fitted;
  narrow: Fitted;
};
type Fitted = { shown: number[]; width: number; tracks: string };

/** `state`: satu tabel memakai seluruh panggung (alone), kedua tabel berdampingan (apart), atau barisnya sudah menyatu (merged). `blanks`: tabel yang punya separuh baris berisi NULL. */
export function joinColumns(tables: [JoinTable, JoinTable], state: "alone" | "apart" | "merged", blanks: boolean[] = []): [SideColumns, SideColumns] {
  const sides = tables.map((table, side) => {
    const values = table.rows.map((row) => row.cells as SqlValue[]);
    const { numeric } = columnTracks(table.columns.map((name) => ({ name })), values);
    return { table, numeric, letters: table.columns.map((name, at) => Math.max(name.length, blanks[side] ? "NULL".length : 0, ...values.map((cells) => formatCell(cells[at]!, numeric[at]!).length))) };
  });
  const order = priorities(tables);

  const fit = (size: Measures) => {
    const lettersOf = (side: number, at: number) => Math.min(state === "alone" ? Infinity : size.longest, sides[side]!.letters[at]!);
    const shown: [number[], number[]] = [[], []];
    const widthOf = (side: number, columns: number[]) => {
      const { table } = sides[side]!;
      const content = columns.reduce((sum, at) => sum + lettersOf(side, at) * size.letter, 0) + Math.max(0, columns.length - 1) * size.gap + size.edges;
      return Math.round(Math.max(content, table.name.length * size.tag + size.tagEdges) + (side === 0 && state === "merged" ? size.head : 0));
    };
    const total = () => widthOf(0, shown[0]) + widthOf(1, shown[1]);
    for (const { side, at, always } of order) {
      shown[side]!.push(at);
      if (!always && state !== "alone" && total() > size.room[state]) shown[side]!.pop();
    }
    return shown.map((columns, side): Fitted => {
      const sorted = [...columns].sort((a, b) => a - b);
      return {
        shown: sorted,
        width: widthOf(side, sorted),
        tracks: sorted.map((at) => `minmax(${Math.ceil(lettersOf(side, at) * size.letter)}px, ${lettersOf(side, at)}fr)`).join(" "),
      };
    });
  };
  const [large, small] = [fit(wide), fit(narrow)];
  return [0, 1].map((side) => ({ numeric: sides[side]!.numeric, wide: large[side]!, narrow: small[side]! })) as [SideColumns, SideColumns];
}

/** Kunci dulu, lalu yang membuat barisnya dikenali (kolom pertama dan namanya), lalu yang dipakai setelah JOIN, lalu sisanya. */
function priorities(tables: [JoinTable, JoinTable]) {
  const groups = [(table: JoinTable) => table.keys, () => [0], (table: JoinTable) => table.columns.flatMap((name, at) => (name === "nama" ? [at] : [])), (table: JoinTable) => table.used, (table: JoinTable) => table.columns.map((_, at) => at)];
  const listed = groups.flatMap((pick, rank) => tables.flatMap((table, side) => pick(table).map((at) => ({ side: side as 0 | 1, at, always: rank === 0 }))));
  return listed.filter((item, index) => listed.findIndex((other) => other.side === item.side && other.at === item.at) === index);
}
