/**
 * Panggung JOIN: baris yang kuncinya sama dihubungkan garis, lalu menyatu menjadi satu baris panjang. Di JOIN berikutnya,
 * baris panjang itu menunggu di kiri dan satu tabel lagi datang di kanan. Yang tidak punya pasangan masuk kolam. Dibaca dari Trace, fungsi murni. Ukurannya dihitung features/animation/join-stage.tsx.
 */
import type { Cause, Trace, TraceRow } from "@/engine/trace/types";
import { planPool, type PoolPlan } from "./pool";
import { bare, JOINING, type Cell, type Moment } from "./process";
import { mentionedColumns, partsOf, tablesOf, type Table } from "./read";
import { marksOf, type SortedColumn } from "./trays";

export type JoinTable = {
  name: string;
  /** Nama pendeknya di query ini, atau null kalau tidak diberi. */
  alias: string | null;
  columns: string[];
  /** Nomor kolom yang dibandingkan di ON. */
  keys: number[];
  /** Nomor kolom yang masih dipakai setelah JOIN ini. Paling tidak satu. */
  used: number[];
};

/** Yang dipertemukan sebuah JOIN. Kiri: baris yang sudah menyatu sejauh ini. Kanan: tabel yang baru datang. */
export type JoinSide = {
  tables: JoinTable[];
  /** Nomor tabel yang memegang kuncinya, jadi barisnya disebut dengan nama dari tabel ini. */
  holder: number;
  rows: JoinRow[];
};

/** `name`: sebutannya, misalnya "Bima" atau "Pesanan 3". `cells`: isi tiap tabelnya, atau null untuk bagian yang isinya NULL. */
export type JoinRow = { key: string; name: string; cells: (Cell[] | null)[] };

/** Setengah dari satu baris yang menyatu. Baris yang pasangannya banyak punya beberapa, bertumpuk sampai menyatu. */
export type Half = {
  key: string;
  side: 0 | 1;
  /** Nomor baris di sisinya, atau null untuk separuh yang isinya NULL. */
  row: number | null;
  /** Yang mewakili barisnya selama bertumpuk. */
  lead: boolean;
  /** Tempatnya setelah menyatu, atau null kalau tidak punya pasangan. */
  joined: number | null;
  /** Tanda pengenal bagian tiap tabelnya. Tetap sama di JOIN berikutnya, jadi barisnya berpindah, bukan diganti. */
  pieces: string[];
};

export type Line = {
  key: string;
  /** Nomor baris di sisi kiri dan kanan. */
  left: number;
  right: number;
  /** wrong: pasangannya keliru. wanted: seharusnya ada, tetapi tidak dibuat. */
  kind: "right" | "wrong" | "wanted";
  /** faded: bukan baris yang sedang dibaca. */
  faded: boolean;
  /** Nilai kedua kuncinya, misalnya "2 = 2". Hanya untuk garis yang sedang dibaca. */
  label: string | null;
};

/** `joined`: nomor baris yang menyatu. `cut`: terpotong LIMIT. */
export type JoinedResult = { key: string; joined: number; cells: Cell[]; slot: number; problem: "extra" | "missing" | null; cut: boolean };

export type JoinView = {
  phase: "from" | "first" | "lines" | "merged" | "result";
  sides: [JoinSide, JoinSide];
  halves: Half[];
  /** Banyaknya baris yang menyatu. */
  merged: number;
  lines: Line[];
  /** Baris yang sedang dibaca, dengan sisi dan nomornya. */
  asked: { side: 0 | 1; row: number } | null;
  resultColumns: string[];
  results: JoinedResult[];
  /** Tempat di hasil, termasuk yang kosong karena barisnya hilang atau terpotong. */
  filled: number;
  sorted: SortedColumn[];
  limit: { text: string; at: number | null } | null;
  /** Yang tidak punya pasangan. Kuncinya sama dengan kunci `halves`. */
  pool: Pool | null;
  /** Ukuran terbesar di semua JOIN, supaya tinggi panggungnya sama di semua langkah. */
  most: { rows: number; merged: number; pool: number };
};

type Pool = { count: number; wide: PoolPlan; narrow: PoolPlan };

const after = ["project", "sort", "limit"];

/** Query dengan satu JOIN atau lebih, tanpa CROSS JOIN. WHERE dan GROUP BY setelahnya belum digambar. */
export const canJoin = (trace: Trace) => {
  const last = trace.steps.map((step) => step.kind).lastIndexOf("join");
  const scans = trace.steps.filter((step) => step.kind === "scan");
  return trace.coverage === "full"
    && last > 0
    && trace.steps.slice(0, last + 1).every((step, index) => step.kind === (index > 0 && index % 2 === 0 ? "join" : "scan") && step.join?.kind !== "cross")
    && scans.every((step) => step.rowsOut.length > 0)
    && trace.steps.slice(last + 1).every((step) => after.includes(step.kind));
};

export const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Sebutan satu baris tabel: "item_pesanan" menjadi "item". */
export const nounOfTable = (table: string) => table.split("_")[0]!;

/** Sebutan baris di satu sisi. Kalau dua baris bernama sama, yang dihitung barisnya. */
export const nounOf = ({ tables, holder, rows }: JoinSide) =>
  tables.length > 1 && new Set(rows.map((row) => row.name)).size < rows.length ? "baris" : nounOfTable(tables[holder]!.name);

/** Di tengah kalimat, "Pesanan 3" menjadi "pesanan 3" tetapi "Ayu" tetap "Ayu". */
export const nameInside = (name: string, { tables }: JoinSide) => {
  const noun = tables.map((table) => nounOfTable(table.name)).find((word) => name.startsWith(`${capital(word)} `));
  return noun ? noun + name.slice(noun.length) : name;
};

type Options = { cause?: Cause | null; /** Tempat yang dikosongkan untuk baris yang hilang. */ gaps?: number[]; /** Tempat baris yang tidak diminta. */ extra?: number[] };

/** Trace-nya harus lolos canJoin. */
export function joinStageAt(trace: Trace, { step: index, tested, asked }: Moment, { cause = null, gaps = [], extra = [] }: Options = {}): JoinView {
  const meetings = meetingsIn(trace);
  const last = meetings.at(-1)!;
  const { step: join, sides, pairs, halves, pool } = meetings.find((meeting) => index <= meeting.step) ?? last;
  const phase = index === 0 ? "from" : index > last.step ? "result" : tested === JOINING.first ? "first" : tested === JOINING.lines ? "lines" : "merged";
  const question = asked === undefined ? null : findRow(sides, asked);
  const { rowsOut } = trace.steps[last.step]!;

  const projected = trace.steps.findIndex((step) => step.kind === "project");
  const current = trace.steps[index]!;
  const final = trace.steps[Math.max(index, projected)]!.rowsOut;
  const lost = current.kind === "limit" ? current.rowsIn.filter((row) => current.dropped.some((item) => item.key === row.key)) : [];
  const kept = final.length + gaps.length;
  const free = Array.from({ length: kept }, (_, slot) => slot).filter((slot) => !gaps.includes(slot));
  const results = [...final, ...lost].map((row, place): JoinedResult => {
    const slot = free[place] ?? kept + place - final.length;
    const wanted = place >= final.length && cause?.step === index && cause.missing.includes(row.key);
    return { key: row.key, joined: rowsOut.findIndex((item) => item.key === row.key), cells: Object.values(row.cells), slot, problem: wanted ? "missing" : extra.includes(slot) ? "extra" : null, cut: place >= final.length };
  });
  const [sort, limit] = [trace.steps.find((step) => step.kind === "sort"), trace.steps.find((step) => step.kind === "limit")];

  return {
    phase, sides, halves, merged: pairs.length,
    lines: phase === "first" || phase === "lines" ? linesOf(pairs, sides, phase === "first", question, cause?.step === join ? cause.pairs : undefined) : [],
    asked: phase === "lines" ? question : null,
    resultColumns: trace.result.columns, results, filled: kept + lost.length,
    sorted: sort && index >= trace.steps.indexOf(sort) ? marksOf(sort.order ?? []) : [],
    limit: limit ? { text: trace.sql.slice(...limit.sqlRange).replace(/\s+/g, " "), at: current === limit ? kept : null } : null,
    pool,
    most: {
      rows: Math.max(...meetings.flatMap((meeting) => meeting.sides.map((side) => side.rows.length))),
      merged: Math.max(...meetings.map((meeting) => meeting.pairs.length)),
      pool: Math.max(...meetings.map((meeting) => meeting.pool?.narrow.height ?? 0)),
    },
  };
}

/** Satu JOIN: nomor langkahnya, dua sisi yang bertemu, dan hasilnya. */
type Meeting = { step: number; sides: JoinView["sides"]; pairs: Pair[]; halves: Half[]; pool: Pool | null };

function meetingsIn(trace: Trace): Meeting[] {
  const tables = tablesOf(trace);
  let pieces = trace.steps[0]!.rowsOut.map((_, row) => [pieceOf(0, row)]);
  return trace.steps.flatMap(({ kind, join, rowsOut }, step): Meeting[] => {
    if (kind !== "join") return [];
    const arriving = step / 2;
    const placed = (from: number, to: number, keys: string[]) => tables.slice(from, to).map((table) => tableOf(trace, step, table, keys));
    const left = sideOf(placed(0, arriving, join!.keys.map((key) => key.left)), tables, trace.steps[step === 2 ? 0 : step - 2]!.rowsOut);
    const right = sideOf(placed(arriving, arriving + 1, join!.keys.map((key) => key.right)), tables.slice(arriving), trace.steps[step - 1]!.rowsOut);
    const sides: JoinView["sides"] = [left, right];
    const pairs = pairsIn(rowsOut, sides, tables[arriving]!.alias);
    const halves = halvesOf(pairs, sides, [pieces, right.rows.map((_, row) => [pieceOf(arriving, row)])], arriving);
    // Urutan baris yang menyatu menjadi urutan baris kiri di JOIN berikutnya.
    const halfAt = new Map(halves.map((half) => [`${half.side} ${half.joined}`, half.pieces]));
    pieces = pairs.map((_, joined) => [...halfAt.get(`0 ${joined}`)!, ...halfAt.get(`1 ${joined}`)!]);
    return [{ step, sides, pairs, halves, pool: poolOf(halves, sides) }];
  });
}

const pieceOf = (table: number, row: number) => `${table}.${row}`;

function poolOf(halves: Half[], sides: JoinView["sides"]): Pool | null {
  const alone = halves.filter((half) => half.joined === null);
  return alone.length === 0 ? null : { count: alone.length, ...planPool(alone.map(({ key, side, row }) => ({ key, letters: sides[side].rows[row!]!.name.length, seats: null }))) };
}

function tableOf(trace: Trace, step: number, { alias, name, columns }: Table, keys: string[]): JoinTable {
  const placesOf = (names: string[]) => names.map((column) => columns.indexOf(column)).filter((at) => at >= 0);
  const own = placesOf(keys);
  const used = placesOf(mentionedColumns(trace, step + 1, { alias, name, columns }));
  return { name, alias: alias === name ? null : alias, columns: columns.map(bare), keys: own, used: used.length > 0 ? used : own.length > 0 ? own : [0] };
}

/** `known`: tabel yang sama, dengan nama kolom seperti di `cells`. */
function sideOf(tables: JoinTable[], known: Table[], rows: TraceRow[]): JoinSide {
  const holder = Math.max(0, tables.findIndex((table) => table.keys.length > 0));
  return {
    tables, holder,
    rows: rows.map((row) => {
      const present = new Set(partsOf(row.key).map(({ alias }) => alias));
      const cells = tables.map((_, at) => (present.has(known[at]!.alias) ? known[at]!.columns.map((column) => row.cells[column]) : null));
      const named = cells[holder] ? holder : cells.findIndex((part) => part !== null);
      return { key: row.key, name: nameOfPart(tables[named]!, cells[named]!), cells };
    }),
  };
}

function nameOfPart({ name, columns }: JoinTable, cells: Cell[]): string {
  const own = cells[columns.indexOf("nama")];
  return own ? String(own) : `${capital(nounOfTable(name))} ${cells[0] ?? ""}`.trim();
}

/** Nomor baris kiri dan kanan di tiap baris yang menyatu. Null untuk separuh yang isinya NULL. */
type Pair = [number | null, number | null];

function pairsIn(joined: TraceRow[], sides: JoinView["sides"], arriving: string): Pair[] {
  const [lefts, rights] = sides.map(({ rows }) => new Map(rows.map((row, at) => [row.key, at]))) as [Map<string, number>, Map<string, number>];
  return joined.map(({ key }) => {
    const parts = partsOf(key);
    const keyOf = (isRight: boolean) => parts.filter(({ alias }) => (alias === arriving) === isRight).map(({ part }) => part).join("|");
    return [lefts.get(keyOf(false)) ?? null, rights.get(keyOf(true)) ?? null];
  });
}

/** `known`: tanda pengenal bagian tiap baris di kedua sisi. Yang tersalin mendapat tambahan `join`. */
function halvesOf(pairs: Pair[], sides: JoinView["sides"], known: [string[][], string[][]], join: number): Half[] {
  return ([0, 1] as const).flatMap((side) => {
    const blanks = pairs.flatMap((pair, joined): Half[] => (pair[side] === null
      ? [{ key: `${side} kosong ${joined}`, side, row: null, lead: false, joined, pieces: sides[side].tables.map((_, at) => `${side === 0 ? at : join}.kosong ${join}.${joined}`) }]
      : []));
    const rows = sides[side].rows.flatMap((_, row): Half[] => {
      const places = pairs.flatMap((pair, joined) => (pair[side] === row ? [joined] : []));
      return (places.length > 0 ? places : [null]).map((joined, copy) => ({
        key: `${side} ${row} ${copy}`, side, row, lead: copy === 0, joined,
        pieces: known[side][row]!.map((piece) => (copy === 0 ? piece : `${piece} ${join}.${copy}`)),
      }));
    });
    return [...rows, ...blanks];
  });
}

function findRow(sides: JoinView["sides"], key: string): JoinView["asked"] {
  const side = sides[0].rows.some((row) => row.key === key) ? 0 : 1;
  const row = sides[side].rows.findIndex((item) => item.key === key);
  return row < 0 ? null : { side, row };
}

function linesOf(pairs: Pair[], sides: JoinView["sides"], onlyFirst: boolean, asked: JoinView["asked"], compared: Cause["pairs"]): Line[] {
  const [left, right] = sides;
  const wantedOf = (row: number) => compared?.rows.find((item) => item.left === left.rows[row]!.key)?.wanted;
  const isAsked = (from: number, to: number) => asked !== null && (asked.side === 0 ? from : to) === asked.row;
  const written = ({ tables, rows }: JoinSide, row: number) => tables.flatMap(({ keys }, part) => keys.map((at) => String(rows[row]!.cells[part]?.[at] ?? "NULL"))).join(", ");
  const made = pairs.filter((pair): pair is [number, number] => pair[0] !== null && pair[1] !== null);
  const lines = made.slice(0, onlyFirst ? 1 : undefined).map(([from, to]): Line => {
    // Selama diputar, penilaiannya belum disebut.
    const wrong = asked !== null && wantedOf(from)?.includes(right.rows[to]!.key) === false;
    const reading = onlyFirst || isAsked(from, to);
    return {
      key: `${from} ${to}`, left: from, right: to, kind: wrong ? "wrong" : "right", faded: asked !== null && !reading,
      label: reading && left.tables[left.holder]!.keys.length > 0 ? `${written(left, from)} = ${written(right, to)}` : null,
    };
  });
  const missed = asked === null ? [] : left.rows.flatMap((_, from) => (wantedOf(from) ?? []).flatMap((key): Line[] => {
    const to = right.rows.findIndex((row) => row.key === key);
    if (!isAsked(from, to) || made.some(([a, b]) => a === from && b === to)) return [];
    return [{ key: `seharusnya ${from} ${to}`, left: from, right: to, kind: "wanted", faded: false, label: null }];
  }));
  return [...lines, ...missed];
}
