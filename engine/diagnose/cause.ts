/** Mencari langkah tempat hasil user mulai berbeda dari yang diminta. */
import type { Cause, Trace, TraceRow } from "../trace/types";

/**
 * Membandingkan baris asal yang tersisa di akhir kedua query. Hanya untuk query yang
 * satu baris hasilnya berasal dari baris tabel, bukan dari kelompok baris.
 */
export function findCause(trace: Trace, wanted: Trace): Cause | null {
  if (!followsRows(trace) || !followsRows(wanted)) return null;
  const wantedRows = new Set(wanted.steps.at(-1)!.rowsOut.map(originOf));
  const isWanted = (row: TraceRow) => wantedRows.has(originOf(row));

  const droppedAt = trace.steps.map((step) => {
    const dropped = new Set(step.dropped.map((item) => item.key));
    return step.rowsIn.filter((row) => dropped.has(row.key) && isWanted(row)).map((row) => row.key);
  });
  const extra = trace.steps.at(-1)!.rowsOut.filter((row) => !isWanted(row)).map((row) => row.key);
  // Semua barisnya asing berarti tabelnya yang salah, bukan penyaringannya.
  if (![...trace.steps[0]!.rowsOut].some(isWanted)) return null;

  const filter = trace.steps.findIndex((step) => step.kind === "filter");
  const firstDrop = droppedAt.findIndex((keys) => keys.length > 0);
  const step = firstDrop >= 0 ? firstDrop : extra.length > 0 ? filter : -1;
  if (step < 0) return null;
  return { step, missing: droppedAt[step]!, extra: step === filter ? extra : [] };
}

/** Baris kedua hasil yang berasal dari baris tabel yang sama. Null kalau barisnya tidak sama persis. */
export function pairRows(trace: Trace, wanted: Trace): [TraceRow, TraceRow][] | null {
  if (!followsRows(trace) || !followsRows(wanted)) return null;
  const rows = new Map(trace.steps.at(-1)!.rowsOut.map((row) => [originOf(row), row]));
  const pairs = wanted.steps.at(-1)!.rowsOut.map((row) => [rows.get(originOf(row)), row] as const);
  return pairs.length === rows.size && pairs.every(([row]) => row) ? (pairs as [TraceRow, TraceRow][]) : null;
}

const followsRows = (trace: Trace) =>
  trace.steps.length > 0 && trace.steps.every((step) => ["scan", "join", "filter", "project", "sort", "limit"].includes(step.kind));

/** Aliasnya bisa berbeda di dua query, tabel dan nomor barisnya tidak. */
const originOf = (row: TraceRow) => row.sources.map((source) => `${source.table}:${source.rid}`).sort().join("|");
