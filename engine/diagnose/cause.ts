/** Mencari langkah tempat hasil user mulai berbeda dari yang diminta. */
import type { Cause, Step, Trace, TraceRow } from "../trace/types";

/**
 * Membandingkan baris asal yang tersisa di akhir kedua query, atau kelompoknya kalau
 * keduanya memakai GROUP BY.
 */
export function findCause(trace: Trace, wanted: Trace): Cause | null {
  const [mine, theirs] = [groupingOf(trace), groupingOf(wanted)];
  if (mine && theirs && mine.by!.length + theirs.by!.length > 0) {
    // Urutannya sama dengan urutan kerjanya: WHERE, GROUP BY, HAVING, lalu LIMIT.
    return compareRows(trace, wanted, mine, theirs) ?? compareGroups(trace, mine, theirs) ?? compareKept(trace, wanted, mine);
  }
  return compareRows(trace, wanted, mine, theirs);
}

/** Baris asal yang tersisa. Kalau dihitung, yang dibandingkan baris yang ikut dihitung. */
function compareRows(trace: Trace, wanted: Trace, mine: Step | undefined, theirs: Step | undefined): Cause | null {
  const sameGroups = mine && theirs && mine.by!.map(bare).sort().join() === theirs.by!.map(bare).sort().join();
  // Kelompok yang dibuang HAVING tidak sampai ke hasil, jadi isinya tidak perlu dibandingkan.
  const [left, asked] = sameGroups ? [keptRows(trace, mine), keptRows(wanted, theirs)] : mine && theirs ? [mine.rowsIn, theirs.rowsIn] : [trace, wanted].map((item) => (followsRows(item) ? item.steps.at(-1)!.rowsOut : null));
  if (!left || !asked) return null;
  const wantedRows = new Set(asked.map(originOf));
  const isWanted = (row: TraceRow) => wantedRows.has(originOf(row));
  const allowed = new Set((theirs?.rowsIn ?? asked).map(originOf));
  const counted = mine ? trace.steps.indexOf(mine) : trace.steps.length;

  const droppedAt = trace.steps.map((step, index) => {
    // Setelah GROUP BY, yang dibuang kelompok.
    if (index >= counted) return [];
    const dropped = new Set(step.dropped.map((item) => item.key));
    return step.rowsIn.filter((row) => dropped.has(row.key) && isWanted(row)).map((row) => row.key);
  });
  const extra = left.filter((row) => !allowed.has(originOf(row))).map((row) => row.key);
  // Semua barisnya asing berarti tabelnya yang salah, bukan penyaringannya.
  if (![...trace.steps[0]!.rowsOut].some(isWanted)) return null;

  // Kalau tidak ada WHERE, baris yang berlebih baru ketahuan saat naik ke nampannya.
  const filter = trace.steps.findIndex((step) => step.kind === "filter" || (step === mine && !trace.steps.some((item) => item.kind === "filter")));
  const firstDrop = droppedAt.findIndex((keys) => keys.length > 0);
  const step = firstDrop >= 0 ? firstDrop : extra.length > 0 ? filter : -1;
  if (step < 0) return null;
  // Syarat untuk hitungan yang ditulis di WHERE ikut membuang baris yang masih harus dihitung.
  const tooEarly = droppedAt[step]!.length > 0 && theirs !== undefined && !hasHaving(trace) && hasHaving(wanted);
  return { step, missing: droppedAt[step]!, extra: step === filter ? extra : [], ...(tooEarly && { tooEarly }) };
}

/** Baris di kelompok yang lolos HAVING. */
function keptRows(trace: Trace, group: Step): TraceRow[] {
  const lost = new Set(trace.steps.find((step) => step.kind === "having")?.dropped.map((item) => item.key));
  const members = new Set(group.groups!.filter((item) => !lost.has(item.key)).flatMap((item) => item.members));
  return group.rowsIn.filter((row) => members.has(row.key));
}

const hasHaving = (trace: Trace) => trace.steps.some((step) => step.kind === "having");

/** Kelompoknya sudah benar, tetapi HAVING atau LIMIT membuang atau meloloskan kelompok yang salah. */
function compareKept(trace: Trace, wanted: Trace, mine: Step): Cause | null {
  const originsOf = (rows: TraceRow[] | undefined) => new Set((rows ?? []).map(originOf));
  const [having, limit] = [trace.steps.find((step) => step.kind === "having"), limitOf(trace)];
  const asked = wanted.steps.at(-1)!.rowsOut;
  const final = originsOf(asked);
  const blame = (step: Step, allowed: Set<string>): Cause | null => {
    const lost = new Set(step.dropped.map((item) => item.key));
    const missing = step.rowsIn.filter((row) => lost.has(row.key) && final.has(originOf(row)));
    const extra = step.rowsOut.filter((row) => !allowed.has(originOf(row)));
    if (missing.length + extra.length === 0) return null;
    return { step: trace.steps.indexOf(step), missing: missing.map((row) => row.key), extra: extra.map((row) => row.key) };
  };
  // Kalau tidak ada HAVING, nampan yang berlebih sudah ada sejak GROUP BY. Yang nanti dipotong LIMIT belum berlebih.
  return blame(having ?? mine, originsOf(limitOf(wanted)?.rowsIn ?? asked)) ?? (limit ? blame(limit, final) : null);
}

const limitOf = (trace: Trace) => trace.steps.find((step) => step.kind === "limit");

/** Yang salah baris asalnya, bukan kelompok atau hitungannya. */
export function blamesRows(trace: Trace, { step: index, missing, extra, counts, grouping }: Cause): boolean {
  const step = trace.steps[index]!;
  if (step.kind !== "group") return !(step.kind === "having" || (step.kind === "limit" && groupingOf(trace)));
  return !counts && !grouping && [...missing, ...extra].every((key) => step.rowsIn.some((row) => row.key === key));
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

/** Kelompok bernama sama di kedua hasil, walaupun isinya berbeda. Null kalau kolom pengelompoknya lain. */
export function pairGroups(trace: Trace, wanted: Trace): { mine: number; theirs: number }[] | null {
  const [names, others] = [trace, wanted].map((item) => groupingOf(item)?.by!.map(bare).sort()) as [string[]?, string[]?];
  if (!names?.length || names.join() !== others?.join()) return null;
  const labels = (item: Trace) => {
    const step = groupingOf(item)!;
    const by = [...step.by!].sort((a, b) => (bare(a) < bare(b) ? -1 : 1));
    return item.steps.at(-1)!.rowsOut.map((row) => {
      const group = step.rowsOut.find((other) => other.key === row.key);
      return group && JSON.stringify(by.map((name) => group.cells[name]));
    });
  };
  const [left, right] = [labels(trace), labels(wanted)];
  if ([...left, ...right].includes(undefined)) return null;
  return right.flatMap((label, theirs) => (left.includes(label) ? [{ mine: left.indexOf(label), theirs }] : []));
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
