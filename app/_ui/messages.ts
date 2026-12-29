/** Hasil penilaian dan error dalam kalimat yang menunjuk langkah berikutnya. */
import type { SqlValue } from "../../engine/database";
import type { AnswerCheck } from "../../engine/grade";
import type { QueryError } from "../../engine/protocol";
import { rowName, type Cells } from "./table-rows";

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

  const { columns, missing, extra, order } = verdict.difference;
  const rows = (trace?.result.rows ?? []) as SqlValue[][];
  const read = trace?.steps[0]?.rowsOut[0]?.sources[0]?.table ?? table;
  const lost = names(missing, expected, table);
  const unwanted = names(extra, { columns: trace?.result.columns ?? [], rows }, read);
  const parts = [
    columns !== "same" && `Kolomnya harus ${expected.columns.join(", lalu ")}.`,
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

export function explainError({ code, message }: QueryError): Message {
  if (engineTitles[code]) return { tone: "note", title: engineTitles[code], detail: message };

  const name = /"([^"]+)"/.exec(message)?.[1] ?? /column (\S+) does not exist/.exec(message)?.[1];
  const details: Record<string, string> = {
    "42703": `Kolom ${name} tidak ada. Periksa ejaannya di Data kedai.`,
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
