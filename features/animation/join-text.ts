/** Kalimat di atas panggung JOIN: siapa bertemu siapa, siapa yang tidak punya pasangan, dan kenapa pasangannya keliru. */
import type { AnswerCheck } from "@/engine/grade";
import { nameInside, nounOf, type JoinSide, type JoinView } from "@/stage/join";
import type { Moment } from "@/stage/process";
import type { SqlValue } from "@/engine/database";
import type { Cause } from "@/engine/trace/types";
import { sentenceStart } from "./condition-text";
import { describeResult, inWords, plain, type Caption } from "./process-text";
import { formatCell } from "./table-rows";

const MOST_NAMED = 3;
/** Akhiran "-nya" yang tidak pindah ke baris berikutnya setelah tanda hubungnya. */
export const NYA = "-\u2060nya";
const list = new Intl.ListFormat("id");

/** Nama orang atau menu ditebalkan, sebutan bernomor tidak. */
const told = (name: string, side: JoinSide) => {
  const inside = nameInside(name, side);
  return inside === name ? `**${name}**` : inside;
};

/** "pesanan 3 dan 7", atau "**Dimas** dan **Eka**". Null kalau terlalu banyak untuk disebut. Nama yang sama disebut sekali. */
function named(rows: number[], side: JoinSide): string | null {
  const names = [...new Set(rows.map((row) => told(side.rows[row]!.name, side)))];
  if (names.length > MOST_NAMED) return null;
  const [noun] = names[0]?.split(" ") ?? [];
  return /^[a-z]/.test(noun ?? "") && names.every((name) => name.startsWith(`${noun} `)) ? `${noun} ${list.format(names.map((name) => name.slice(noun!.length + 1)))}` : list.format(names);
}

const figure = (value: unknown) => formatCell(value as SqlValue, /^-?\d+(\.\d+)?$/.test(String(value)));

/** Nilai kunci satu baris. Hanya untuk ON dengan satu pasang kolom. */
function keyOf({ tables, holder, rows }: JoinSide, row: number): { column: string; value: unknown } | null {
  const { columns, keys: [at, ...others] } = tables[holder]!;
  return at === undefined || others.length > 0 ? null : { column: columns[at]!, value: rows[row]!.cells[holder]?.[at] ?? null };
}

/** Kalimat di Hasilmu. Trace di dalam `check` harus lolos canJoin. */
export function joinCaption(check: AnswerCheck, view: JoinView, moment: Moment): Caption {
  const trace = check.trace!;
  const step = trace.steps[moment.step]!;
  if (view.phase === "from") return plain(`Semua baris di tabel ${view.sides[0].tables[0]!.name} diambil.`);
  if (view.asked && view.asked.side === 0 && check.cause?.pairs) {
    const wrong = wrongPairText(view, check.cause.pairs.keys);
    if (wrong) return wrong;
  }
  const matching = matchingText(view);
  if (matching) return plain(matching);
  if (view.phase === "merged") return plain(mergedText(view));
  const cut = view.results.filter((row) => row.problem === "missing").length;
  if (cut > 0) return plain(`${sentenceStart(inWords(cut))} baris terpotong LIMIT, padahal diminta soal.`);
  if (moment.step === trace.steps.length - 1 && blamesPairs(check)) return plain(`Hasilmu ${trace.result.rows.length} baris, tetapi pasangannya salah. Yang bertanda merah tidak diminta soal.`);
  if (moment.step === trace.steps.length - 1) return plain(describeResult(check));
  if (step.kind === "sort") return plain("`ORDER BY` menukar tempat barisnya.");
  return plain(`Dari baris yang sudah menyatu, hanya kolom ${list.format(trace.result.columns)} yang ditampilkan.`);
}

/** Pasangannya salah, dan itu kelihatan dari baris yang tidak diminta. Baris yang hilang tidak perlu ditulis lagi, karena jumlahnya bisa dua kali lipat. */
export const blamesPairs = ({ verdict, cause }: AnswerCheck) =>
  cause?.pairs !== undefined && verdict.status === "wrong" && verdict.difference.extra.length > 0;

/** Selama garisnya terlihat. Null di saat yang lain. Dipakai di Materi dan Hasilmu. */
export function matchingText(view: JoinView): string | null {
  if (view.phase === "first") return firstText(view);
  if (view.asked) return askedText(view, view.asked);
  return view.phase === "lines" ? linesText(view) : null;
}

/** Baris ini mencari apa di tabel seberang. */
function searchText(from: JoinSide, row: number, to: JoinSide): string {
  const [mine, other] = [keyOf(from, row), keyOf(to, 0)];
  const noun = nounOf(to);
  if (!mine || !other) return `mencari ${noun} yang cocok dengan syarat di \`ON\``;
  return other.column === "id" ? `mencari ${noun} nomor ${figure(mine.value)}` : `mencari ${noun} yang \`${other.column}\`${NYA} ${figure(mine.value)}`;
}

function firstText({ sides: [left, right], lines: [line] }: JoinView): string {
  const { left: from, right: to } = line!;
  return `Tabel ${right.tables[0]!.name} datang di sebelahnya. ${left.rows[from]!.name} ${searchText(left, from, right)}, lalu bertemu ${told(right.rows[to]!.name, right)}.`;
}

function linesText({ sides, lines }: JoinView): string {
  const [left, right] = sides;
  const [nounLeft, nounRight] = [nounOf(left), nounOf(right)];
  if (left.rows.length === 0) return "Belum ada baris yang bisa disambungkan, karena JOIN sebelumnya kosong.";
  if (lines.length === 0) return `Tidak ada garis, karena tidak ada ${nounRight} yang cocok dengan ${nounLeft} mana pun.`;
  const matched = new Set(lines.map((line) => line.left));
  const alone = sides.map((side, at) => side.rows.flatMap((_, row) => (lines.some((line) => (at === 0 ? line.left : line.right) === row) ? [] : [row]))) as [number[], number[]];
  const found = `${sentenceStart(inWords(matched.size))} ${nounLeft} menemukan ${nounRight}nya.`;
  const [first, second] = alone.map((rows, at) => rows.length > 0 && (named(rows, sides[at]!) ?? `${inWords(rows.length)} ${[nounLeft, nounRight][at]}`));
  const copies = lines.length - matched.size;
  const many = copies > 0 && ` Garisnya ${lines.length}, karena ada ${nounLeft} yang ${nounRight}nya lebih dari satu.`;
  const without = first && second ? ` ${sentenceStart(first)} tidak punya garis, begitu juga ${second}.` : first || second ? ` ${sentenceStart((first || second) as string)} tidak punya garis.` : "";
  return `${found}${many || ""}${without}`;
}

/** Garis milik satu baris yang ditekan user. */
function askedText({ sides, lines }: JoinView, { side, row }: NonNullable<JoinView["asked"]>): string {
  const [own, other] = side === 0 ? sides : [sides[1], sides[0]];
  const { name } = own.rows[row]!;
  const partners = lines.filter((line) => !line.faded && line.kind !== "wanted").map((line) => (side === 0 ? line.right : line.left));
  const key = keyOf(own, row);
  const noun = nounOf(other);
  if (partners.length === 0) {
    if (key?.value === null) return `${name} tidak punya garis, karena \`${key.column}\`${NYA} NULL.`;
    return `${name} tidak punya garis. Ia ${searchText(own, row, other)}, dan tidak ada yang cocok.`;
  }
  const met = named(partners, other) ?? `${inWords(partners.length)} ${noun}`;
  const many = partners.length > 1 ? ` Setelah menyatu, ia muncul ${inWords(partners.length)} kali.` : "";
  return `${name} ${searchText(own, row, other)}, lalu bertemu ${met}.${many}`;
}

export function mergedText({ sides: [left, right], merged, pool, halves }: JoinView): string {
  if (merged === 0) return "Tidak ada yang tersambung, jadi tidak ada baris yang menyatu.";
  const guarded = halves.some((half) => half.row === null) ? " Yang dijaga tetap ikut, dan separuh barisnya diisi NULL." : "";
  const alone = pool ? " Yang tidak punya pasangan masuk kolam." : "";
  if (left.tables.length === 1) return `Dua baris yang tersambung menyatu menjadi satu baris panjang.${guarded}${alone}`;
  return `${countText(left, right, merged)}${guarded}${alone}`;
}

/** JOIN kedua dan seterusnya: jumlah barisnya bertambah, tetap, atau berkurang. */
function countText(left: JoinSide, right: JoinSide, merged: number): string {
  const before = left.rows.length;
  if (merged > before) return `${sentenceStart(inWords(before))} baris menjadi ${inWords(merged)}, karena ${nounOf(left)} yang ${nounOf(right)}nya lebih dari satu tersalin.`;
  if (merged < before) return `${sentenceStart(inWords(before))} baris menjadi ${inWords(merged)}, karena ada yang tidak menemukan ${nounOf(right)}nya.`;
  return `Satu baris sekarang berisi ${inWords(left.tables.length + 1)} tabel. Jumlahnya tetap ${inWords(merged)}.`;
}

/** Null kalau pasangan baris yang ditanyakan sudah benar. */
function wrongPairText({ sides: [left, right], lines, asked }: JoinView, keys: NonNullable<Cause["pairs"]>["keys"]): Caption | null {
  const own = lines.filter((line) => line.left === asked!.row && !line.faded);
  const made = own.filter((line) => line.kind !== "wanted");
  const [wrong, wanted] = [own.filter((line) => line.kind === "wrong"), own.filter((line) => line.kind === "wanted")];
  if (wrong.length + wanted.length === 0) return null;
  const row = left.rows[asked!.row]!;
  const partner = (line: { right: number }) => told(right.rows[line.right]!.name, right);
  const [mine, key] = [keyOf(left, asked!.row), keys.length === 1 ? keys[0]! : null];
  const noun = nounOf(right);

  const happened = wrong.length > 0
    ? `tersambung ke ${wrong.length > MOST_NAMED ? `${inWords(wrong.length)} ${noun}` : list.format(wrong.map(partner))}${mine ? ` karena nomornya sama-sama ${figure(mine.value)}` : ""}.`
    : made.length > 0 ? `baru tersambung ke ${list.format(made.slice(0, MOST_NAMED).map(partner))}.` : "tidak tersambung ke siapa pun.";
  return { text: `${row.name} ${happened} ${shouldText()}`, names: [row.name] };

  function shouldText(): string {
    const part = left.tables.findIndex((table) => table.name === key?.table);
    const value = key && (row.cells[part]?.[left.tables[part]!.columns.indexOf(key.left)] ?? null);
    const expected = wanted.length > MOST_NAMED ? `${inWords(wanted.length)} ${noun}` : list.format(wanted.map(partner));
    if (!key) return wanted.length > 0 ? `Seharusnya ${expected}.` : "Seharusnya pasangan ini tidak ada.";
    if (value === null) return `Padahal \`${key.left}\`${NYA} NULL, jadi seharusnya tidak ikut.`;
    if (wanted.length === 0) return `Tidak ada ${noun} yang cocok dengan \`${key.left}\`${NYA}, jadi seharusnya tidak ikut.`;
    return key.right === "id"
      ? `Padahal \`${key.left}\`${NYA} ${figure(value)}, yaitu ${expected}.`
      : `Yang \`${key.right}\`${NYA} ${figure(value)} adalah ${expected}.`;
  }
}
