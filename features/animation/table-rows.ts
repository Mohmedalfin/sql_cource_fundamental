/** Isi tabel yang ditampilkan sebagai tokoh baris: warna, baris yang bermasalah, dan lebar kolom. */
import type { SqlValue } from "@/engine/database";
import type { Difference } from "@/engine/grade";

export type Cells = { columns: string[]; rows: SqlValue[][] };
export type Column = { name: string; hint?: string };

/** Warna sebuah baris: nomor urutnya, atau nama tabelnya kalau beberapa tabel tampil bersama. */
export type Tint = number | string;

export type TableRow = {
  cells: SqlValue[];
  /** Baris yang sama berwarna sama di data, di permintaan, dan di hasil. */
  color: Tint;
  /** missing: diminta soal tetapi tidak ada di hasil. extra: ada di hasil padahal tidak diminta. */
  state: "normal" | "missing" | "extra";
};

/** `tint`: satu warna untuk semua barisnya. */
export const tableRows = (rows: SqlValue[][], tint?: Tint): TableRow[] =>
  rows.map((cells, index) => ({ cells, color: tint ?? index, state: "normal" }));

/** Warna baris hasil yang tidak ditentukan baris asalnya, misalnya kelompok. */
export type ColorIn = (columns: string[], cells: SqlValue[]) => Tint | null;

/** Hasil query, dengan baris yang hilang disisipkan di tempat seharusnya. */
export function resultRows(result: Cells, expected: Cells, difference: Difference | null, source: Cells, colorIn?: ColorIn): TableRow[] {
  const color = (cells: SqlValue[], guess?: number) => colorIn?.(result.columns, cells) ?? colorOf(result.columns, cells, source, guess);
  const rows: TableRow[] = result.rows.map((cells, index) => ({
    cells,
    color: color(cells, index) ?? index,
    state: difference?.extra.includes(index) ? "extra" : "normal",
  }));

  // Baris yang diminta, ditulis dengan urutan kolom milik user.
  const asUser = (row: SqlValue[]) => result.columns.map((name) => row[expected.columns.indexOf(name)] ?? null);
  for (const index of difference?.missing ?? []) {
    const cells = asUser(expected.rows[index]!);
    const before = index > 0 ? JSON.stringify(asUser(expected.rows[index - 1]!)) : null;
    const place = before === null ? -1 : rows.map((row) => JSON.stringify(row.cells)).lastIndexOf(before);
    const at = before !== null && place === -1 ? rows.length : place + 1;
    rows.splice(at, 0, { cells, color: color(cells) ?? index, state: "missing" });
  }
  return rows;
}

/** Baris di tabel asal yang nilainya sama di semua kolom yang namanya sama. `guess` didahulukan kalau cocok. */
function colorOf(columns: string[], cells: SqlValue[], source: Cells, guess = 0): number | null {
  const shared = columns.flatMap((name, i) => {
    const j = source.columns.indexOf(name);
    return j === -1 ? [] : [[i, j] as const];
  });
  if (shared.length === 0) return null;
  const fits = (row: SqlValue[] | undefined) => row !== undefined && shared.every(([i, j]) => row[j] === cells[i]);
  if (fits(source.rows[guess])) return guess;
  const index = source.rows.findIndex(fits);
  return index === -1 ? null : index;
}

/**
 * Sebutan baris: nilai kolom pertamanya, atau semua kolom pengelompoknya kalau hasilnya dari GROUP BY.
 * Nomor saja tidak cukup jelas, jadi ditulis "pesanan 2".
 */
export function rowName(columns: string[], cells: SqlValue[], table: string, grouped: string[] = []): string {
  const places = grouped.map((name) => columns.indexOf(name)).filter((at) => at !== -1);
  return (places.length > 0 ? places : [0]).map((at) => {
    const [name, value] = [columns[at] ?? "", cells[at] ?? "NULL"];
    return isId(name) ? `${name.replace(/_?id$/i, "") || table} ${value}` : value;
  }).join(" · ");
}

const isId = (name: string) => /(^|_)id$/i.test(name);
const isNumeric = (name: string, values: SqlValue[]) => {
  const known = values.filter((value) => value !== null);
  return !isId(name) && known.length > 0 && known.every((value) => /^-?\d+(\.\d+)?$/.test(value));
};

/** Teks yang lebih panjang dari ini dipotong di layar. */
const LONGEST = 28;

/** Lebar kolom dalam `ch`. Kolom angka dan id tetap, kolom teks melebar mengisi baris. */
export function columnTracks(columns: Column[], rows: SqlValue[][]) {
  const numeric = columns.map(({ name }, i) => isNumeric(name, rows.map((row) => row[i] ?? null)));
  const sizes = columns.map(({ name, hint = "" }, i) => {
    const values = rows.map((row) => formatCell(row[i] ?? null, numeric[i]!).length);
    // Keterangan kolom memakai huruf yang lebih kecil.
    return Math.min(LONGEST, Math.max(name.length, Math.ceil(hint.length * 0.75), ...values));
  });
  const fixed = columns.map(({ name }, i) => numeric[i]! || isId(name));
  // Baris ringkasan isinya angka semua. Kolomnya dibagi rata, supaya tidak berdesakan di kiri.
  if (numeric.every(Boolean)) fixed.fill(false);
  // Paling tidak satu kolom melebar, supaya barisnya selalu penuh.
  if (fixed.every(Boolean)) fixed[fixed.length - 1] = false;
  return {
    template: sizes.map((size, i) => (fixed[i] ? `${size}ch` : `minmax(${size}ch, ${numeric[i] && !fixed.includes(true) ? 1 : size}fr)`)).join(" "),
    minimum: sizes.reduce((sum, size) => sum + size, 0),
    /** Lebar kolom angka paling kanan, supaya label bisa berdiri di sebelahnya. */
    tail: numeric.at(-1) ? sizes.at(-1)! : 0,
    numeric,
  };
}

/** 20000 menjadi 20.000 dan 1234.5 menjadi 1.234,5. Hasil AVG yang panjang ditulis dua angka di belakang koma. */
export function formatCell(value: SqlValue, numeric: boolean): string {
  if (value === null) return "NULL";
  if (!numeric) return value;
  const [whole, fraction] = (/\.\d{3}/.test(value) ? String(Number(Number(value).toFixed(2))) : value).split(".");
  const thousands = whole!.replace(/\B(?=(\d{3})+$)/g, ".");
  return fraction ? `${thousands},${fraction}` : thousands;
}
