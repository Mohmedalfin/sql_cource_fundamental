/** Pembacaan Trace untuk tampilan. Tidak ada SQL yang dihitung di sini. */
import type { Step, Trace, TraceRow } from "@/engine/trace/types";

/** Satu baris gabungan terdiri dari satu bagian per tabel: `o:(0,1)|i:(0,2)`. */
export const partsOf = (key: string) =>
  key.split("|").map((part) => ({ part, alias: part.slice(0, part.lastIndexOf(":")) }));

/** Baris yang sedang dipegang query setelah langkah ke-`index`. */
export function workingRows(trace: Trace, index: number): TraceRow[] {
  const step = trace.steps[index];
  if (!step) return [];
  return step.kind === "scan" && index > 0 ? workingRows(trace, index - 1) : step.rowsOut;
}

export type JoinSides = { left: TraceRow[]; right: TraceRow[]; leftOf: (row: TraceRow) => TraceRow | undefined };

export function joinSides(trace: Trace, index: number): JoinSides {
  const left = workingRows(trace, index - 1);
  const right = trace.steps[index - 1]!.rowsOut;
  const leftOf = (row: TraceRow) =>
    left
      .filter((candidate) => row.key === candidate.key || row.key.startsWith(`${candidate.key}|`))
      .sort((a, b) => b.key.length - a.key.length)[0];
  return { left, right, leftOf };
}

export type Table = { alias: string; name: string; columns: string[] };

/** Tabel sesuai urutan dibaca. Tabel kosong tidak punya baris, jadi kolomnya tidak diketahui. */
export function tablesOf(trace: Trace): Table[] {
  return trace.steps
    .filter((step) => step.kind === "scan")
    .map((step) => {
      const row = step.rowsOut[0];
      const written = trace.sql.slice(...step.sqlRange).replace(/^from\s+/i, "");
      return row
        ? { alias: partsOf(row.key)[0]!.alias, name: row.sources[0]!.table, columns: Object.keys(row.cells) }
        : { alias: written, name: written, columns: [] };
    });
}

const slice = (trace: Trace, step: Step) => trace.sql.slice(...step.sqlRange).replace(/\(\s*\*\s*\)/g, "()");

export function mentions(sql: string, alias: string, column: string): boolean {
  const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const name = column.slice(alias.length + 1);
  return new RegExp(`(^|[^\\w.])(${escape(alias)}\\.)?"?${escape(name)}"?(?![\\w.])`, "i").test(sql);
}

/** Kolom yang disebut mulai langkah ini. */
export function mentionedColumns(trace: Trace, index: number, table: Table): string[] {
  const rest = trace.steps.slice(index).map((step) => slice(trace, step)).join("\n");
  if (/(^|[\s,.])\*(?=[\s,]|$)/.test(rest)) return table.columns;
  return table.columns.filter((column) => mentions(rest, table.alias, column));
}

/** Kolom yang masih dibutuhkan mulai langkah ini, supaya baris gabungan tetap muat. */
export function visibleColumns(trace: Trace, index: number, table: Table, keep: string[]): string[] {
  const mentioned = mentionedColumns(trace, index, table);
  const visible = table.columns.filter((column) => keep.includes(column) || mentioned.includes(column));
  return visible.length ? visible : table.columns.slice(0, 1);
}

const isId = (column: string) => /(^|[._])id$/i.test(column);

export function formatValue(column: string, value: unknown): string {
  if (value === null || value === undefined) return "NULL";
  const text = String(value);
  if (isId(column) && /^\d+$/.test(text)) return `#${text}`;
  return /^-?[1-9]\d{3,}$/.test(text) ? text.replace(/\B(?=(\d{3})+$)/g, ".") : text;
}

/** Jumlah nilai kolom yang diikuti, atau null kalau kolomnya belum atau tidak ada. */
export function watchedTotal(rows: TraceRow[], columns: string[]): number | null {
  const column = columns.find((name) => rows.some((row) => name in row.cells));
  return column ? rows.reduce((sum, row) => sum + Number(row.cells[column] ?? 0), 0) : null;
}

export function changesOf(trace: Trace, index: number): string[] {
  const step = trace.steps[index]!;
  const { rowsIn, rowsOut } = step.stats;
  if (step.kind === "scan") return [`+${rowsOut} baris terbaca`];
  if (step.kind === "join") {
    const { left } = joinSides(trace, index);
    const delta = rowsOut - left.length;
    return [
      `${left.length} baris → ${rowsOut} baris${delta > 0 ? ` (+${delta})` : ""}`,
      ...(step.dropped.length ? [`${step.dropped.length} baris tanpa pasangan`] : []),
    ];
  }
  if (step.kind === "group") return [`${rowsIn} baris → ${rowsOut} kelompok`];
  if (step.dropped.length) return [`${step.dropped.length} baris terbuang`];
  return [`${rowsOut} baris hasil`];
}
