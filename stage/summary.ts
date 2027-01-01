/**
 * Hitungan tanpa GROUP BY: semua baris naik ke satu nampan, lalu notanya ditulis satu hitungan demi satu.
 * Yang ditentukan di sini baris mana yang dipakai tiap hitungan dan nilai apa yang tampil. Fungsi murni.
 */
import type { Cell } from "./process";

/** Satu hitungan yang bentuknya dikenal. `column` null untuk COUNT(*). */
export type Call = { name: "COUNT" | "SUM" | "AVG" | "MIN" | "MAX"; distinct: boolean; column: string | null };

export type Note = { title: string; value: Cell; state: "empty" | "active" | "done"; problem: boolean };

/** `label`: nomor barisnya. `shown`: nilai yang sedang dihitung. Yang tidak `used` tertidur. */
export type Seat = { key: string; label: Cell; shown: Cell; used: boolean };

export type SoleTray = {
  phase: "waiting" | "seated" | "served";
  /** Judul di atas barisnya. `labelled` null kalau nomornya tidak ditampilkan, `shown` null kalau yang tampil hitungannya. */
  labelled: string | null;
  shown: string | null;
  seats: Seat[];
  notes: Note[];
  /** Sama di semua langkah, supaya nampannya tidak berubah ukuran. */
  seating: { across: number; lines: number };
};

/** Nota yang lebih panjang dari ini, atau nampan yang lebih penuh, tidak muat di panggung. */
const MOST_NOTES = 5;
const MOST_SEATS = 18;
const PER_COLUMN = 6;

export const fitsTray = (notes: number, seats: number) => notes > 0 && notes <= MOST_NOTES && seats <= MOST_SEATS;

export function readCall(title: string): Call | null {
  const [, name, distinct, column] = /^(COUNT|SUM|AVG|MIN|MAX)\((DISTINCT )?(\*|\w+)\)$/.exec(title) ?? [];
  if (!name) return null;
  // COUNT(1) sama dengan COUNT(*).
  const tallies = column === "*" || (name === "COUNT" && /^\d+$/.test(column!));
  return { name: name as Call["name"], distinct: distinct !== undefined, column: tallies ? null : column! };
}

type Input = {
  columns: string[];
  rows: { key: string; cells: Cell[] }[];
  notes: Pick<Note, "title" | "value" | "problem">[];
  phase: SoleTray["phase"];
  /** Banyaknya hitungan yang sudah ditulis. 0 berarti barisnya baru naik. */
  written: number;
};

export function fillTray({ columns, rows, notes, phase, written }: Input): SoleTray {
  const note = phase === "seated" ? notes[written - 1] : undefined;
  const call = note ? readCall(note.title) : null;
  const tallying = call !== null && call.column === null;
  const shown = tallying ? null : note ? columnIn(note.title, columns) : shownColumn(columns, notes.map((item) => item.title)) ?? "nama";
  const labelled = tallying || shown === columns[0] || !/(^|_)id$/i.test(columns[0]!) ? null : columns[0]!;
  const at = shown === null ? -1 : columns.indexOf(shown);
  const across = Math.max(2, Math.ceil(rows.length / PER_COLUMN));
  const values = rows.map(({ cells }) => cells[at] ?? null);
  return {
    phase, labelled, shown,
    seats: rows.map(({ key, cells }, index) => ({
      key, label: labelled === null ? null : cells[0]!,
      shown: tallying ? String(index + 1) : values[index]!,
      used: !note || !call || uses(call, values, index, note.value),
    })),
    notes: notes.map((item, index) => ({ ...item, state: phase === "served" || index + 1 < written ? "done" : phase === "seated" && index + 1 === written ? "active" : "empty" })),
    seating: { across, lines: Math.max(1, Math.ceil(rows.length / across)) },
  };
}

/** Apakah baris ini ikut menentukan hasilnya. */
function uses({ name, distinct, column }: Call, values: Cell[], index: number, result: Cell): boolean {
  if (column === null) return true;
  const value = values[index]!;
  if (value === null) return false;
  if (name === "MIN" || name === "MAX") return value === result;
  return !distinct || values.indexOf(value) === index;
}

/** Kolom yang disebut hitungannya. Kalau tidak ada, nomor barisnya. */
const columnIn = (title: string, columns: string[]) =>
  title.match(/'[^']*'|\w+/g)?.find((word) => columns.includes(word)) ?? columns[0]!;

/** `sum(p.total)` ditulis `SUM(total)`. */
export const countTitle = (label: string) =>
  label.replace(/'[^']*'|\b\w+(?=\()|\b\w+\.(?=\w)/g, (part) => (part.startsWith("'") ? part : part.endsWith(".") ? "" : part.toUpperCase()));

/** Isi kolom yang sedang dihitung. COUNT(*) tidak menunjuk kolom, jadi yang tampil nama barisnya, atau totalnya. */
export function shownColumn(columns: string[], counts: string[]): string | null {
  const counted = counts.map((label) => /\((?:DISTINCT )?(?:\w+\.)?(\w+)\)$/i.exec(label)?.[1]).find((name) => name && columns.includes(name));
  return counted ?? (columns.includes("nama") ? null : columns.includes("total") ? "total" : columns[0]!);
}

/** Letak satu hitungan di teks query. Null kalau tulisannya terlalu berbeda. */
export function findWritten(sql: string, title: string): [number, number] | null {
  const pattern = title.match(/'[^']*'|\w+|[^\s\w]/g)!
    .map((part) => (/^\w/.test(part) ? `(?:\\w+\\s*\\.\\s*)?${part}` : part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))).join("\\s*");
  const found = new RegExp(`(?<!\\w)${pattern}`, "i").exec(sql);
  return found ? [found.index, found.index + found[0].length] : null;
}
