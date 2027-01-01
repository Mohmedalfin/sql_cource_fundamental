/** Membandingkan pasangan yang dibuat JOIN dengan yang diminta: baris ini disambungkan ke siapa, dan seharusnya ke siapa. */
import type { Cause, JoinInfo, Trace, TraceRow } from "../trace/types";
import { bare, originOf } from "./origin";

type Joined = { index: number; left: TraceRow[]; right: TraceRow[]; keys: JoinInfo["keys"]; /** Asal baris kiri dan kanan yang tersambung. */ pairs: [string, string][] };

/** Null kalau tabelnya berbeda, atau pasangannya sudah sama. Yang tidak berpasangan tidak dibandingkan. Baru untuk dua tabel. */
export function comparePairs(trace: Trace, wanted: Trace): Cause | null {
  const [mine, theirs] = [joinedOf(trace), joinedOf(wanted)];
  if (!mine || !theirs) return null;
  const aligned = [theirs, swapped(theirs)].find((item) => tableOf(item.left) === tableOf(mine.left) && tableOf(item.right) === tableOf(mine.right));
  if (!aligned) return null;

  const partners = (pairs: Joined["pairs"], row: TraceRow) => {
    const origins = new Set(pairs.flatMap(([left, right]) => (left === originOf(row) ? [right] : [])));
    return mine.right.filter((item) => origins.has(originOf(item))).map((item) => item.key);
  };
  const rows = mine.left.map((row) => ({ left: row.key, made: partners(mine.pairs, row), wanted: partners(aligned.pairs, row) }));
  if (rows.every((row) => row.made.join() === row.wanted.join())) return null;
  return { step: mine.index, missing: [], extra: [], pairs: { rows, keys: aligned.keys.map(({ left, right }) => ({ left: bare(left), right: bare(right) })) } };
}

function joinedOf({ steps }: Trace): Joined | null {
  const [first, second, ...others] = steps.filter((step) => step.kind === "scan");
  const index = steps.findIndex((step) => step.kind === "join");
  if (!first || !second || others.length > 0 || index < 0) return null;
  const [left, right] = [first.rowsOut, second.rowsOut];
  const [lefts, rights] = [left, right].map((rows) => new Map(rows.map((row) => [row.key, originOf(row)]))) as [Map<string, string>, Map<string, string>];
  const pairs = steps[index]!.rowsOut.flatMap(({ key }): [string, string][] => {
    const parts = key.split("|");
    const [from, to] = [lefts, rights].map((known) => parts.map((part) => known.get(part)).find((origin) => origin !== undefined));
    return from && to ? [[from, to]] : [];
  });
  return { index, left, right, keys: steps[index]!.join!.keys, pairs };
}

const swapped = ({ left, right, keys, pairs, ...rest }: Joined): Joined => ({
  ...rest, left: right, right: left,
  keys: keys.map((key) => ({ left: key.right, right: key.left })),
  pairs: pairs.map(([from, to]) => [to, from]),
});

const tableOf = (rows: TraceRow[]) => rows[0]?.sources[0]?.table;
