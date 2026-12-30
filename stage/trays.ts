/**
 * Panggung "Hasilmu" untuk GROUP BY: baris naik ke nampan kelompoknya, notanya terisi, lalu tiap
 * nampan menjadi satu baris hasil. Dibaca dari Trace, fungsi murni.
 */
import type { Cause, Trace } from "../engine/trace/types";
import { bare, nameOf, sourceColumns, type Cell, type Moment } from "./process";

export type TrayPhase = "rows" | "gathered" | "counted" | "result";

/** `group`: nomor nampannya. `seat`: urutannya di atas nampan. `shown`: satu nilai yang tampil di sana. */
export type SeatedRow = { key: string; name: string; cells: Cell[]; color: number; group: number; seat: number; shown: Cell };
export type Tray = { key: string; color: number; values: Cell[]; counts: Cell[]; size: number; problem: boolean };
export type SummaryRow = { key: string; color: number; cells: Cell[]; slot: number; problem: boolean };

/** Banyaknya baris ke samping dan ke bawah di atas satu nampan. */
export type Seating = { across: number; lines: number };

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
  resultColumns: string[];
  results: SummaryRow[];
  /** Tempat di hasil, termasuk yang kosong karena barisnya hilang. */
  filled: number;
  wide: Seating;
  narrow: Seating;
};

/** Nota yang lebih lebar dari ini tidak menyisakan tempat untuk barisnya. */
const MOST_COUNTS = 3;
const kinds = ["scan", "group", "project", "sort"];

export const canTray = (trace: Trace) => {
  const group = trace.steps.find((step) => step.kind === "group");
  return trace.coverage === "full"
    && trace.steps.every((step) => kinds.includes(step.kind))
    && trace.steps.filter((step) => step.kind === "scan").length === 1
    && group !== undefined && group.by!.length > 0 && group.rowsOut.length > 0
    && Object.keys(group.rowsOut[0]!.cells).length - group.by!.length <= MOST_COUNTS;
};

type Options = {
  cause?: Cause | null;
  /** Tempat yang dikosongkan untuk baris yang hilang, dan tempat baris yang tidak diminta. Untuk hasil akhir. */
  gaps?: number[];
  extra?: number[];
};

/** Trace-nya harus lolos canTray. */
export function trayStageAt(trace: Trace, { step: index, tested }: Moment, { cause = null, gaps = [], extra = [] }: Options = {}): TrayView {
  const at = trace.steps.findIndex((step) => step.kind === "group");
  const { groups, by, rowsOut } = trace.steps[at]!;
  const source = trace.steps[0]!.rowsOut;
  const counts = Object.keys(rowsOut[0]!.cells).filter((name) => !by!.includes(name));
  const phase: TrayPhase = index < at ? "rows" : index > at ? "result" : tested === 0 && counts.length > 0 ? "gathered" : "counted";

  const color = groupColors(source.some((row) => by![0]! in row.cells) ? source.map((row) => row.cells[by![0]!]) : rowsOut.map((row) => row.cells[by![0]!]));
  const blamed = cause && phase === "counted" ? cause.extra : [];
  const trays = rowsOut.map((row, number): Tray => ({
    key: row.key,
    color: color(row.cells[by![0]!]),
    values: by!.map((name) => row.cells[name]),
    counts: counts.map((name) => row.cells[name]),
    size: groups![number]!.members.length,
    problem: blamed.includes(row.key),
  }));

  const columns = sourceColumns(source);
  const shown = shownColumn(columns, counts);
  const rows = source.map((row): SeatedRow => {
    const group = groups!.findIndex((item) => item.members.includes(row.key));
    const cells = Object.values(row.cells);
    return {
      key: row.key, name: nameOf(row), cells, color: trays[group]!.color, group,
      seat: groups![group]!.members.indexOf(row.key),
      shown: shown === null ? nameOf(row) : cells[columns.indexOf(shown)],
    };
  });

  const final = trace.steps[Math.max(index, at + 1)]!.rowsOut;
  const free = Array.from({ length: final.length + gaps.length }, (_, slot) => slot).filter((slot) => !gaps.includes(slot));
  const results = final.map((row, place): SummaryRow => ({
    key: row.key,
    color: trays.find((tray) => tray.key === row.key)!.color,
    cells: Object.values(row.cells),
    slot: free[place]!,
    problem: extra.includes(free[place]!),
  }));

  return {
    phase, columns, by: by!.map(bare), counts: counts.map(countTitle), shown, rows, trays,
    resultColumns: trace.result.columns, results, filled: final.length + gaps.length,
    ...seating(trays, rows, counts.length),
  };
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

/** `sum(p.total)` ditulis `SUM(total)`. */
export const countTitle = (label: string) =>
  label.replace(/'[^']*'|\b\w+(?=\()|\b\w+\.(?=\w)/g, (part) => (part.startsWith("'") ? part : part.endsWith(".") ? "" : part.toUpperCase()));

/** Isi kolom yang sedang dihitung. COUNT(*) tidak menunjuk kolom, jadi yang tampil nama barisnya, atau totalnya. */
export function shownColumn(columns: string[], counts: string[]): string | null {
  const counted = counts.map((label) => /\((?:DISTINCT )?(?:\w+\.)?(\w+)\)$/i.exec(label)?.[1]).find((name) => name && columns.includes(name));
  return counted ?? (columns.includes("nama") ? null : columns.includes("total") ? "total" : columns[0]!);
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
