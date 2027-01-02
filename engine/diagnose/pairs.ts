/** Membandingkan pasangan yang dibuat tiap JOIN dengan yang diminta: baris ini disambungkan ke siapa, dan seharusnya ke siapa. */
import type { Cause, Trace, TraceRow } from "../trace/types";
import { bare } from "./origin";

/** Dua tabel yang disambungkan, dan kolom yang disamakan di antaranya. */
type Bond = { tables: [string, string]; keys: [string, string][] };

/**
 * JOIN pertama yang pasangannya berbeda. Null kalau pasangannya sudah sama, atau tidak bisa dipastikan: tabelnya lain
 * atau kosong, satu tabel dipakai dua kali, atau soal tidak menyambungkan tabel ini dengan yang sudah ada.
 * Yang tidak berpasangan tidak dibandingkan.
 */
export function comparePairs(trace: Trace, wanted: Trace): Cause | null {
  if ([trace, wanted].some(({ steps }) => steps.some(({ kind, rowsOut }) => kind === "scan" && rowsOut.length === 0))) return null;
  const [mine, theirs] = [namesIn(trace), namesIn(wanted)];
  if (mine.size < 2 || [...mine.values()].sort().join() !== [...theirs.values()].sort().join() || new Set(mine.values()).size < mine.size) return null;
  const bonds = bondsIn(wanted, theirs);
  if (!bonds) return null;

  const present = [[...mine.values()][0]!];
  for (const [index, { kind, rowsOut }] of trace.steps.entries()) {
    if (kind !== "join") continue;
    const right = trace.steps[index - 1]!.rowsOut;
    const arriving = mine.get(aliasOf(right[0]!))!;
    const known = bonds.filter(({ tables: [a, b] }) => (a === arriving && present.includes(b)) || (b === arriving && present.includes(a)));
    if (known.length !== 1) return null;
    const pairs = pairsAt(leftOf(trace, index), right, rowsOut, known[0]!, arriving, mine);
    if (pairs.rows.some((row) => row.made.join() !== row.wanted.join())) return { step: index, missing: [], extra: [], pairs };
    present.push(arriving);
  }
  return null;
}

/** Nama pendek dan nama asli tiap tabel, sesuai urutan dibaca. */
const namesIn = ({ steps }: Trace) =>
  new Map(steps.filter((step) => step.kind === "scan").map(({ rowsOut: [row] }) => [aliasOf(row!), row!.sources[0]!.table]));

const aliasOf = ({ key }: TraceRow) => key.slice(0, key.lastIndexOf(":"));

/** Baris yang menunggu sebelum JOIN ini: tabel pertama, atau hasil JOIN sebelumnya. */
const leftOf = ({ steps }: Trace, index: number) => steps[index === 2 ? 0 : index - 2]!.rowsOut;

/** Null kalau ada ON yang bukan sekadar dua kunci yang sama, karena pasangannya tidak bisa dihitung untuk baris lain. */
function bondsIn(trace: Trace, names: Map<string, string>): Bond[] | null {
  const tableOf = (column: string) => names.get(column.slice(0, column.indexOf(".")))!;
  const bonds = trace.steps.flatMap(({ kind, join }): (Bond | null)[] => {
    if (kind !== "join") return [];
    const [first, ...others] = join!.keys;
    if (!first || others.some((key) => tableOf(key.left) !== tableOf(first.left))) return [null];
    return [{ tables: [tableOf(first.left), tableOf(first.right)], keys: join!.keys.map((key) => [bare(key.left), bare(key.right)]) }];
  });
  return bonds.includes(null) || !agrees(trace, bonds as Bond[], names) ? null : (bonds as Bond[]);
}

/** ON bisa memuat syarat lain yang tidak tercatat di kuncinya. Kalau ada, pasangannya lebih sedikit dari yang dihitung. */
function agrees(trace: Trace, bonds: Bond[], names: Map<string, string>): boolean {
  const joins = trace.steps.flatMap(({ kind }, index) => (kind === "join" ? [index] : []));
  return joins.every((index, at) => {
    const right = trace.steps[index - 1]!.rowsOut;
    return pairsAt(leftOf(trace, index), right, trace.steps[index]!.rowsOut, bonds[at]!, bonds[at]!.tables[1], names).rows.every((row) => row.made.join() === row.wanted.join());
  });
}

function pairsAt(left: TraceRow[], right: TraceRow[], joined: TraceRow[], { tables, keys }: Bond, arriving: string, names: Map<string, string>): NonNullable<Cause["pairs"]> {
  const swapped = tables[0] === arriving;
  const host = swapped ? tables[1] : tables[0];
  const columns = keys.map(([a, b]) => (swapped ? { left: b, right: a } : { left: a, right: b }));
  const [leftAlias, rightAlias] = [host, arriving].map((table) => [...names].find(([, name]) => name === table)![0]) as [string, string];
  const rightKeys = new Map(right.map((row, at) => [row.key, at]));

  const partners = new Map<string, number[]>();
  for (const { key } of joined) {
    const parts = key.split("|");
    const at = rightKeys.get(parts.at(-1)!);
    const before = parts.slice(0, -1).join("|");
    if (at !== undefined && before) partners.set(before, [...(partners.get(before) ?? []), at]);
  }
  const fits = (row: TraceRow, other: TraceRow) => columns.every((column) => {
    const value = row.cells[`${leftAlias}.${column.left}`];
    return value !== null && value === other.cells[`${rightAlias}.${column.right}`];
  });
  return {
    rows: left.map((row) => ({
      left: row.key,
      made: (partners.get(row.key) ?? []).sort((a, b) => a - b).map((at) => right[at]!.key),
      wanted: right.filter((other) => fits(row, other)).map((other) => other.key),
    })),
    keys: columns.map((column) => ({ table: host, ...column })),
  };
}
