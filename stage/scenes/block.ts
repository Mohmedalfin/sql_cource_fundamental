/** Satu tabel di panggung: judul, nama kolom, dan baris-baris yang bagiannya menempel. */
import type { TraceRow } from "../../engine/trace/types";
import type { Cell, Header, SceneContext, Seg, Tone } from "../layout";
import { EM, type Metrics } from "../metrics";
import { formatValue, partsOf } from "../read";

type Column = { key: string; label: string; w: number; numeric: boolean; active: boolean };
export type Part = { alias: string; title: string; showAlias: boolean; columns: Column[]; w: number };
export type Block = { parts: Part[]; w: number };

function sized(metrics: Metrics, title: string, alias: string | undefined, columns: Column[]): number {
  const wanted = title.length * metrics.title * EM + (alias ? (alias.length + 1) * metrics.title * EM : 0) + metrics.pad * 1.6;
  const total = columns.reduce((sum, column) => sum + column.w, 0);
  if (wanted > total) columns.at(-1)!.w += wanted - total;
  return Math.max(wanted, total);
}

const columnOf = (metrics: Metrics, rows: TraceRow[], key: string, label: string, active: boolean): Column => {
  const texts = rows.map((row) => formatValue(key, row.cells[key]));
  const longest = Math.max(0, ...texts.map((text) => text.length));
  const values = rows.map((row) => row.cells[key]).filter((value) => value !== null && value !== undefined);
  return {
    key,
    label,
    w: Math.ceil(Math.max(longest * metrics.font * EM, label.length * metrics.label * EM) + metrics.pad * 2),
    numeric: !/(^|[._])id$/i.test(key) && values.length > 0 && values.every((value) => /^-?\d+(\.\d+)?$/.test(String(value))),
    active,
  };
};

/** Blok untuk baris yang masih berupa kolom tabel asal, satu bagian per tabel. */
export function tableBlock(context: SceneContext, aliases: string[], rows: TraceRow[]): Block {
  const { metrics, tables } = context;
  const parts = aliases.map((alias): Part => {
    const table = tables.find((item) => item.alias === alias)!;
    const columns = context.columns(alias).map((key) =>
      columnOf(metrics, rows, key, key.slice(alias.length + 1), context.active(alias, key)),
    );
    if (columns.length === 0) columns.push({ key: "", label: "kosong", w: 80, numeric: false, active: false });
    const showAlias = alias !== table.name;
    return { alias, title: table.name, showAlias, columns, w: sized(metrics, table.name, showAlias ? alias : undefined, columns) };
  });
  return { parts, w: parts.reduce((sum, part) => sum + part.w, 0) };
}

/** Blok untuk kolom hasil: ringkasan kelompok atau daftar SELECT. */
export function resultBlock(context: SceneContext, title: string, rows: TraceRow[], alias: string): Block {
  const keys = Object.keys(rows[0]?.cells ?? {});
  const columns = keys.map((key) => columnOf(context.metrics, rows, key, key, false));
  if (columns.length === 0) columns.push({ key: "", label: "tidak ada baris", w: 130, numeric: false, active: false });
  return { parts: [{ alias, title, showAlias: false, columns, w: sized(context.metrics, title, undefined, columns) }], w: columns.reduce((sum, c) => sum + c.w, 0) };
}

type RowOptions = {
  x: number;
  y: number;
  /** Awalan id untuk baris yang ditinggal sebagai asal salinan. */
  prefix?: string;
  tone?: (alias: string) => Tone;
  from?: (alias: string) => string | undefined;
  enter?: { x: number; y: number };
  delay?: (alias: string) => number;
  /** Kolom yang ditandai bermasalah. */
  problemCells?: string[];
};

/** Tanda masalah untuk baris hasil: kolom yang diikuti saja, atau seluruh baris kalau tidak ada. */
export function resultProblem(context: SceneContext, row: TraceRow): { tone: Tone; problemCells: string[] } {
  if (!context.problems.has(row.key)) return { tone: "normal", problemCells: [] };
  const cells = context.watch.filter((column) => column in row.cells);
  return cells.length ? { tone: "normal", problemCells: cells } : { tone: "problem", problemCells: [] };
}

export function rowSegs(metrics: Metrics, block: Block, row: TraceRow, options: RowOptions): Seg[] {
  let x = options.x;
  return block.parts.map((part, i) => {
    const cells: Cell[] = part.columns.map((column) => ({
      key: column.key,
      text: formatValue(column.key, row.cells[column.key]),
      empty: row.cells[column.key] === null,
      w: column.w,
      numeric: column.numeric,
      active: column.active,
      problem: options.problemCells?.includes(column.key) ?? false,
    }));
    const seg: Seg = {
      id: `${options.prefix ?? ""}${row.key}#${part.alias}`,
      from: options.from?.(part.alias),
      enter: options.enter,
      x, y: options.y, w: part.w, h: metrics.rowH,
      cells,
      tone: options.tone?.(part.alias) ?? "normal",
      first: i === 0,
      last: i === block.parts.length - 1,
      delay: options.delay?.(part.alias) ?? 0,
    };
    x += part.w;
    return seg;
  });
}

export function headersOf(block: Block, x: number, options: { prefix?: string; from?: string; dim?: boolean } = {}): Header[] {
  let at = x;
  return block.parts.map((part) => {
    const header: Header = {
      id: `${options.prefix ?? ""}head#${part.alias}`,
      from: `${options.from ?? ""}head#${part.alias}`,
      x: at,
      w: part.w,
      title: part.title,
      alias: part.showAlias ? part.alias : undefined,
      columns: part.columns.map(({ key, label, w, numeric, active }) => ({ key, label, w, numeric, active })),
      dim: options.dim ?? false,
    };
    at += part.w;
    return header;
  });
}

export const rowY = (metrics: Metrics, n: number) => metrics.top + n * (metrics.rowH + metrics.rowGap);
export const heightFor = (metrics: Metrics, rows: number) => rowY(metrics, Math.max(1, rows)) + metrics.bottom;

/** Jarak antartabel: selebar mungkin, tetapi tidak membuat panggung meluap kalau bisa dihindari. */
export const gapFor = (metrics: Metrics, used: number) =>
  Math.min(metrics.gap.max, Math.max(metrics.gap.min, metrics.width - metrics.edge * 2 - used));

/** Bagian yang asal barisnya sudah muncul di baris sebelumnya. */
export function repeatedParts(rows: { key: string }[]): Map<string, Set<string>> {
  const seen = new Set<string>();
  return new Map(
    rows.map((row) => {
      const parts = partsOf(row.key);
      const repeated = new Set(parts.filter(({ part }) => seen.has(part)).map(({ alias }) => alias));
      for (const { part } of parts) seen.add(part);
      return [row.key, repeated];
    }),
  );
}

export const curve = (x1: number, y1: number, x2: number, y2: number) => {
  const bend = (x2 - x1) / 2;
  return `M${x1},${y1} C${x1 + bend},${y1} ${x2 - bend},${y2} ${x2},${y2}`;
};
