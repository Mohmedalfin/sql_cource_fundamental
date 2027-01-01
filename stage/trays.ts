/**
 * Panggung "Hasilmu" untuk GROUP BY: baris naik ke nampan kelompoknya, notanya terisi, lalu tiap
 * nampan menjadi satu baris hasil. WHERE membuang baris ke kolam sebelum naik, HAVING membuang nampan
 * bersama isinya. Dibaca dari Trace, fungsi murni.
 */
import type { Cause, Reason, Test, Trace } from "@/engine/trace/types";
import { planPool, type PoolPlan } from "./pool";
import { bare, decisive, gateOf, isTest, nameOf, settled, sourceColumns, type Cell, type Gate, type Moment } from "./process";
import { countTitle, shownColumn } from "./summary";

export type TrayPhase = "rows" | "gathered" | "counted" | "result";
type Problem = "missing" | "extra" | null;
type Trial = "waiting" | "testing" | "passed" | "dropped";

export type SeatedRow = {
  key: string; name: string; cells: Cell[]; color: number;
  /** Nomor nampannya, atau null kalau terbuang di WHERE. */
  group: number | null;
  /** Urutannya di atas nampan, dan satu nilai yang tampil di sana. */
  seat: number; shown: Cell;
  /** Tulisannya di kolam: nama pendek, dan isi kolom yang membuatnya terbuang. */
  floats: { name: string; value: Cell | undefined };
  /** Keadaannya di WHERE. "dropped" berarti sudah di kolam. */
  state: Trial;
  problem: Problem;
};
export type Tray = { key: string; name: string; color: number; values: Cell[]; counts: Cell[]; size: number; /** Keadaannya di HAVING. "dropped" berarti sudah di kolam. */ state: Trial; problem: Problem };
/** `cut`: terpotong LIMIT. Yang terpotong bermasalah kalau diminta, yang tersisa kalau tidak diminta. */
export type SummaryRow = { key: string; color: number; cells: Cell[]; slot: number; problem: boolean; cut: boolean };

/** Banyaknya baris ke samping dan ke bawah di atas satu nampan. */
export type Seating = { across: number; lines: number };

/** Tempatnya sudah ditentukan sejak awal, jadi isi kolam tidak pernah bergeser. `open`: kolamnya sudah tampil. Tanpa WHERE, baru saat HAVING. */
export type Pool = { open: boolean; rows: number; trays: number; wide: PoolPlan; narrow: PoolPlan };

/** Kolom hasil yang dipakai ORDER BY. */
export type SortedColumn = { column: number; descending: boolean };

export type TrayView = {
  phase: TrayPhase;
  columns: string[];
  /** Kolom pengelompoknya, lalu hitungan di notanya. */
  by: string[];
  counts: string[];
  /** Kolom yang nilainya tampil di atas nampan. Null berarti nama barisnya. */
  shown: string | null;
  rows: SeatedRow[];
  trays: Tray[];
  /** Kelompok yang tidak punya nampan, karena semua barisnya terbuang di WHERE. */
  vanished: Cell[];
  resultColumns: string[];
  results: SummaryRow[];
  /** Kolom hasil yang dipakai ORDER BY. Kosong sebelum barisnya diurutkan. */
  sorted: SortedColumn[];
  /** Ada sejak langkah pertama, supaya tempatnya bisa disiapkan. `at`: garisnya di atas tempat ini, atau null sebelum memotong. */
  limit: { text: string; at: number | null; cut: number } | null;
  /** Tempat di hasil, termasuk yang kosong karena barisnya hilang atau terpotong. */
  filled: number;
  wide: Seating;
  narrow: Seating;
  /** Null kalau tidak ada yang disaring. */
  pool: Pool | null;
  gate: Gate | null;
  /** Sedang di WHERE atau HAVING, jadi alasannya bisa ditanyakan. */
  askable: "rows" | "trays" | null;
};

/** Nota yang lebih lebar dari ini tidak menyisakan tempat untuk barisnya. */
const MOST_COUNTS = 3;
const kinds = ["scan", "filter", "group", "having", "project", "sort", "limit"];

export const canTray = (trace: Trace) => {
  const group = trace.steps.find((step) => step.kind === "group");
  return trace.coverage === "full"
    && trace.steps.every((step) => kinds.includes(step.kind))
    && trace.steps.filter((step) => step.kind === "scan").length === 1
    && group !== undefined && group.by!.length > 0
    && Object.keys(group.rowsOut[0]?.cells ?? {}).length - group.by!.length <= MOST_COUNTS;
};

type Options = {
  cause?: Cause | null;
  /** Tempat yang dikosongkan untuk baris yang hilang, dan tempat baris yang tidak diminta. Untuk hasil akhir. */
  gaps?: number[];
  extra?: number[];
};

/** Trace-nya harus lolos canTray. */
export function trayStageAt(trace: Trace, moment: Moment, { cause = null, gaps = [], extra = [] }: Options = {}): TrayView {
  const { step: index, tested } = moment;
  const current = trace.steps[index]!;
  const at = trace.steps.findIndex((step) => step.kind === "group");
  const [where, having] = [trace.steps.find((step) => step.kind === "filter"), trace.steps.find((step) => step.kind === "having")];
  const projected = trace.steps.findIndex((step, number) => number > at && step.kind !== "having");
  const { groups, by, rowsOut } = trace.steps[at]!;
  const source = trace.steps[0]!.rowsOut;
  const counts = Object.keys(rowsOut[0]?.cells ?? {}).filter((name) => !by!.includes(name));
  const phase: TrayPhase = index < at ? "rows" : index >= projected ? "result" : index === at && tested === 0 && counts.length > 0 ? "gathered" : "counted";

  // Sebelum langkah penyebabnya selesai, belum ada yang bisa disalahkan.
  const judged = cause !== null && (index > cause.step || (index === cause.step && tested >= settled(trace, index).tested));
  const problemOf = (key: string): Problem => (!judged ? null : cause.missing.includes(key) ? "missing" : cause.extra.includes(key) ? "extra" : null);
  const trialOf = (step: typeof where, key: string): Trial => {
    const number = step?.rowsIn.findIndex((row) => row.key === key) ?? -1;
    if (number < 0 || index < trace.steps.indexOf(step!)) return "waiting";
    if (current === step && number >= tested) return number === tested ? "testing" : "waiting";
    return step!.dropped.some((item) => item.key === key) ? "dropped" : "passed";
  };

  const first = by![0]!;
  const known = source.some((row) => first in row.cells);
  const color = groupColors(known ? source.map((row) => row.cells[first]) : rowsOut.map((row) => row.cells[first]));
  const trays = rowsOut.map((row, number): Tray => {
    const values = by!.map((name) => row.cells[name]);
    return {
      key: row.key, name: trayName(by!.map(bare), values), color: color(row.cells[first]), values,
      counts: counts.map((name) => row.cells[name]),
      size: groups![number]!.members.length,
      state: trialOf(having, row.key),
      problem: phase === "counted" ? problemOf(row.key) : null,
    };
  });

  const columns = sourceColumns(source);
  const shown = shownColumn(columns, counts);
  const rows = source.map((row, number): SeatedRow => {
    const group = groups!.findIndex((item) => item.members.includes(row.key));
    const cells = Object.values(row.cells);
    return {
      key: row.key, name: nameOf(row), cells, color: known ? color(row.cells[first]) : trays[group]?.color ?? number,
      group: group < 0 ? null : group,
      seat: Math.max(0, groups![group]?.members.indexOf(row.key) ?? 0),
      shown: shown === null ? nameOf(row) : cells[columns.indexOf(shown)],
      floats: floating(columns, cells, nameOf(row), where?.tests?.[row.key] ?? []),
      state: trialOf(where, row.key),
      problem: phase === "result" ? null : problemOf(row.key),
    };
  });

  const [sort, limit] = [trace.steps.find((step) => step.kind === "sort"), trace.steps.find((step) => step.kind === "limit")];
  const final = trace.steps[Math.max(index, projected)]!.rowsOut;
  const lost = current === limit ? limit.rowsIn.filter((row) => limit.dropped.some((item) => item.key === row.key)) : [];
  const kept = final.length + gaps.length;
  const free = Array.from({ length: kept }, (_, slot) => slot).filter((slot) => !gaps.includes(slot));
  const results = [...final, ...lost].map((row, place): SummaryRow => {
    const slot = free[place] ?? kept + place - final.length;
    return {
      key: row.key,
      color: trays.find((tray) => tray.key === row.key)!.color,
      cells: Object.values(row.cells),
      slot,
      problem: extra.includes(slot) || (current === limit && problemOf(row.key) !== null),
      cut: place >= final.length,
    };
  });

  const [cutRows, cutTrays] = [rows, trays].map((items) => items.filter((item) => item.state === "dropped").length) as [number, number];
  const nameIn = (key: string) => [...rows, ...trays].find((item) => item.key === key)!.name;
  return {
    phase, columns, by: by!.map(bare), counts: counts.map(countTitle), shown, rows, trays,
    vanished: known && by!.length === 1 ? [...new Set(source.map((row) => row.cells[first]))].filter((value) => !trays.some((tray) => tray.values[0] === value)) : [],
    resultColumns: trace.result.columns, results, filled: kept + lost.length,
    sorted: sort && index >= trace.steps.indexOf(sort) ? marksOf(sort.order ?? []) : [],
    limit: limit ? { text: trace.sql.slice(...limit.sqlRange).replace(/\s+/g, " "), at: current === limit ? kept : null, cut: limit.dropped.length } : null,
    ...seating(trays, rows, counts.length),
    pool: where || having ? { open: where !== undefined || index >= trace.steps.indexOf(having!), rows: cutRows, trays: cutTrays, ...planPool(floatersOf(trace, rows, trays, cause)) } : null,
    gate: gateOf(current, moment, cause, nameIn),
    askable: !isTest(current) ? null : current === where ? "rows" : "trays",
  };
}

/** Satu kolom ditandai sekali. Urutan yang kolomnya tidak ditampilkan tidak punya tanda. */
export const marksOf = (order: NonNullable<Trace["steps"][number]["order"]>): SortedColumn[] =>
  order.flatMap(({ column, descending }, place) => (column === null || order.findIndex((item) => item.column === column) < place ? [] : [{ column, descending }]));

/** Semua yang akan masuk kolam sampai query selesai. Yang salah dibuang mendapat tempat lebih dulu. */
function floatersOf(trace: Trace, rows: SeatedRow[], trays: Tray[], cause: Cause | null) {
  const keys = trace.steps.flatMap((step) => (isTest(step) ? step.dropped.map((item) => item.key) : []));
  const wrong = (key: string) => Number(cause?.missing.includes(key) ?? false);
  return [...keys].sort((a, b) => wrong(b) - wrong(a)).map((key) => {
    const tray = trays.find((item) => item.key === key);
    if (tray) return { key, letters: labelOf(tray.values).length, seats: tray.size };
    const { name, value } = rows.find((row) => row.key === key)!.floats;
    return { key, letters: name.length + (value === undefined ? 0 : 3 + written(value).length), seats: null };
  });
}

const written = (value: Cell) => (isNumber(value) ? value.replace(/\B(?=(\d{3})+$)/g, ".") : String(value ?? "NULL"));
const labelOf = (values: Cell[]) => values.map((value) => String(value ?? "NULL")).join(" · ");

/** Nampan dari pelanggan_id 4 disebut "pelanggan 4". */
const trayName = (by: string[], values: Cell[]) => `${by.length === 1 ? by[0]!.replace(/_id$/i, "") : "nampan"} ${labelOf(values)}`;

/** "10 · qris": nomornya, lalu isi kolom yang diuji. Baris yang punya nama cukup disebut namanya. */
function floating(columns: string[], cells: Cell[], name: string, tests: Test[]): SeatedRow["floats"] {
  if (columns.includes("nama")) return { name, value: undefined };
  const reason = subjectOf(decisive(tests)?.reason);
  if (!reason || reason.column === columns[0]) return { name, value: undefined };
  const value = reason.left === "NULL" ? null : /^'.*'$/s.test(reason.left) ? reason.left.slice(1, -1).replaceAll("''", "'") : reason.left;
  return { name: String(cells[0] ?? "NULL"), value };
}

function subjectOf(reason: Reason | undefined): Extract<Reason, { left: string }> | undefined {
  if (!reason || "left" in reason) return reason;
  if (reason.kind === "not") return subjectOf(reason.part.reason);
  return reason.parts.map((part) => subjectOf(part.reason)).find(Boolean);
}

/** Warna nampan menurut kolom pengelompok pertamanya, jadi satu tanggal berwarna sama di semua layar. NULL paling akhir. */
export function groupColors(values: Cell[]): (value: Cell) => number {
  const known = [...new Set(values)].sort(inOrder);
  return (value) => palette[Math.max(0, known.indexOf(value)) % palette.length]!;
}

/** Nomor warna yang bersebelahannya mudah dibedakan. */
const palette = [0, 4, 1, 3, 2, 5];

const isNumber = (value: Cell): value is string => typeof value === "string" && /^-?\d+(\.\d+)?$/.test(value);

export function inOrder(a: Cell, b: Cell): number {
  if (a === null || b === null) return Number(a === null) - Number(b === null);
  if (isNumber(a) && isNumber(b)) return Number(a) - Number(b);
  return String(a) < String(b) ? -1 : a === b ? 0 : 1;
}

/** Dipakai juga oleh "coba sendiri", yang tidak punya Trace. */
export function seating(trays: Pick<Tray, "size">[], rows: Pick<SeatedRow, "shown">[], counts: number): { wide: Seating; narrow: Seating } {
  const longest = Math.max(1, ...trays.map((tray) => tray.size));
  const written = rows.some(({ shown }) => shown !== null && !isNumber(shown));
  const arranged = (across: number): Seating => ({ across, lines: Math.ceil(longest / across) });
  return { wide: arranged(acrossOf(trays.length, longest, written || counts > 1 ? 2 : 3)), narrow: arranged(written || longest <= 2 ? 2 : 4) };
}

/** Nampan yang sedikit lebih tinggi, jadi barisnya bisa bersusun. */
function acrossOf(trays: number, longest: number, least: number): number {
  if (trays === 1) return longest > 9 ? 4 : 3;
  if (trays <= 3 && longest > 2) return Math.max(2, Math.ceil(longest / 2));
  return Math.max(least, longest > 6 ? Math.ceil(longest / 2) : longest);
}
