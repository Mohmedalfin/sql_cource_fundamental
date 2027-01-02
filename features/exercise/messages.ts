/** Hasil penilaian dan error dalam kalimat yang menunjuk langkah berikutnya. */
import type { SqlValue } from "@/engine/database";
import type { AnswerCheck } from "@/engine/grade";
import type { QueryError } from "@/engine/protocol";
import type { Cause, Step, Trace } from "@/engine/trace/types";
import { blamesRows } from "@/engine/diagnose/cause";
import { isSole } from "@/stage/process";
import { groupedColumns } from "@/features/animation/grouped";
import { groupingText, tooEarlyText } from "@/features/animation/process-text";
import { formatCell, rowName, type Cells } from "@/features/animation/table-rows";

export type Message = {
  tone: "pass" | "problem" | "note";
  title: string;
  detail: string;
  /** Nama baris di dalam detail yang perlu ditonjolkan. */
  names?: string[];
  /** Pesan asli PostgreSQL. */
  original?: string;
};

type Asked = { takeaway: string; table: string; solution?: string };

export function explainCheck({ verdict, expected, trace, cause }: AnswerCheck, sql: string, { takeaway, table, solution = "" }: Asked): Message {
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
  // Kelompok yang salah dijelaskan lewat kolom pengelompoknya, bukan dengan menyebut semua barisnya.
  const grouping = cause?.grouping;
  const wanted = groupedColumns(solution);
  const lost = grouping || cause?.pairs ? [] : names(missing, expected, table, wanted);
  const unwanted = grouping || cause?.pairs ? [] : names(extra, { columns: trace?.result.columns ?? [], rows }, read, groupedColumns(sql));
  const single = trace?.steps.find(isSole);
  // Pasangan yang salah mengubah hampir semua baris, jadi barisnya tidak disebut satu per satu.
  const mispaired = cause?.pairs !== undefined && missing.length + extra.length + values.length > 0;
  const miscounted = trace && cause && !single && countedInGroups(cause, trace);
  const parts = [
    columns === "reordered" && missing.length + extra.length + values.length === 0 && "Isinya sudah benar, urutan kolomnya belum.",
    columns !== "same" && `Kolomnya harus ${expected.columns.join(", lalu ")}.`,
    columns === "different" && `Yang muncul: ${shown.map((name) => (name === "?column?" ? "kolom tanpa judul" : name)).join(", lalu ")}.`,
    single && countedRows(cause, single),
    miscounted,
    mispaired && (rows.length === expected.rows.length ? `Jumlahnya sudah ${rows.length} baris, tetapi pasangannya salah.` : `Yang muncul ${rows.length} baris, padahal seharusnya ${expected.rows.length}, karena pasangannya salah.`),
    !mispaired && values.length > 0 && wrongValue(values, expected, { columns: shown, rows }, wanted, !miscounted && missing.length + extra.length === 0),
    grouping && groupingText(grouping),
    !grouping && !mispaired && missing.length > 0 && `${missing.length} baris hilang: ${listRows(lost, missing.length)}.`,
    !grouping && !mispaired && extra.length > 0 && `${extra.length} baris tidak diminta: ${listRows(unwanted, extra.length)}.`,
    !grouping && missing.length === 0 && extra.length > 0 && /\bLIMIT\b/i.test(solution) && !/\bLIMIT\b/i.test(sql) && `Soal hanya meminta ${expected.rows.length} baris.`,
    order === "different" && "Isinya sudah sama, urutan barisnya belum.",
    order === "different" && misplaced(trace, expected, { columns: shown, rows }, (index) => names([index], expected, table, wanted)[0]!),
    dottedNumber(sql),
  ];
  return {
    tone: "problem",
    title: "Belum cocok",
    // Syarat yang salah tempat menjelaskan semua bedanya.
    detail: cause?.tooEarly ? tooEarlyText : parts.filter(Boolean).join(" "),
    names: [...lost, ...unwanted],
  };
}

const MOST_NAMED = 3;

const names = (indexes: number[], { columns, rows }: Cells, table: string, grouped: string[]) =>
  indexes.slice(0, MOST_NAMED).map((index) => rowName(columns, rows[index] ?? [], table, grouped));

function listRows(names: string[], total: number): string {
  const rest = total - names.length;
  return rest > 0 ? `${names.join(", ")}, dan ${rest} lainnya` : names.join(", ");
}

/** Kolom yang isinya salah, dengan contoh dari baris pertama yang berbeda. */
function wrongValue(values: string[], expected: Cells, result: Cells, grouped: string[], rowsRight: boolean): string {
  const list = new Intl.ListFormat("id").format(values);
  const told = rowsRight ? `Barisnya sudah benar, isi kolom ${list} belum.` : `Isi kolom ${list} belum benar.`;
  const column = values[0]!;
  // Barisnya dipasangkan lewat kolom pengelompoknya, atau kolom pertama yang isinya sudah benar.
  const right = expected.columns.filter((name) => !values.includes(name));
  const labels = right.some((name) => grouped.includes(name)) ? right.filter((name) => grouped.includes(name)) : right.slice(0, 1);
  const cell = ({ columns }: Cells, row: SqlValue[] | undefined, name: string) => row?.[columns.indexOf(name)] ?? null;
  if (expected.rows.length === 1 && result.rows.length === 1) {
    const [wanted, got] = [cell(expected, expected.rows[0], column), cell(result, result.rows[0], column)];
    return `Isi kolom ${list} belum benar.${values.length > 1 ? ` Untuk ${column}, harusnya` : " Harusnya"} ${readable(wanted)}, bukan ${readable(got)}.`;
  }
  if (labels.length === 0) return told;
  for (const row of expected.rows) {
    const twins = result.rows.filter((other) => labels.every((label) => cell(result, other, label) === cell(expected, row, label)));
    const [wanted, got] = [cell(expected, row, column), cell(result, twins[0], column)];
    if (twins.length === 1 && wanted !== got) return `${told} Di baris ${labels.map((label) => cell(expected, row, label) ?? "NULL").join(" · ")} harusnya ${readable(wanted)}, bukan ${readable(got)}.`;
  }
  return told;
}

const places = ["Yang paling atas", "Di tempat kedua", "Di tempat ketiga"];

/** Baris pertama yang salah tempat. Tanpa ORDER BY, belum ada yang bisa ditunjuk. */
function misplaced(trace: Trace | null, expected: Cells, { columns, rows }: Cells, nameOf: (index: number) => string): string | false {
  if (!trace || trace.steps.length === 0) return false;
  if (!trace.steps.some((step) => step.kind === "sort")) return "Belum ada ORDER BY yang mengaturnya.";
  const at = expected.rows.findIndex((row, index) => expected.columns.some((name, i) => row[i] !== rows[index]?.[columns.indexOf(name)]));
  return at >= 0 && `${places[at] ?? `Di tempat ke-${at + 1}`} harusnya ${nameOf(at)}.`;
}

/** Tanpa GROUP BY, hitungannya bisa salah karena barisnya yang salah. */
function countedRows(cause: Cause | null, { rowsIn }: Step): string | false {
  if (!cause || cause.counts || cause.grouping || cause.missing.length + cause.extra.length === 0) return false;
  const wanted = rowsIn.length - cause.extra.length + cause.missing.length;
  return rowsIn.length === wanted ? "Baris yang dihitung belum tepat." : `Yang dihitung ${rowsIn.length} baris, padahal seharusnya ${wanted}.`;
}

/** Dengan GROUP BY, yang salah bisa baris yang ikut dihitung di tiap kelompoknya. */
function countedInGroups(cause: Cause, trace: Trace): string | false {
  if (!trace.steps.some((step) => step.kind === "group") || !blamesRows(trace, cause)) return false;
  const [lost, added] = [cause.missing.length, cause.extra.length];
  if (lost > 0 && added > 0) return "Baris yang dihitung belum tepat.";
  return lost > 0 ? `${lost} baris terbuang di WHERE, padahal harus ikut dihitung.` : `${added} baris ikut dihitung, padahal tidak diminta.`;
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
  const bareName = name?.split(".").at(-1);
  const inHaving = name && new RegExp(`\\bHAVING\\b[^;]*\\b${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(sql);
  // Judul kolom yang dibuat di SELECT belum ada saat WHERE dan HAVING bekerja.
  const madeLater = name && new RegExp(`\\bAS\\s+"?${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?!\\w)`, "i").test(sql);
  const details: Record<string, string> = {
    // Nama kolom tidak memuat spasi atau tanda persen, jadi ini teks yang memakai petik dua.
    "42703": madeLater
      ? `${name} baru dibuat di SELECT, dan ${inHaving ? "HAVING" : "WHERE"} bekerja sebelum itu. Tulis hitungannya langsung di ${inHaving ? "HAVING" : "WHERE"}.`
      : name && /[^\p{L}\p{N}_.]/u.test(name)
      ? `Petik dua dipakai untuk nama kolom. Teks ditulis dengan petik satu: '${name}'.`
      : `Kolom ${name} tidak ada. Periksa ejaan dan tabelnya di Data kedai.`,
    ...(/type boolean/.test(message) && { "22P02": `'${name}' belum menjadi syarat. Di kedua sisi AND dan OR, tulis juga kolom dan tandanya.` }),
    "42803": /not allowed in WHERE/.test(message)
      ? "WHERE bekerja sebelum barisnya berkumpul, jadi hitungannya belum ada. Syarat untuk hitungan ditulis di HAVING, setelah GROUP BY."
      : name && /must appear in the GROUP BY/.test(message)
      ? `Kolom ${bareName} belum dikelompokkan. ${/\bGROUP\s+BY\b/i.test(sql) ? "Tambahkan di GROUP BY" : `Tulis GROUP BY ${bareName}`}, atau masukkan ke fungsi seperti COUNT dan SUM.`
      : "Hitungan seperti COUNT dan SUM tidak bisa ditulis di tempat itu.",
    "42P01": /invalid reference/.test(message) ? outOfReach(name!, sql)
      : /missing FROM-clause/.test(message) ? notJoined(name!, sql)
      : `Tabel ${name} tidak ada. Lihat daftar tabelnya di Data kedai.`,
    "42702": `Kolom ${name} ada di lebih dari satu tabel. Sebut nama tabelnya, misalnya ${/\bFROM\s+(\w+)/i.exec(sql)?.[1] ?? "pesanan"}.${name}.`,
    "42601": name?.toUpperCase() === "ON" && /\bCROSS\s+JOIN\b/i.test(sql) ? "CROSS JOIN memasangkan semua baris, jadi tidak memakai ON. Hapus ON-nya, atau tulis JOIN saja."
      : lacksOn(sql) ? "JOIN-nya belum punya ON. Tulis dua kolom yang harus sama, misalnya `ON menu.id = item_pesanan.menu_id`."
      : name ? `Susunan query-nya keliru di dekat ${name}.` : "Query-nya belum selesai ditulis.",
  };
  return {
    tone: "note",
    title: "Query belum bisa dijalankan",
    detail: details[code] ?? "PostgreSQL menolak query ini. Pesan aslinya ada di bawah.",
    original: message,
  };
}

const ALIAS = "(?:AS\\s+)?(?!(?:ON|USING|JOIN|INNER|LEFT|RIGHT|FULL|CROSS|WHERE|GROUP|ORDER|LIMIT)\\b)(\\w+)";

/** Tabelnya belum disebut, atau nama pendeknya yang belum ditulis di belakang nama tabelnya. */
function notJoined(name: string, sql: string): string {
  const unnamed = [...sql.matchAll(new RegExp(`\\b(FROM|JOIN)\\s+(\\w+)(?!\\w)(?!\\s+${ALIAS})`, "gi"))].find(([, , table]) => name.length === 1 && table!.toLowerCase().startsWith(name.toLowerCase()));
  return unnamed
    ? `${name} belum dikenal. Kalau maksudnya ${unnamed[2]}, tulis ${unnamed[1]!.toUpperCase()} ${unnamed[2]} ${name}.`
    : `${name} dipakai, tetapi belum ada di FROM atau JOIN. Sambungkan tabelnya dulu dengan JOIN.`;
}

/** Nama tabel yang sudah diganti nama pendek, atau tabel yang baru datang di JOIN berikutnya. */
function outOfReach(table: string, sql: string): string {
  const alias = new RegExp(`\\b(?:FROM|JOIN)\\s+${table}\\s+${ALIAS}`, "i").exec(sql)?.[1];
  return alias
    ? `Tabel ${table} sudah diberi nama pendek ${alias}. Setelah itu, tulis ${alias}, bukan ${table}.`
    : `Tabel ${table} baru datang setelah ON ini. Sambungkan ${table} lebih dulu.`;
}

/** Tiap JOIN selain CROSS JOIN butuh satu ON. */
const lacksOn = (sql: string) => (sql.match(/(?<!\bCROSS\s+)\bJOIN\b/gi)?.length ?? 0) > (sql.match(/\b(?:ON|USING)\b/gi)?.length ?? 0);
