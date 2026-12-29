/** Kalimat di atas panggung "Hasilmu": apa yang sedang terjadi, atau kenapa barisnya salah. */
import type { AnswerCheck } from "../../engine/grade";
import type { Trace } from "../../engine/trace/types";
import { stageAt, type Gate, type Moment, type StagedRow } from "../../stage/process";

export type Caption = { text: string; names: string[] };

const MOST_NAMED = 3;

/** Trace di dalam `check` harus lolos canStage. */
export function captionOf(check: AnswerCheck, moment: Moment): Caption {
  const trace = check.trace!;
  const step = trace.steps[moment.step]!;
  const { rows, gate } = stageAt(trace, moment, { cause: check.cause });
  const blamed = moment.step === check.cause?.step;

  if (step.kind === "scan") {
    const table = step.rowsOut[0]?.sources[0]?.table;
    if (!table) return plain("Tabelnya kosong, jadi tidak ada baris yang diambil.");
    const filtered = trace.steps.some((item) => item.kind === "filter");
    return plain(`Semua baris di tabel ${table} diambil${filtered ? " dulu. Belum ada yang dibuang." : "."}`);
  }
  if (step.kind === "filter") {
    if (gate?.asking) return plain(`Gerbang WHERE menguji ${gate.name}. ${fates[gate.verdict]}`);
    if (blamed && gate) return explainGate(gate, rows);
    return plain(`Setiap baris diuji. ${step.stats.rowsOut} lolos, ${step.dropped.length} terbuang.`);
  }
  if (step.kind === "limit" && blamed) return listed(rows, "missing", "terpotong LIMIT, padahal diminta soal.");
  if (moment.step === trace.steps.length - 1) return plain(describeResult(check));
  if (step.kind === "sort") return plain("Baris yang tersisa diurutkan.");
  return plain(`Dari baris yang tersisa, hanya kolom ${new Intl.ListFormat("id").format(trace.result.columns)} yang ditampilkan.`);
}

const plain = (text: string): Caption => ({ text, names: [] });

const fates = {
  true: "Syaratnya cocok, jadi lolos.",
  false: "Syaratnya tidak cocok, jadi masuk kolam.",
  unknown: "Isinya NULL, jadi syaratnya tidak pernah benar. Masuk kolam.",
};

/** Kalimat ujian satu baris di Materi, dengan nilai kolomnya. */
export function testCaption({ name, verdict, test }: Gate): string {
  const compare = test?.compare;
  if (!compare) return `${name}. ${fates[verdict]}`;
  const value = compare.left === "NULL" ? "belum diisi" : prettyTest(compare.left).replace(/^'|'$/g, "").replaceAll("''", "'");
  const fate = verdict === "true" ? "Cocok, jadi lolos." : "Tidak cocok, jadi masuk kolam.";
  return `${name}, ${ownedBy(compare.column)} ${value}. ${fate}`;
}

/** "harganya", tetapi "menu_id-nya". */
const ownedBy = (column: string) => (/^[a-z]+$/.test(column) ? `${column}nya` : `${column}-nya`);

/** Kenapa baris di gerbang ini lolos atau terbuang, padahal soal meminta sebaliknya. */
function explainGate(gate: Gate, rows: StagedRow[]): Caption {
  const compare = gate.test?.compare;
  const lost = gate.verdict !== "true";
  const name = sentenceStart(gate.name);
  const names = [name];
  const owned = compare && ownedBy(compare.column);
  if (compare && gate.verdict === "unknown" && compare.left === "NULL") {
    const text = `${name} terbuang karena ${owned} belum diisi (NULL). NULL tidak bisa dibandingkan, jadi syaratnya tidak pernah benar.`;
    return { text, names };
  }
  if (compare && compare.left === compare.right) {
    const isNumber = /^-?\d/.test(compare.left);
    const same = `${isNumber ? "angka" : "nilai"} yang sama`;
    const effect = lost
      ? `tidak menghitung ${same}, jadi barisnya terbuang.`
      : `ikut menghitung ${same}, jadi barisnya lolos, padahal tidak diminta.`;
    return { text: `${name} ${owned} tepat ${prettyTest(compare.left)}. Tanda ${compare.operator} ${effect}`, names };
  }
  return lost
    ? listed(rows, "missing", "terbuang di sini, padahal diminta soal.")
    : listed(rows, "extra", "lolos di sini, padahal tidak diminta soal.");
}

const sentenceStart = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

function listed(rows: StagedRow[], problem: "missing" | "extra", ending: string): Caption {
  const all = rows.filter((row) => row.problem === problem).map((row) => row.name);
  const names = all.slice(0, MOST_NAMED).map((name, index) => (index === 0 ? sentenceStart(name) : name));
  const rest = all.length - names.length;
  const list = new Intl.ListFormat("id").format(rest > 0 ? [...names, `${rest} lainnya`] : names);
  return { text: `${list} ${ending}`, names };
}

/** Hasil akhir dibandingkan dengan permintaan soal. Dipakai juga saat prosesnya tidak bisa digambar. */
export function describeResult({ trace, verdict }: AnswerCheck): string {
  const count = (trace as Trace).result.rows.length;
  if (verdict.status === "correct") return `Hasilmu ${count} baris, sama dengan yang diminta.`;
  const difference = verdict.status === "wrong" ? verdict.difference : null;
  const parts = [
    `Hasilmu ${count} baris.`,
    difference?.missing.length && "Yang bergaris putus-putus diminta soal, tetapi tidak ada di hasilmu.",
    difference?.extra.length && "Yang bertanda merah ikut tampil, padahal tidak diminta.",
  ];
  return parts.filter(Boolean).join(" ");
}

/** Angka ditulis seperti di tabel, misalnya 15.000. Teks di dalam petik tidak diubah. */
export const prettyTest = (text: string) =>
  text.replace(/'(?:[^']|'')*'|(?<![\w.])\d{4,}(?![\w.])/g, (part) =>
    part.startsWith("'") ? part : part.replace(/\B(?=(\d{3})+$)/g, "."));
