/** Mencari langkah tempat hasil user mulai berbeda dari yang diminta. */
import type { Cause, Step, Trace, TraceRow } from "../trace/types";

/**
 * Membandingkan baris asal yang tersisa di akhir kedua query, atau kelompoknya kalau
 * keduanya memakai GROUP BY.
 */
export function findCause(trace: Trace, wanted: Trace): Cause | null {
  const [mine, theirs] = [groupingOf(trace), groupingOf(wanted)];
  if (mine && theirs && mine.by!.length + theirs.by!.length > 0) return compareGroups(trace, mine, theirs);
  // Tanpa GROUP BY, yang dibandingkan baris yang ikut dihitung.
  const [left, asked] = mine && theirs ? [mine.rowsIn, theirs.rowsIn] : [trace, wanted].map((item) => (followsRows(item) ? item.steps.at(-1)!.rowsOut : null));
  if (!left || !asked) return null;
  const wantedRows = new Set(asked.map(originOf));
  const isWanted = (row: TraceRow) => wantedRows.has(originOf(row));

  const droppedAt = trace.steps.map((step) => {
    const dropped = new Set(step.dropped.map((item) => item.key));
    return step.rowsIn.filter((row) => dropped.has(row.key) && isWanted(row)).map((row) => row.key);
  });
  const extra = left.filter((row) => !isWanted(row)).map((row) => row.key);
  // Semua barisnya asing berarti tabelnya yang salah, bukan penyaringannya.
  if (![...trace.steps[0]!.rowsOut].some(isWanted)) return null;

  // Kalau tidak ada WHERE, baris yang berlebih baru ketahuan saat naik ke nampannya.
  const filter = trace.steps.findIndex((step) => step.kind === "filter" || (step === mine && !trace.steps.some((item) => item.kind === "filter")));
  const firstDrop = droppedAt.findIndex((keys) => keys.length > 0);
  const step = firstDrop >= 0 ? firstDrop : extra.length > 0 ? filter : -1;
  if (step < 0) return null;
  return { step, missing: droppedAt[step]!, extra: step === filter ? extra : [] };
}

/** Kelompok yang isinya bukan salah satu kelompok yang diminta. Null kalau kolom pengelompoknya sudah benar. */
function compareGroups(trace: Trace, mine: Step, theirs: Step): Cause | null {
  const [chosen, wanted] = [mine, theirs].map((step) => step.by!.map(bare)) as [string[], string[]];
  const needless = chosen.filter((name) => !wanted.includes(name));
  const lacking = wanted.filter((name) => !chosen.includes(name));
  const known = new Set(theirs.rowsOut.map(originOf));
  const extra = mine.rowsOut.filter((row) => !known.has(originOf(row))).map((row) => row.key);
  if (needless.length + lacking.length === 0 || extra.length === 0) return null;
  return { step: trace.steps.indexOf(mine), missing: [], extra, grouping: { made: mine.rowsOut.length, wanted: theirs.rowsOut.length, needless, lacking } };
}

/** Kelompoknya benar, hitungannya yang salah. Null kalau nilainya dibuat di SELECT, bukan oleh hitungan di kelompoknya. */
export function findWrongCounts(trace: Trace, wrong: { row: TraceRow; column: string }[]): Cause | null {
  const step = groupingOf(trace);
  if (!step) return null;
  const { columns } = trace.result;
  const counted = ({ row, column }: { row: TraceRow; column: string }) => {
    const cells = step.rowsOut.find((item) => item.key === row.key)?.cells ?? {};
    const labels = Object.keys(cells).filter((name) => !step.by!.includes(name));
    // Dua hitungan bisa bernilai sama. Yang seurutan dengan kolomnya didahulukan.
    const beside = labels[columns.indexOf(column) - columns.length + labels.length];
    return [beside, ...labels].find((name) => name !== undefined && cells[name] === row.cells[column]);
  };
  const counts = wrong.map((item) => ({ label: counted(item), column: item.column }));
  if (counts.length === 0 || !counts.every((item): item is { label: string; column: string } => item.label !== undefined)) return null;
  return {
    step: trace.steps.indexOf(step), missing: [], extra: [...new Set(wrong.map(({ row }) => row.key))],
    counts: counts.filter((item, index) => counts.findIndex((other) => other.column === item.column) === index),
  };
}

/** Baris kedua hasil yang berasal dari baris tabel yang sama. Null kalau barisnya tidak sama persis. Tanpa GROUP BY, satu baris hasilnya selalu berpasangan. */
export function pairRows(trace: Trace, wanted: Trace): [TraceRow, TraceRow][] | null {
  const ends = [trace, wanted].map((item) => (groupingOf(item)?.by!.length === 0 ? item.steps.at(-1)!.rowsOut : []));
  if (ends.every((rows) => rows.length === 1)) return [[ends[0]![0]!, ends[1]![0]!]];
  const comparable = (followsRows(trace) && followsRows(wanted)) || (groupingOf(trace) && groupingOf(wanted));
  if (!comparable) return null;
  const rows = new Map(trace.steps.at(-1)!.rowsOut.map((row) => [originOf(row), row]));
  const pairs = wanted.steps.at(-1)!.rowsOut.map((row) => [rows.get(originOf(row)), row] as const);
  return pairs.length === rows.size && pairs.every(([row]) => row) ? (pairs as [TraceRow, TraceRow][]) : null;
}

const followsRows = (trace: Trace) =>
  trace.steps.length > 0 && trace.steps.every((step) => ["scan", "join", "filter", "project", "sort", "limit"].includes(step.kind));

/** Langkah GROUP BY dari query satu tabel, atau hitungan tanpa GROUP BY. */
const groupingOf = (trace: Trace) =>
  trace.steps.some((step) => step.kind === "join") ? undefined : trace.steps.find((step) => step.kind === "group");

const bare = (name: string) => name.slice(name.indexOf(".") + 1);

/** Aliasnya bisa berbeda di dua query, tabel dan nomor barisnya tidak. */
const originOf = (row: TraceRow) => row.sources.map((source) => `${source.table}:${source.rid}`).sort().join("|");
