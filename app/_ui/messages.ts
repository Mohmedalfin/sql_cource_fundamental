/** Hasil penilaian dan error dalam kalimat yang menunjuk langkah berikutnya. */
import type { SqlValue } from "../../engine/database";
import type { AnswerCheck } from "../../engine/grade";
import type { QueryError } from "../../engine/protocol";
import { formatCell, rowName, type Cells } from "./table-rows";

export type Message = {
  tone: "pass" | "problem" | "note";
  title: string;
  detail: string;
  /** Nama baris di dalam detail yang perlu ditonjolkan. */
  names?: string[];
  /** Pesan asli PostgreSQL. */
  original?: string;
};

export function explainCheck({ verdict, expected, trace }: AnswerCheck, sql: string, { takeaway, table }: { takeaway: string; table: string }): Message {
  if (verdict.status === "correct") return { tone: "pass", title: "Benar, semua baris cocok", detail: takeaway };
  if (verdict.status === "not_graded") return { tone: "note", title: "Belum dinilai", detail: verdict.message };
  if (verdict.status === "wrong_on_other_data") {
    return {
      tone: "problem",
      title: "Kebetulan cocok",
      detail: "Hasilnya sama untuk data ini, tetapi berbeda kalau isi tabelnya lain. Baca lagi syarat di soal.",
    };
  }

  const { columns, missing, extra, order, values = [] } = verdict.difference;
  const rows = (trace?.result.rows ?? []) as SqlValue[][];
  const shown = trace?.result.columns ?? [];
  const read = trace?.steps[0]?.rowsOut[0]?.sources[0]?.table ?? table;
  const lost = names(missing, expected, table);
  const unwanted = names(extra, { columns: trace?.result.columns ?? [], rows }, read);
  const parts = [
    columns === "reordered" && missing.length + extra.length + values.length === 0 && "Isinya sudah benar, urutan kolomnya belum.",
    columns !== "same" && `Kolomnya harus ${expected.columns.join(", lalu ")}.`,
    columns === "different" && `Yang muncul: ${shown.map((name) => (name === "?column?" ? "kolom tanpa judul" : name)).join(", lalu ")}.`,
    values.length > 0 && wrongValue(values, expected, { columns: shown, rows }),
    missing.length > 0 && `${missing.length} baris hilang: ${listRows(lost, missing.length)}.`,
    extra.length > 0 && `${extra.length} baris tidak diminta: ${listRows(unwanted, extra.length)}.`,
    order === "different" && "Isinya sudah sama, urutan barisnya belum.",
    dottedNumber(sql),
  ];
  return {
    tone: "problem",
    title: "Belum cocok",
    detail: parts.filter(Boolean).join(" "),
    names: [...lost, ...unwanted],
  };
}

const MOST_NAMED = 3;

const names = (indexes: number[], { columns, rows }: Cells, table: string) =>
  indexes.slice(0, MOST_NAMED).map((index) => rowName(columns, rows[index] ?? [], table));

function listRows(names: string[], total: number): string {
  const rest = total - names.length;
  return rest > 0 ? `${names.join(", ")}, dan ${rest} lainnya` : names.join(", ");
}

/** Kolom yang isinya salah, dengan contoh dari baris pertama yang berbeda. */
function wrongValue(values: string[], expected: Cells, result: Cells): string {
  const list = new Intl.ListFormat("id").format(values);
  const told = `Barisnya sudah benar, isi kolom ${list} belum.`;
  const column = values[0]!;
  // Barisnya dipasangkan lewat kolom pertama yang isinya sudah benar.
  const label = expected.columns.find((name) => !values.includes(name));
  if (!label) return told;
  const cell = ({ columns }: Cells, row: SqlValue[] | undefined, name: string) => row?.[columns.indexOf(name)] ?? null;
  for (const row of expected.rows) {
    const name = cell(expected, row, label);
    const twins = result.rows.filter((other) => cell(result, other, label) === name);
    const [wanted, got] = [cell(expected, row, column), cell(result, twins[0], column)];
    if (twins.length === 1 && wanted !== got) return `${told} Di baris ${name} harusnya ${readable(wanted)}, bukan ${readable(got)}.`;
  }
  return told;
}

const readable = (value: SqlValue) => formatCell(value, /^-?\d+(\.\d+)?$/.test(value ?? ""));

/** Layar menulis 15.000, tetapi bagi PostgreSQL itu lima belas koma nol. */
function dottedNumber(sql: string): string | false {
  const dotted = /(?<![\w.'])\d{1,3}(?:\.\d{3})+(?![\w.'])/.exec(sql)?.[0];
  return dotted ? `Di SQL, tulis ${dotted.replaceAll(".", "")} tanpa titik.` : false;
}

const engineTitles: Record<string, string> = {
  TIMEOUT: "Query dihentikan",
  RESET: "Query dibatalkan",
  CRASH: "Database berhenti mendadak",
  ENGINE: "Database tidak bisa dimuat",
};

/** Tampil kalau unduhan databasenya terasa lama. */
export const loadingMessage: Message = {
  tone: "note",
  title: "Menyiapkan database",
  detail: "Ukurannya sekitar 6 MB dan cukup diunduh sekali. Query-mu langsung dijalankan setelah siap.",
};

export function explainError({ code, message }: QueryError, sql = ""): Message {
  if (engineTitles[code]) return { tone: "note", title: engineTitles[code], detail: message };

  const name = /"([^"]+)"/.exec(message)?.[1] ?? /column (\S+) does not exist/.exec(message)?.[1];
  // Judul kolom yang dibuat di SELECT belum ada saat WHERE bekerja.
  const madeLater = name && new RegExp(`\\bAS\\s+"?${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?!\\w)`, "i").test(sql);
  const details: Record<string, string> = {
    // Nama kolom tidak memuat spasi atau tanda persen, jadi ini teks yang memakai petik dua.
    "42703": madeLater
      ? `${name} baru dibuat di SELECT, dan WHERE bekerja sebelum itu. Tulis hitungannya langsung di WHERE.`
      : name && /[^\p{L}\p{N}_.]/u.test(name)
      ? `Petik dua dipakai untuk nama kolom. Teks ditulis dengan petik satu: '${name}'.`
      : `Kolom ${name} tidak ada. Periksa ejaan dan tabelnya di Data kedai.`,
    ...(/type boolean/.test(message) && { "22P02": `'${name}' belum menjadi syarat. Di kedua sisi AND dan OR, tulis juga kolom dan tandanya.` }),
    "42P01": `Tabel ${name} tidak ada. Lihat daftar tabelnya di Data kedai.`,
    "42601": name ? `Susunan query-nya keliru di dekat ${name}.` : "Query-nya belum selesai ditulis.",
  };
  return {
    tone: "note",
    title: "Query belum bisa dijalankan",
    detail: details[code] ?? "PostgreSQL menolak query ini. Pesan aslinya ada di bawah.",
    original: message,
  };
}
