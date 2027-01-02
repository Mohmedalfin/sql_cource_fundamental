/** Kalimat di atas panggung "Hasilmu": apa yang sedang terjadi, atau kenapa barisnya salah. */
import type { AnswerCheck } from "@/engine/grade";
import type { Cause, Trace } from "@/engine/trace/types";
import { isSole, limitTest, reversed, stageAt, touchesLimit, type Gate, type Moment, type StagedRow, type StageView } from "@/stage/process";
import { canTray, trayStageAt, type TrayView } from "@/stage/trays";
import { countTitle, readCall } from "@/stage/summary";
import type { SqlValue } from "@/engine/database";
import { misreadText, nounOf, onlyCaseDiffers, ownedBy, plainValue, sentenceStart, tellRow } from "./condition-text";
import { formatCell } from "./table-rows";

export type Caption = { text: string; names: string[] };

const MOST_NAMED = 3;

/** Trace di dalam `check` harus lolos canStage atau canTray. */
export function captionOf(check: AnswerCheck, moment: Moment): Caption {
  const trace = check.trace!;
  const step = trace.steps[moment.step]!;
  // Sampai WHERE, barisnya belum naik nampan, jadi kalimatnya sama dengan query tanpa GROUP BY.
  if (step.kind !== "scan" && step.kind !== "filter" && canTray(trace)) return trayCaption(check, moment);
  const view = stageAt(trace, moment, { cause: check.cause });
  const { rows, gate } = view;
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
    if (blamed && check.cause!.tooEarly) return plain(tooEarlyText);
    if (blamed && gate) return explainGate(gate, rows);
    return plain(`Setiap baris diuji. ${step.stats.rowsOut} lolos, ${step.dropped.length} terbuang.`);
  }
  if (isSole(step)) return countingCaption(check, view, blamed);
  if (step.kind === "limit" && blamed) return listed(rows, "missing", "terpotong LIMIT, padahal diminta soal.");
  if (view.tray && check.verdict.status === "correct") return plain("Satu nampan menjadi satu baris hasil, sama dengan yang diminta.");
  if (moment.step === trace.steps.length - 1) return plain(describeResult(check));
  if (view.tray) return plain("Satu nampan menjadi satu baris hasil.");
  if (step.kind === "sort") return plain("Baris yang tersisa diurutkan.");
  return plain(`Dari baris yang tersisa, hanya kolom ${new Intl.ListFormat("id").format(trace.result.columns)} yang ditampilkan.`);
}

/** Semua baris di satu nampan: saat baru naik, lalu tiap hitungan di notanya. */
function countingCaption({ cause }: AnswerCheck, view: StageView, blamed: boolean): Caption {
  const written = countingText(view);
  if (blamed && cause!.grouping) return plain(groupingText(cause!.grouping));
  if (written === null) {
    if (blamed && view.rows.some((row) => row.problem)) return listed(view.rows, "extra", "ikut naik ke nampan, padahal tidak diminta soal.");
    if (view.tray!.seats.length === 0) return plain("Tidak ada baris yang lolos, jadi nampannya kosong.");
    return plain(view.pool ? "Hanya baris yang lolos yang naik ke nampan." : "Tidak ada `GROUP BY`, jadi semua baris naik ke satu nampan.");
  }
  const active = view.tray!.notes.find((note) => note.state === "active")!;
  const place = active.problem && cause!.counts!.find(({ label }) => countTitle(label) === active.title)?.column;
  return plain(place ? `${written} Untuk ${place}, soal meminta hitungan yang lain.` : written);
}

const figure = (value: unknown) => formatCell(value as SqlValue, /^-?\d+(\.\d+)?$/.test(String(value)));

/** Hitungan yang sedang ditulis di notanya, dan baris mana yang dipakainya. Null kalau belum ada. Dipakai di Materi dan Hasilmu. */
export function countingText({ tray, rows }: StageView): string | null {
  const note = tray?.phase === "seated" && tray.notes.find((item) => item.state === "active");
  if (!note) return null;
  const { seats } = tray;
  const title = `\`${note.title}\``;
  if (seats.length === 0) return note.value === null ? `Tidak ada yang bisa dihitung, jadi ${title} menghasilkan NULL.` : `Nampannya kosong, jadi ${title} menghasilkan ${figure(note.value)}.`;
  const call = readCall(note.title);
  if (!call) return `${title} dihitung dari ${seats.length} baris di atas nampan.`;
  const { name, distinct, column } = call;
  if (column === null) return `${title} menghitung barisnya. Isinya tidak dilihat. Ada ${seats.length} baris.`;
  const used = seats.filter((seat) => seat.used);
  const names = (chosen: typeof seats) => chosen.map((seat) => rows.find((row) => row.key === seat.key)!.name);
  if (name === "MIN" || name === "MAX") {
    const found = used.length === 0 ? "Semuanya NULL" : used.length === 1 ? `${names(used)[0]}` : `${figure(note.value)}, ada di ${used.length} baris`;
    return `${title} membandingkan semua ${column}, lalu memilih yang ${extremes(note.value)[name]}: ${found}.`;
  }
  const empty = seats.filter((seat) => seat.shown === null);
  const skipped = empty.length === 0 ? "" : empty.length <= MOST_NAMED ? ` NULL dilewati: ${list.format(names(empty))}.` : ` ${empty.length} baris berisi NULL, jadi dilewati.`;
  if (distinct) return `${title} memakai isi yang sama sekali saja. Dari ${seats.length} baris, ${used.length} yang dipakai.`;
  if (name === "COUNT") return `${title} menghitung baris yang ${ownedBy(column)} terisi. Ada ${figure(note.value)}.${skipped}`;
  if (name === "SUM") return `${title} menjumlahkan isi kolom ${column} dari ${empty.length === 0 ? "semua" : used.length} baris.${skipped}`;
  return `${title} membagi jumlah ${column} dengan banyaknya, yaitu ${used.length} baris.${skipped}`;
}

/** Tanggal tidak punya yang terkecil, tetapi punya yang paling awal. */
const extremes = (value: unknown) => {
  const text = String(value);
  if (isDay(text)) return { MIN: "paling awal", MAX: "paling akhir" };
  return /^-?\d/.test(text) ? { MIN: "terkecil", MAX: "terbesar" } : { MIN: "pertama menurut abjad", MAX: "terakhir menurut abjad" };
};

/** Baris yang berkumpul di nampan, notanya, lalu hasilnya. */
function trayCaption(check: AnswerCheck, moment: Moment): Caption {
  const trace = check.trace!;
  const { cause } = check;
  const view = trayStageAt(trace, moment, { cause });
  if (view.phase === "gathered") return plain(gatherCaption(view));
  if (trace.steps[moment.step]!.kind === "having") return havingCaption(view, moment, moment.step === cause?.step);
  if (view.phase === "counted") {
    const strays = view.rows.filter((row) => row.problem === "extra");
    if (moment.step === cause?.step && strays.length > 0) return listed(strays, "extra", "ikut naik ke nampan, padahal tidak diminta soal.");
    if (moment.step === cause?.step && !cause.grouping && !cause.counts) return listed(view.trays, "extra", "tidak diminta soal. Belum ada HAVING yang mengujinya.");
    if (moment.step !== cause?.step) return plain(view.counts.length > 0 ? countCaption(view) : gatherCaption(view));
    return cause.grouping ? plain(groupingText(cause.grouping)) : wrongNotes(view);
  }
  if (trace.steps[moment.step]!.kind === "limit" && view.limit!.at !== null) return limitCaption(check, view, moment.step === cause?.step);
  const trays = view.results.length;
  if (check.verdict.status === "correct" && trays === 0) return plain("Tidak ada baris hasil, sama dengan yang diminta.");
  const became = `${sentenceStart(inWords(trays))} nampan menjadi ${inWords(trays)} baris hasil`;
  const sorting = trace.steps[moment.step]!.kind === "sort";
  const order = sorting ? orderText(view) : "";
  if (moment.step < trace.steps.length - 1) {
    if (sorting) return plain(`\`ORDER BY\` menukar tempat barisnya${order && `: ${order}`}.`);
    return plain(trace.steps.some((step) => step.kind === "sort") ? `${became}. Urutannya belum diatur.` : `${became}.`);
  }
  if (check.verdict.status === "correct") {
    if (sorting) return plain(order ? `Urutannya ${order}. Sama dengan yang diminta.` : "Baris hasilnya diurutkan, dan semuanya sama dengan yang diminta.");
    return plain(`${became}, sama dengan yang diminta.`);
  }
  return plain(describeResult(check));
}

const list = new Intl.ListFormat("id");
const words = ["nol", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas", "dua belas"];
export const inWords = (count: number) => words[count] ?? String(count);
/** "penjualan terbesar dulu, lalu kategori dari A". Kosong kalau kolomnya tidak ditampilkan. */
function orderText({ sorted, resultColumns, results }: TrayView): string {
  return sorted.map(({ column, descending }) => {
    const value = String(results.map((row) => row.cells[column]).find((cell) => cell !== null) ?? "");
    const way = isDay(value) ? (descending ? "paling akhir dulu" : "paling awal dulu") : /^-?\d/.test(value) ? (descending ? "terbesar dulu" : "terkecil dulu") : descending ? "dari Z" : "dari A";
    return `${resultColumns[column]} ${way}`;
  }).join(", lalu ");
}
const isDay = (text: string) => /^\d{4}-\d\d-\d\d/.test(text);

/** Baris yang diambil LIMIT, atau kenapa yang diminta terpotong. */
function limitCaption({ expected }: AnswerCheck, { results, trays, limit }: TrayView, blamed: boolean): Caption {
  const [taken, cut] = [results.filter((row) => !row.cut), results.filter((row) => row.cut)];
  const text = `\`${limit!.text}\``;
  if (blamed) {
    const judged = results.filter((row) => row.problem).map((row): Judged => ({ name: trays.find((tray) => tray.key === row.key)!.name, problem: row.cut ? "missing" : "extra" }));
    const missing = judged.some((row) => row.problem === "missing");
    const why = taken.length === expected.rows.length ? "Periksa urutannya." : `LIMIT-nya terlalu ${taken.length < expected.rows.length ? "kecil" : "besar"}.`;
    return missing ? listed(judged, "missing", `terpotong, padahal diminta soal. ${why}`) : listed(judged, "extra", `ikut diambil, padahal tidak diminta soal. ${why}`);
  }
  if (cut.length === 0) return plain(`Barisnya hanya ${inWords(taken.length)}, jadi ${text} tidak memotong apa pun.`);
  if (taken.length === 0) return plain(`${text} tidak mengambil satu baris pun.`);
  const rest = sentenceStart(inWords(cut.length));
  if (/\bOFFSET\b/i.test(limit!.text)) return plain(`${text} mengambil ${inWords(taken.length)} baris. ${rest} lainnya tidak ikut ke hasil.`);
  return plain(`${text} mengambil ${inWords(taken.length)} baris teratas. ${rest} di bawahnya tidak ikut ke hasil.`);
}

/** Isi nampan seperti yang tertulis di labelnya. */
const labelOf = ({ values }: TrayView["trays"][number]) => values.map((value) => value ?? "NULL").join(" · ");

/** Nampan diuji satu per satu, lalu nasib semuanya. */
function havingCaption(view: TrayView, { asked }: Moment, blamed: boolean): Caption {
  const { gate, trays } = view;
  if (gate?.asking) return plain(testCaption(gate));
  if (gate && asked) {
    const tray = trays.filter((item) => item.key === gate.key);
    return tray[0]?.problem ? explainGate(gate, tray, true) : plain(testCaption(gate));
  }
  if (gate && blamed) return explainGate(gate, trays);
  const lost = trays.filter((tray) => tray.state === "dropped").length;
  if (lost === 0) return plain("`HAVING` menguji nampannya, bukan barisnya. Semua nampan lolos.");
  if (lost === trays.length) return plain("`HAVING` menguji nampannya, bukan barisnya. Tidak ada nampan yang lolos.");
  return plain(`\`HAVING\` menguji nampannya, bukan barisnya. ${sentenceStart(inWords(trays.length - lost))} lolos, ${inWords(lost)} terbuang bersama isinya.`);
}

/** Baris baru saja naik ke nampannya. Dipakai di Materi dan Hasilmu. */
export function gatherCaption({ by, trays, pool, vanished }: TrayView): string {
  if (trays.length === 0) return "Tidak ada baris yang lolos, jadi tidak ada nampan.";
  if (pool && pool.rows > 0) {
    const told = `Hanya baris yang lolos yang naik ke nampan, satu nampan untuk tiap ${by.length === 1 ? by[0] : `pasangan ${list.format(by)}`}.`;
    const names = vanished.map((value) => String(value ?? "NULL"));
    if (names.length === 0 || names.length > MOST_NAMED) return told;
    return `${told} ${sentenceStart(by[0]!.replace(/_id$/i, ""))} ${list.format(names)} tidak punya nampan, karena semua barisnya di kolam.`;
  }
  const told = by.length === 1
    ? `Tiap ${by[0]} punya nampan sendiri. Baris yang ${ownedBy(by[0]!)} sama naik ke nampan yang sama.`
    : `Satu nampan untuk tiap pasangan ${list.format(by)}.`;
  return trays.some(({ values }) => values.includes(null)) ? `${told} NULL juga punya nampan sendiri.` : told;
}

/** Apa yang ditulis di notanya. */
function countCaption({ counts, trays }: TrayView): string {
  if (counts.length > 1) return `Tiap nampan punya satu nota dengan ${inWords(counts.length)} hitungan, semuanya dari baris yang sama.`;
  const title = counts[0]!;
  const [, name, distinct, column] = /^(\w+)\((DISTINCT )?(.+)\)$/.exec(title) ?? [];
  if (title === "COUNT(*)") {
    const fullest = trays.reduce((most, tray) => (tray.size > most.size ? tray : most));
    return `\`COUNT(*)\` menghitung baris di tiap nampan. Di nampan ${labelOf(fullest)} ada ${fullest.size} baris.`;
  }
  const works: Record<string, string> = {
    COUNT: distinct ? `menghitung ${column} yang berbeda` : `menghitung ${column} yang sudah diisi`,
    SUM: `menjumlahkan ${column}`,
    AVG: `menghitung rata-rata ${column}`,
    MIN: `mencari ${column} yang paling kecil`,
    MAX: `mencari ${column} yang paling besar`,
  };
  return `\`${title}\` ${works[name ?? ""] ?? "dihitung"} di tiap nampan.`;
}

/** Kelompok yang dibuat dari kolom yang bukan diminta. Dipakai juga di penilaian. */
export function groupingText({ made, wanted, needless, lacking }: NonNullable<Cause["grouping"]>): string {
  if (needless.length > 0 && lacking.length > 0) return `Kelompoknya dibuat dari ${list.format(needless)}, padahal seharusnya dari ${list.format(lacking)}.`;
  const [size, told] = needless.length > 0
    ? ["kecil", `Kolom ${list.format(needless)} tidak perlu ada di GROUP BY.`]
    : ["besar", `Kolom ${list.format(lacking)} belum ada di GROUP BY.`];
  return made === wanted ? told : `Kelompoknya terlalu ${size}: ada ${made}, padahal yang diminta ${wanted}. ${told}`;
}

/** Nampannya benar, angka di notanya yang salah. */
function wrongNotes({ trays, counts }: TrayView): Caption {
  const wrong = trays.filter((tray) => tray.problem);
  const names = wrong.slice(0, MOST_NAMED).map(labelOf);
  // COUNT(kolom) melewati NULL, jadi angkanya lebih kecil dari isi nampannya.
  const skipping = counts.findIndex((title) => /^COUNT\((?!DISTINCT |\*)/.test(title));
  const first = wrong[0];
  if (skipping !== -1 && first && Number(first.counts[skipping]) < first.size) {
    return { text: `\`${counts[skipping]}\` melewati NULL. Di nampan ${names[0]} ada ${first.size} baris, tetapi notanya ${first.counts[skipping]}.`, names: names.slice(0, 1) };
  }
  const rest = wrong.length - names.length;
  return { text: `Nampannya sudah benar, hitungannya belum. Periksa nota ${list.format(rest > 0 ? [...names, `${rest} lainnya`] : names)}.`, names };
}

export const plain = (text: string): Caption => ({ text, names: [] });

/** Satu baris di gerbang: isinya, lalu kenapa ia lolos atau masuk kolam. Dipakai di Materi dan Hasilmu. */
export function testCaption({ of, name, verdict, whole }: Gate): string {
  const { facts, judgement } = tellRow(sentenceStart(name), whole, verdict);
  // Yang gagal ditulis pendek supaya satu baris di laptop kecil: kalau menjadi dua, nampannya bergeser di tengah ujian.
  if (of === "tray") return `${facts} ${judgement}, jadi ${verdict === "true" ? "nampannya lolos" : "masuk kolam"}.`;
  return `${facts} ${judgement}, jadi ${verdict === "true" ? "lolos" : "masuk kolam"}.`;
}

/** Syarat untuk hitungan yang ditulis di WHERE. Dipakai juga di penilaian. */
export const tooEarlyText = "WHERE menguji barisnya satu per satu, sebelum ada yang dihitung. Syarat untuk hitungan tiap kelompok ditulis di HAVING.";

/** Kenapa baris di gerbang ini lolos atau terbuang, padahal soal meminta sebaliknya. `asked`: hanya baris ini yang dibahas. */
function explainGate(gate: Gate, rows: Judged[], asked = false): Caption {
  const [subject, clause] = gate.of === "tray" ? ["nampannya", "HAVING"] : ["barisnya", "WHERE"];
  const lost = gate.verdict !== "true";
  const name = sentenceStart(gate.name);
  const names = [name];
  const reason = (limitTest(gate.tests) ?? gate.test)?.reason;
  const misread = lost && reason && misreadText(reason);
  if (misread) return plain(misread);
  if (reason && "left" in reason) {
    const owned = ownedBy(reason.column);
    if (reason.kind === "compare" && reason.right === "NULL") {
      return plain(`Dibandingkan dengan NULL, jawabannya selalu tidak diketahui. Jadi tidak ada ${gate.of === "tray" ? "nampan" : "baris"} yang lolos.`);
    }
    if (gate.verdict === "unknown" && reason.left === "NULL") {
      return { text: `${name} terbuang karena ${owned} belum diisi (NULL). Jawaban syaratnya tidak diketahui, dan ${clause} hanya meloloskan yang pasti cocok.`, names };
    }
    if (reason.kind === "between" && lost && !reason.negated && reversed(reason)) {
      const noun = nounOf(reason.low);
      return plain(`Tidak ada ${noun} yang mulai dari ${plainValue(reason.low)} dan berhenti di ${plainValue(reason.high)}, jadi semua baris terbuang.`);
    }
    if (touchesLimit(reason)) {
      const sign = reason.kind === "compare" ? `Tanda ${reason.operator}` : reason.negated ? "NOT BETWEEN" : "BETWEEN";
      const same = reason.kind === "compare" ? `${nounOf(reason.left)} yang sama` : `${nounOf(reason.left)} batasnya`;
      const effect = lost ? `tidak menghitung ${same}, jadi ${subject} terbuang.` : `ikut menghitung ${same}, jadi ${subject} lolos, padahal tidak diminta.`;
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

type Judged = Pick<StagedRow, "name" | "problem">;

function listed(rows: Judged[], problem: "missing" | "extra", ending: string): Caption {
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
    difference?.order === "different" && "Isinya sudah sama dengan yang diminta, urutannya belum.",
    difference?.missing.length && "Yang bergaris putus-putus diminta soal, tetapi tidak ada di hasilmu.",
    difference?.extra.length && "Yang bertanda merah ikut tampil, padahal tidak diminta.",
  ];
  return parts.filter(Boolean).join(" ");
}
