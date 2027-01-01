/**
 * Panggung JOIN dua tabel: baris yang kuncinya sama dihubungkan garis, lalu menyatu menjadi satu baris panjang.
 * Yang tidak punya pasangan masuk kolam. Dibaca dari Trace, fungsi murni. Ukurannya dihitung features/animation/join-stage.tsx.
 */
import type { Cause, Step, Trace, TraceRow } from "@/engine/trace/types";
import { planPool, type PoolPlan } from "./pool";
import { bare, JOINING, nameOf, type Cell, type Moment } from "./process";
import { partsOf, tablesOf, visibleColumns } from "./read";
import { marksOf, type SortedColumn } from "./trays";

export type JoinTable = {
  name: string;
  columns: string[];
  /** Nomor kolom yang dibandingkan di ON. */
  keys: number[];
  /** Nomor kolom yang masih dipakai setelah JOIN. */
  used: number[];
  rows: { key: string; /** Sebutannya, misalnya "Bima" atau "Pesanan 3". */ name: string; cells: Cell[] }[];
};

/** Setengah dari satu baris yang menyatu. Baris yang pasangannya banyak punya beberapa, bertumpuk sampai menyatu. */
export type Half = {
  key: string;
  side: 0 | 1;
  /** Nomor baris di tabelnya, atau null untuk separuh yang isinya NULL. */
  row: number | null;
  /** Yang mewakili barisnya selama bertumpuk. */
  lead: boolean;
  /** Tempatnya setelah menyatu, atau null kalau tidak punya pasangan. */
  joined: number | null;
};

export type Line = {
  key: string;
  /** Nomor baris di tabel kiri dan kanan. */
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
  tables: [JoinTable, JoinTable];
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
  pool: { count: number; wide: PoolPlan; narrow: PoolPlan } | null;
};

const after = ["project", "sort", "limit"];

/** Query dua tabel dengan satu JOIN. WHERE, GROUP BY, tabel ketiga, dan CROSS JOIN belum digambar. */
export const canJoin = (trace: Trace) =>
  trace.coverage === "full"
  && trace.steps.slice(0, 3).map((step) => step.kind).join() === "scan,scan,join"
  && trace.steps[2]!.join!.kind !== "cross"
  && trace.steps[0]!.rowsOut.length > 0 && trace.steps[1]!.rowsOut.length > 0
  && trace.steps.slice(3).every((step) => after.includes(step.kind));

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Sebutan satu baris tabel: "item_pesanan" menjadi "item". */
export const nounOfTable = (table: string) => table.split("_")[0]!;

/** Di tengah kalimat, "Pesanan 3" menjadi "pesanan 3" tetapi "Ayu" tetap "Ayu". */
export const nameInside = (name: string, { name: table }: JoinTable) => {
  const noun = nounOfTable(table);
  return name.startsWith(`${capital(noun)} `) ? noun + name.slice(noun.length) : name;
};

type Options = { cause?: Cause | null; /** Tempat yang dikosongkan untuk baris yang hilang. */ gaps?: number[]; /** Tempat baris yang tidak diminta. */ extra?: number[] };

/** Trace-nya harus lolos canJoin. */
export function joinStageAt(trace: Trace, { step: index, tested, asked }: Moment, { cause = null, gaps = [], extra = [] }: Options = {}): JoinView {
  const [first, second, join] = trace.steps as [Step, Step, Step];
  const keys = join.join!.keys;
  const used = tablesOf(trace).map((table) => visibleColumns(trace, trace.steps.indexOf(join) + 1, table, []));
  const tables: JoinView["tables"] = [tableOf(first.rowsOut, keys.map((key) => key.left), used[0]!), tableOf(second.rowsOut, keys.map((key) => key.right), used[1]!)];
  const phase = index === 0 ? "from" : index > 2 ? "result" : tested === JOINING.first ? "first" : tested === JOINING.lines ? "lines" : "merged";

  const pairs = pairsIn(join.rowsOut, tables);
  const halves = halvesOf(pairs, tables);
  const alone = halves.filter((half) => half.joined === null);
  const question = asked === undefined ? null : findRow(tables, asked);

  const projected = trace.steps.findIndex((step) => step.kind === "project");
  const current = trace.steps[index]!;
  const final = trace.steps[Math.max(index, projected)]!.rowsOut;
  const lost = current.kind === "limit" ? current.rowsIn.filter((row) => current.dropped.some((item) => item.key === row.key)) : [];
  const kept = final.length + gaps.length;
  const free = Array.from({ length: kept }, (_, slot) => slot).filter((slot) => !gaps.includes(slot));
  const results = [...final, ...lost].map((row, place): JoinedResult => {
    const slot = free[place] ?? kept + place - final.length;
    const wanted = place >= final.length && cause?.step === index && cause.missing.includes(row.key);
    return { key: row.key, joined: join.rowsOut.findIndex((item) => item.key === row.key), cells: Object.values(row.cells), slot, problem: wanted ? "missing" : extra.includes(slot) ? "extra" : null, cut: place >= final.length };
  });
  const [sort, limit] = [trace.steps.find((step) => step.kind === "sort"), trace.steps.find((step) => step.kind === "limit")];

  return {
    phase, tables, halves, merged: pairs.length,
    lines: phase === "first" || phase === "lines" ? linesOf(pairs, tables, phase === "first", question, cause?.pairs) : [],
    asked: phase === "lines" ? question : null,
    resultColumns: trace.result.columns, results, filled: kept + lost.length,
    sorted: sort && index >= trace.steps.indexOf(sort) ? marksOf(sort.order ?? []) : [],
    limit: limit ? { text: trace.sql.slice(...limit.sqlRange).replace(/\s+/g, " "), at: current === limit ? kept : null } : null,
    pool: alone.length === 0 ? null : { count: alone.length, ...planPool(alone.map(({ key, side, row }) => ({ key, letters: tables[side].rows[row!]!.name.length, seats: null }))) },
  };
}

function tableOf(rows: TraceRow[], keys: string[], used: string[]): JoinTable {
  const name = rows[0]!.sources[0]!.table;
  const columns = Object.keys(rows[0]!.cells);
  const placesOf = (names: string[]) => names.map((column) => columns.indexOf(column)).filter((at) => at >= 0);
  return {
    name,
    columns: columns.map(bare),
    keys: placesOf(keys),
    used: placesOf(used),
    rows: rows.map((row) => ({ key: row.key, name: capital(nameOf(row).replace(name, nounOfTable(name))), cells: Object.values(row.cells) })),
  };
}

/** Nomor baris kiri dan kanan di tiap baris yang menyatu. Null untuk separuh yang isinya NULL. */
type Pair = [number | null, number | null];

const pairsIn = (joined: TraceRow[], tables: JoinView["tables"]): Pair[] =>
  joined.map((row) => {
    const parts = partsOf(row.key).map(({ part }) => part);
    return tables.map(({ rows }) => rows.findIndex((item) => parts.includes(item.key))).map((at) => (at < 0 ? null : at)) as Pair;
  });

function halvesOf(pairs: Pair[], tables: JoinView["tables"]): Half[] {
  return ([0, 1] as const).flatMap((side) => {
    const blanks = pairs.flatMap((pair, joined): Half[] => (pair[side] === null ? [{ key: `${side} kosong ${joined}`, side, row: null, lead: false, joined }] : []));
    const rows = tables[side].rows.flatMap((_, row): Half[] => {
      const places = pairs.flatMap((pair, joined) => (pair[side] === row ? [joined] : []));
      return (places.length > 0 ? places : [null]).map((joined, copy) => ({ key: `${side} ${row} ${copy}`, side, row, lead: copy === 0, joined }));
    });
    return [...rows, ...blanks];
  });
}

function findRow(tables: JoinView["tables"], key: string): JoinView["asked"] {
  const side = tables[0].rows.some((row) => row.key === key) ? 0 : 1;
  const row = tables[side].rows.findIndex((item) => item.key === key);
  return row < 0 ? null : { side, row };
}

function linesOf(pairs: Pair[], tables: JoinView["tables"], onlyFirst: boolean, asked: JoinView["asked"], compared: Cause["pairs"]): Line[] {
  const [left, right] = tables;
  const wantedOf = (row: number) => compared?.rows.find((item) => item.left === left.rows[row]!.key)?.wanted;
  const isAsked = (from: number, to: number) => asked !== null && (asked.side === 0 ? from : to) === asked.row;
  const written = ({ rows, keys }: JoinTable, row: number) => keys.map((at) => String(rows[row]!.cells[at] ?? "NULL")).join(", ");
  const made = pairs.filter((pair): pair is [number, number] => pair[0] !== null && pair[1] !== null);
  const lines = made.slice(0, onlyFirst ? 1 : undefined).map(([from, to]): Line => {
    // Selama diputar, penilaiannya belum disebut.
    const wrong = asked !== null && wantedOf(from)?.includes(right.rows[to]!.key) === false;
    const reading = onlyFirst || isAsked(from, to);
    return {
      key: `${from} ${to}`, left: from, right: to, kind: wrong ? "wrong" : "right", faded: asked !== null && !reading,
      label: reading && left.keys.length > 0 ? `${written(left, from)} = ${written(right, to)}` : null,
    };
  });
  const missed = asked === null ? [] : left.rows.flatMap((_, from) => (wantedOf(from) ?? []).flatMap((key): Line[] => {
    const to = right.rows.findIndex((row) => row.key === key);
    if (!isAsked(from, to) || made.some(([a, b]) => a === from && b === to)) return [];
    return [{ key: `seharusnya ${from} ${to}`, left: from, right: to, kind: "wanted", faded: false, label: null }];
  }));
  return [...lines, ...missed];
}
