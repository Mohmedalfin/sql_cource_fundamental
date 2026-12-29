/** Kalimat di atas panggung "Hasilmu": apa yang sedang terjadi, atau kenapa barisnya salah. */
import type { AnswerCheck } from "../../engine/grade";
import type { Trace } from "../../engine/trace/types";
import { limitTest, reversed, stageAt, touchesLimit, type Gate, type Moment, type StagedRow } from "../../stage/process";
import { misreadText, nounOf, onlyCaseDiffers, ownedBy, plainValue, sentenceStart, tellRow } from "./condition-text";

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
    if (gate?.asking) return plain(testCaption(gate));
    if (gate && moment.asked) {
      const row = rows.filter((item) => item.key === gate.key);
      return row[0]?.problem ? explainGate(gate, row, true) : plain(testCaption(gate));
    }
    if (blamed && gate) return explainGate(gate, rows);
    return plain(`Setiap baris diuji. ${step.stats.rowsOut} lolos, ${step.dropped.length} terbuang.`);
  }
  if (step.kind === "limit" && blamed) return listed(rows, "missing", "terpotong LIMIT, padahal diminta soal.");
  if (moment.step === trace.steps.length - 1) return plain(describeResult(check));
  if (step.kind === "sort") return plain("Baris yang tersisa diurutkan.");
  return plain(`Dari baris yang tersisa, hanya kolom ${new Intl.ListFormat("id").format(trace.result.columns)} yang ditampilkan.`);
}

const plain = (text: string): Caption => ({ text, names: [] });

/** Satu baris di gerbang: isinya, lalu kenapa ia lolos atau masuk kolam. Dipakai di Materi dan Hasilmu. */
export function testCaption({ name, verdict, whole }: Gate): string {
  const { facts, judgement } = tellRow(sentenceStart(name), whole, verdict);
  return `${facts} ${judgement}, jadi ${verdict === "true" ? "lolos" : "masuk kolam"}.`;
}

/** Kenapa baris di gerbang ini lolos atau terbuang, padahal soal meminta sebaliknya. `asked`: hanya baris ini yang dibahas. */
function explainGate(gate: Gate, rows: StagedRow[], asked = false): Caption {
  const lost = gate.verdict !== "true";
  const name = sentenceStart(gate.name);
  const names = [name];
  const reason = (limitTest(gate.tests) ?? gate.test)?.reason;
  const misread = lost && reason && misreadText(reason);
  if (misread) return plain(misread);
  if (reason && "left" in reason) {
    const owned = ownedBy(reason.column);
    if (reason.kind === "compare" && reason.right === "NULL") {
      return plain("Dibandingkan dengan NULL, jawabannya selalu tidak diketahui. Jadi tidak ada baris yang lolos.");
    }
    if (gate.verdict === "unknown" && reason.left === "NULL") {
      return { text: `${name} terbuang karena ${owned} belum diisi (NULL). Jawaban syaratnya tidak diketahui, dan WHERE hanya meloloskan yang pasti cocok.`, names };
    }
    if (reason.kind === "between" && lost && !reason.negated && reversed(reason)) {
      const noun = nounOf(reason.low);
      return plain(`Tidak ada ${noun} yang mulai dari ${plainValue(reason.low)} dan berhenti di ${plainValue(reason.high)}, jadi semua baris terbuang.`);
    }
    if (touchesLimit(reason)) {
      const sign = reason.kind === "compare" ? `Tanda ${reason.operator}` : reason.negated ? "NOT BETWEEN" : "BETWEEN";
      const same = reason.kind === "compare" ? `${nounOf(reason.left)} yang sama` : `${nounOf(reason.left)} batasnya`;
      const effect = lost ? `tidak menghitung ${same}, jadi barisnya terbuang.` : `ikut menghitung ${same}, jadi barisnya lolos, padahal tidak diminta.`;
      return { text: `${name} ${owned} tepat ${plainValue(reason.left)}. ${sign} ${effect}`, names };
    }
  }
  const alone = rows.filter((row) => row.problem === (lost ? "missing" : "extra")).length === 1;
  const simple = gate.whole?.reason?.kind === "compare";
  const wrongCase = reason !== undefined && onlyCaseDiffers(reason);
  if (gate.whole?.reason && (asked || wrongCase || (alone && !simple))) {
    const { facts, judgement } = tellRow(name, wrongCase ? gate.test : gate.whole, gate.verdict);
    return { text: `${facts} ${judgement}, jadi ${lost ? "terbuang, padahal diminta" : "lolos, padahal tidak diminta"} soal.`, names };
  }
  return lost
    ? listed(rows, "missing", "terbuang di sini, padahal diminta soal.")
    : listed(rows, "extra", "lolos di sini, padahal tidak diminta soal.");
}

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
    difference?.values && `Isi kolom ${new Intl.ListFormat("id").format(difference.values)} belum sama dengan yang diminta.`,
    !difference?.values && difference?.columns === "different" && "Kolomnya belum sama dengan yang diminta.",
    difference?.columns === "reordered" && "Urutan kolomnya belum sama dengan yang diminta.",
    difference?.missing.length && "Yang bergaris putus-putus diminta soal, tetapi tidak ada di hasilmu.",
    difference?.extra.length && "Yang bertanda merah ikut tampil, padahal tidak diminta.",
  ];
  return parts.filter(Boolean).join(" ");
}
