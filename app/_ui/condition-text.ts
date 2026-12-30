/** Kalimat tentang satu baris yang diuji WHERE: apa isinya, dan kenapa syaratnya cocok atau tidak. */
import type { Reason, Test, Verdict } from "../../engine/trace/types";
import { reversed, touchesLimit } from "../../stage/process";
import { countTitle } from "../../stage/summary";
import { formatCell } from "./table-rows";

type Of<Kind extends Reason["kind"]> = Extract<Reason, { kind: Kind }>;

/** `judgement` tanpa titik, supaya bisa disambung nasib barisnya: "Cocok" + ", jadi lolos." */
export type Told = { facts: string; judgement: string };

const answers: Record<Verdict, string> = { true: "Ya", false: "Tidak", unknown: "Tidak diketahui" };
const matching: Record<Verdict, string> = { true: "Cocok", false: "Tidak cocok", unknown: "Jawabannya tidak diketahui" };
const CASE_MATTERS = "Huruf besar dan kecil dibedakan";

/** Kalimat satu baris. `test` null kalau syaratnya tidak bisa diuraikan. */
export function tellRow(name: string, test: Test | null, verdict: Verdict): Told {
  const reason = test?.reason;
  if (!reason) return { facts: `${name}.`, judgement: verdict === "unknown" ? matching.unknown : `Syaratnya ${matching[verdict].toLowerCase()}` };
  switch (reason.kind) {
    case "and":
    case "or": return tellCombined(name, reason, verdict);
    case "not": {
      const judgement = verdict === "unknown" ? "NOT tidak bisa membalik itu" : "NOT membalik jawabannya";
      return { facts: `${name}: ${ask(reason.part)}`, judgement };
    }
    default: return tellColumn(name, reason, verdict);
  }
}

function tellColumn(name: string, reason: Exclude<Reason, { kind: "and" | "or" | "not" }>, verdict: Verdict): Told {
  const owned = `${name}, ${ownedBy(reason.column)}`;
  if (reason.left === "NULL") return { facts: `${owned} belum diisi.`, judgement: matching[verdict] };
  const value = plainValue(reason.left);
  const facts = `${owned} ${value}.`;
  const passed = verdict === "true";
  switch (reason.kind) {
    case "null":
      return { facts: `${owned} sudah diisi, yaitu ${value}.`, judgement: matching[verdict] };
    case "between": {
      if (verdict === "unknown") return { facts, judgement: "Batasnya NULL, jawabannya tidak diketahui" };
      const noun = nounOf(reason.left);
      const [low, high] = [plainValue(reason.low), plainValue(reason.high)];
      if (reversed(reason)) return { facts, judgement: `Tidak ada ${noun} yang mulai dari ${low} dan berhenti di ${high}` };
      if (touchesLimit(reason)) return { facts, judgement: `Tepat di batas, dan ${noun} batasnya ikut` };
      return { facts, judgement: passed !== reason.negated ? `Ada di antara ${low} dan ${high}` : `Di luar ${low} sampai ${high}` };
    }
    case "in":
      if (verdict === "unknown") return { facts, judgement: "Ada NULL di daftarnya, jawabannya tidak diketahui" };
      return { facts, judgement: passed !== reason.negated ? "Ada di daftar" : "Tidak ada di daftar" };
    case "like": {
      if (verdict === "unknown") return { facts, judgement: "Polanya NULL, jawabannya tidak diketahui" };
      const found = passed !== reason.negated;
      return {
        facts: `${owned} ${found ? "" : "tidak "}${patternText(reason)}.`,
        judgement: !found && onlyCaseDiffers(reason) ? CASE_MATTERS : matching[verdict],
      };
    }
    case "compare":
      if (verdict === "unknown") return { facts, judgement: "Dibandingkan dengan NULL, jawabannya tidak diketahui" };
      if (onlyCaseDiffers(reason)) return { facts: `${owned} ${value}, bukan ${plainValue(reason.right)}.`, judgement: CASE_MATTERS };
      return { facts, judgement: matching[verdict] };
  }
}

/** Lebih dari dua syarat tidak muat disebut semua, jadi hanya yang menentukan. */
function tellCombined(name: string, { kind, parts }: Of<"and" | "or">, verdict: Verdict): Told {
  const passed = verdict === "true";
  const judgement = kind === "and"
    ? passed ? "Semuanya cocok" : "Harus cocok semua"
    : passed ? "Cukup satu yang cocok" : `Tidak ada yang ${verdict === "unknown" ? "pasti " : ""}cocok`;
  if (parts.length === 2) {
    // AND di dalam OR boleh tanpa kurung, jadi kurungnya tidak disebut.
    const [first, second] = parts.map((part) => (kind === "or" && part.reason?.kind === "and"
      ? `semua syarat yang disambung AND cocok? ${answers[part.verdict]}.`
      : ask(part)));
    return { facts: `${name}: ${first} ${sentenceStart(second!)}`, judgement };
  }
  const deciding = parts.find((part) => part.verdict === (kind === "and" ? verdict : "true"));
  if (deciding && passed === (kind === "or")) return { facts: `${name}: ${ask(deciding)}`, judgement };
  const all = ordinals[parts.length] ?? "semua";
  return { facts: `${name}:`, judgement: passed ? `${all} syaratnya cocok` : `tidak satu pun dari ${all} syaratnya cocok` };
}

const ordinals: Record<number, string> = { 3: "ketiga", 4: "keempat", 5: "kelima" };

const ask = (test: Test) => `${questionOf(test.reason)}? ${answers[test.verdict]}.`;

function questionOf(reason: Reason | undefined): string {
  if (!reason) return "syaratnya cocok";
  if (reason.kind === "and") return "semua syarat di dalam kurung cocok";
  if (reason.kind === "or") return "salah satu syarat di dalam kurung cocok";
  if (reason.kind === "not") return "syarat di belakang NOT tidak cocok";
  const owned = ownedBy(reason.column);
  switch (reason.kind) {
    case "null": return `${owned} ${reason.negated ? "sudah" : "belum"} diisi`;
    case "in": return `${owned} ${reason.negated ? "tidak ada" : "ada"} di daftar`;
    case "like": return `${owned} ${reason.negated ? "tidak " : ""}${patternText(reason)}`;
    case "between": return `${owned} ${reason.negated ? "di luar " : ""}${plainValue(reason.low)} sampai ${plainValue(reason.high)}`;
    case "compare": return `${owned} ${comparison(reason)}`;
  }
}

function comparison({ operator, right }: Of<"compare">): string {
  const value = plainValue(right);
  if (operator === "=") return right === "NULL" ? "sama dengan NULL" : value;
  if (operator === "<>" || operator === "!=") return right === "NULL" ? "tidak sama dengan NULL" : `bukan ${value}`;
  const words = isDate(right)
    ? { ">": `setelah ${value}`, "<": `sebelum ${value}`, ">=": `mulai ${value}`, "<=": `sampai ${value}` }
    : { ">": `di atas ${value}`, "<": `di bawah ${value}`, ">=": `${value} ke atas`, "<=": `${value} ke bawah` };
  return words[operator as ">"] ?? `${operator} ${value}`;
}

/** 'Teh%' menjadi: diawali “Teh”. */
function patternText({ pattern }: Of<"like">): string {
  const text = unquoted(pattern);
  const [, start, words, end] = /^(%?)(.*?)(%?)$/s.exec(text)!;
  if (!words || /[%_\\]/.test(words)) return `sesuai pola “${text}”`;
  if (start && end) return `memuat “${words}”`;
  if (start) return `diakhiri “${words}”`;
  return end ? `diawali “${words}”` : `sama persis dengan “${words}”`;
}

/** Akan cocok kalau besar kecilnya huruf tidak dihitung. Ini kesalahan yang sulit dilihat. */
export function onlyCaseDiffers(reason: Reason): boolean {
  if (reason.kind === "compare") {
    const [left, right] = [reason.left, reason.right];
    return /^(=|<>|!=)$/.test(reason.operator) && left.startsWith("'") && left !== right && left.toLowerCase() === right.toLowerCase();
  }
  if (reason.kind !== "like" || reason.anyCase || reason.left === "NULL" || reason.pattern.includes("\\")) return false;
  const source = unquoted(reason.pattern).replace(/[.*+?^${}()|[\]]/g, "\\$&").replaceAll("%", ".*").replaceAll("_", ".");
  const fits = (flags: string) => new RegExp(`^${source}$`, flags).test(unquoted(reason.left));
  return fits("si") && !fits("s");
}

/** "harganya", tetapi "menu_id-nya" dan "SUM(total)-nya". */
export const ownedBy = (column: string) => (/^[a-z]+$/.test(column) ? `${column}nya` : `${column.includes("(") ? countTitle(column) : column}-nya`);
export const sentenceStart = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Teks yang ditulis di tempat yang keliru, sehingga artinya lain dari yang dimaksud. Dipakai kalau barisnya terbuang. */
export function misreadText(reason: Reason): string | null {
  if (reason.kind === "compare" && reason.operator === "=" && reason.right.startsWith("'")) {
    const text = unquoted(reason.right);
    if (text.toUpperCase() === "NULL") return "'NULL' dengan petik adalah teks biasa. Yang belum diisi dicari dengan IS NULL, tanpa petik.";
    if (/^[%_]|[%_]$/.test(text)) return `Tanda = tidak mengenal pola. Syarat ini hanya cocok dengan ${reason.column} yang persis tertulis “${text}”.`;
  }
  if (reason.kind === "like" && !reason.negated && reason.pattern.startsWith("'") && !/[%_]/.test(reason.pattern) && !onlyCaseDiffers(reason)) {
    return `Polanya tidak memakai % atau _, jadi hanya cocok dengan ${reason.column} yang persis “${unquoted(reason.pattern)}”.`;
  }
  if (reason.kind === "in" && reason.negated && reason.items.includes("NULL")) {
    return "Ada NULL di dalam NOT IN, jadi jawabannya tidak pernah pasti cocok. Tidak ada baris yang lolos dari syarat ini.";
  }
  if (reason.kind === "in" && !reason.negated && reason.items.length === 1 && /^'.*,.*'$/s.test(reason.items[0]!)) {
    return `Daftarnya hanya berisi satu teks, yaitu “${unquoted(reason.items[0]!)}”. Tiap nilai butuh petiknya sendiri.`;
  }
  return null;
}

const isDate = (value: string) => /^'\d{4}-\d{2}-\d{2}'/.test(value);
export const nounOf = (value: string) => (/^-?\d/.test(value) ? "angka" : isDate(value) ? "tanggal" : "nilai");

const unquoted = (value: string) => (/^'.*'$/s.test(value) ? value.slice(1, -1).replaceAll("''", "'") : value);
/** Nilai SQL seperti yang tampil di tabel: tanpa petik, dan angkanya bertitik. */
export const plainValue = (value: string) => (value.startsWith("'") ? unquoted(value) : prettyTest(value));

/** Lebih panjang dari ini terpotong di gerbang. */
const GATE_FITS = 52;

/** Tulisan di gerbang. Syarat gabungan yang panjang diringkas menjadi jawaban tiap bagiannya: "ya OR (tidak AND tidak)". */
export function gateText(test: Test): string {
  const text = prettyTest(test.text);
  return text.length > GATE_FITS && isCombined(test) ? answersOnly(test, true) : text;
}

const isCombined = ({ reason }: Test): boolean => reason?.kind === "and" || reason?.kind === "or" || (reason?.kind === "not" && isCombined(reason.part));

function answersOnly(test: Test, outermost = false): string {
  const { reason, verdict } = test;
  if (reason?.kind === "not") return `NOT ${answersOnly(reason.part)}`;
  if (reason?.kind !== "and" && reason?.kind !== "or") return answers[verdict].toLowerCase();
  const joined = reason.parts.map((part) => answersOnly(part)).join(` ${reason.kind.toUpperCase()} `);
  return outermost ? joined : `(${joined})`;
}

/** Angka ditulis seperti di tabel, misalnya 15.000. Hasil AVG yang panjang ikut dibulatkan. Teks di dalam petik tidak diubah. */
export const prettyTest = (text: string) =>
  text.replace(/'(?:[^']|'')*'|(?<![\w.])(?:\d{4,}|\d+\.\d{4,})(?![\w.])/g, (part) => (part.startsWith("'") ? part : formatCell(part, true)));
