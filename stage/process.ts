/**
 * Panggung "Hasilmu": letak tiap baris di satu saat, dibaca dari Trace. Fungsi murni.
 * Baris yang terbuang pindah ke kolam dan tetap di sana sampai akhir.
 */
import type { Cause, Step, Reason, Test, Trace, TraceRow, Verdict } from "@/engine/trace/types";
import { countTitle, fillTray, findWritten, fitsTray, type SoleTray } from "./summary";

/** `tested`: banyaknya baris yang sudah melewati gerbang WHERE, atau nampan yang sudah melewati gerbang HAVING. Di GROUP BY: 0 barisnya baru naik ke nampan, 1 notanya sudah terisi. Di JOIN: lihat `JOINING`. Tanpa GROUP BY, notanya ditulis satu hitungan demi satu. `asked`: baris yang alasannya sedang dibaca user. */
export type Moment = { step: number; tested: number; asked?: string };

export type Cell = TraceRow["cells"][string];

export type StagedRow = {
  key: string;
  /** Sebutan baris, dipakai di kolam dan di kalimat. */
  name: string;
  /** Kosong kalau barisnya sudah terbuang di langkah sebelumnya. */
  cells: Cell[];
  /** Nomor baris di tabel asalnya, jadi warnanya sama di semua langkah. */
  color: number;
  /** Di "tray", tempat dan nilainya ada di `tray.seats`. */
  place: "table" | "pool" | "tray";
  slot: number;
  /** Kolamnya penuh, jadi baris ini hanya terhitung di "lainnya". */
  tucked: boolean;
  state: "waiting" | "testing" | "passed" | "dropped";
  problem: "missing" | "extra" | null;
};

export type Gate = {
  /** Yang diuji: satu baris di WHERE, atau satu nampan di HAVING. */
  of: "row" | "tray";
  key: string; slot: number; name: string; verdict: Verdict;
  /** Syarat AND satu per satu. */
  tests: Test[];
  /** Semua syaratnya sebagai satu ujian. */
  whole: Test | null;
  /** Syarat yang menentukan nasib baris ini. */
  test: Test | null;
  /** Masih menguji. Kalau tidak, gerbangnya berhenti di baris penyebab atau baris yang ditanyakan. */
  asking: boolean;
};

export type StageView = {
  columns: string[];
  rows: StagedRow[];
  slots: number;
  /** Tempat yang masih terisi. Setelah WHERE selesai, sisanya merapat ke atas. */
  filled: number;
  /** `capacity` tetap di semua langkah, supaya panggungnya tidak berubah ukuran. `more`: yang tidak kebagian tempat. */
  pool: { count: number; capacity: number; more: number } | null;
  gate: Gate | null;
  /** Hanya untuk hitungan tanpa GROUP BY. Ada sejak langkah pertama, supaya ukurannya bisa disiapkan. */
  tray: SoleTray | null;
  /** Barisnya sedang di WHERE, jadi alasannya bisa ditanyakan. */
  askable: boolean;
};

const kinds = ["scan", "filter", "project", "sort", "limit"];
const soleKinds = ["scan", "filter", "group", "project", "sort"];

/** WHERE menguji baris, HAVING menguji nampan. */
export const isTest = (step: Step) => step.kind === "filter" || step.kind === "having";

/** Langkah yang menghitung semua baris menjadi satu, tanpa GROUP BY. */
export const isSole = (step: Step) => step.kind === "group" && step.by!.length === 0;
const labelsOf = (step: Step) => Object.keys(step.rowsOut[0]?.cells ?? {});

/** Tiga saat di JOIN: garis pertama, semua garis, lalu barisnya menyatu. */
export const JOINING = { first: 0, lines: 1, merged: 2 };

/** Langkah yang punya titik sendiri. Tabel yang disambungkan baru datang di JOIN, jadi membacanya bukan langkah tersendiri. */
export const stopsOf = (trace: Trace) =>
  trace.steps.flatMap((step, index) => (step.kind === "scan" && index > 0 ? [] : [index]));

/** Query satu tabel yang barisnya tidak digabung atau dikelompokkan. Yang dikelompokkan ada di trays.ts. */
export const canStage = (trace: Trace) => {
  const sole = trace.steps.find(isSole);
  return trace.coverage === "full"
    && trace.steps.length > 0
    && trace.steps.every((step) => (sole ? soleKinds : kinds).includes(step.kind))
    && trace.steps.filter((step) => step.kind === "scan").length === 1
    && (!sole || fitsTray(labelsOf(sole).length, sole.rowsIn.length));
};

/** Tempat di kolam. Kalau lebih, tempat terakhir dipakai untuk "+3 lainnya". */
export const POOL_SEATS = 6;

/** Lebih dari ini, menunggu tiap baris diuji terlalu lama. */
const MOST_TESTED = 12;

/** Lama satu langkah dan satu ujian baris, dalam milidetik. */
export type Pace = { step: number; row: number };
const quick: Pace = { step: 800, row: 420 };
/** Paling lama untuk semua ujian di satu query. Lebih dari ini, ujiannya dipercepat supaya penilaiannya tidak terlambat. */
const LONGEST_TEST = 4200;
/** Membaca garis butuh waktu lebih lama daripada melihat barisnya pindah. */
const READING_LINES = 1.5;

export function momentsOf(trace: Trace, pace: Pace = quick): (Moment & { hold: number })[] {
  const tests = trace.steps.filter((step) => isTest(step) && step.rowsIn.length <= MOST_TESTED).reduce((sum, step) => sum + step.rowsIn.length, 0);
  const row = pace === quick ? Math.min(pace.row, LONGEST_TEST / tests) : pace.row;
  return stopsOf(trace).flatMap((index) => {
    const step = trace.steps[index]!;
    const end = { ...settled(trace, index), hold: index === trace.steps.length - 1 ? 0 : pace.step };
    if (isSole(step)) return Array.from({ length: labelsOf(step).length + 1 }, (_, tested) => ({ step: index, tested, hold: pace.step }));
    if (step.kind === "join") return [...(step.rowsOut.length > 0 ? [JOINING.first] : []), JOINING.lines].map((tested) => ({ step: index, tested, hold: pace.step * READING_LINES })).concat(end);
    if (step.kind === "group") return step.rowsOut.length > 0 ? [{ step: index, tested: 0, hold: pace.step }, end] : [end];
    if (!isTest(step) || step.rowsIn.length > MOST_TESTED) return [end];
    return [...step.rowsIn.map((_, tested) => ({ step: index, tested, hold: row })), end];
  });
}

/** Keadaan akhir satu langkah. */
export const settled = (trace: Trace, index: number): Moment => {
  const step = trace.steps[index]!;
  return { step: index, tested: isTest(step) ? step.rowsIn.length : isSole(step) ? labelsOf(step).length : step.kind === "group" ? 1 : step.kind === "join" ? JOINING.merged : 0 };
};

/** Saat yang memperlihatkan penyebabnya: garis pertama yang salah, hitungan pertama yang salah, atau barisnya saat baru naik ke nampan. */
export function blamedAt(trace: Trace, { step: index, counts, pairs }: Cause): Moment {
  const step = trace.steps[index]!;
  if (pairs) return askAbout(trace, settled(trace, index), suspectPair(pairs.rows));
  if (!isSole(step)) return settled(trace, index);
  return { step: index, tested: counts ? Math.min(...counts.map(({ label }) => labelsOf(step).indexOf(label))) + 1 : 0 };
}

/** Yang tersambung ke baris yang salah lebih mudah dilihat daripada yang belum tersambung. */
const suspectPair = (rows: NonNullable<Cause["pairs"]>["rows"]) =>
  (rows.find(({ made, wanted }) => made.some((key) => !wanted.includes(key))) ?? rows.find(({ made, wanted }) => made.join() !== wanted.join())!).left;

/** Bagian query yang sedang dikerjakan. Tanpa GROUP BY, hanya hitungan yang sedang ditulis di notanya. */
export function writtenAt(trace: Trace, { step: index, tested }: Moment): [number, number] {
  const step = trace.steps[index]!;
  const [from, to] = step.sqlRange;
  const label = isSole(step) ? labelsOf(step)[tested - 1] : undefined;
  const found = label === undefined ? null : findWritten(trace.sql.slice(from, to), countTitle(label));
  return found ? [from + found[0], from + found[1]] : [from, to];
}

/** Gerbang pindah ke baris ini, atau garisnya disorot. Kalau barisnya sudah ditanyakan user, gerbang atau sorotannya dilepas. */
export function askAbout(trace: Trace, { step, asked }: Moment, key: string): Moment {
  const end = settled(trace, step);
  if (asked === key) return end;
  return { ...end, ...(trace.steps[step]!.kind === "join" && { tested: JOINING.lines }), asked: key };
}

/** Keadaan yang dijelaskan bagian query di posisi ini, misalnya setelah teksnya ditekan. */
export function momentAt(trace: Trace, position: number): Moment | null {
  const index = stopsOf(trace).find((stop) => trace.steps[stop]!.sqlRange[0] <= position && position <= trace.steps[stop]!.sqlRange[1]);
  if (index === undefined) return null;
  const step = trace.steps[index]!;
  const note = !isSole(step) ? -1 : labelsOf(step).findIndex((_, at) => {
    const [from, to] = writtenAt(trace, { step: index, tested: at + 1 });
    return from <= position && position <= to;
  });
  return note < 0 ? settled(trace, index) : { step: index, tested: note + 1 };
}

type Options = {
  cause?: Cause | null;
  /** Tempat yang dikosongkan untuk baris yang hilang. */
  gaps?: number[];
  /** Tempat baris yang tidak diminta, untuk hasil akhir. */
  extra?: number[];
};

export function stageAt(trace: Trace, { step: index, tested, asked }: Moment, { cause = null, gaps = [], extra = [] }: Options = {}): StageView {
  const step = trace.steps[index]!;
  const source = trace.steps[0]!.rowsOut;
  const testing = step.kind === "filter" && tested < step.rowsIn.length;

  const groupAt = trace.steps.findIndex(isSole);
  const pooled = poolOrder(trace, index).filter((key) => {
    const at = step.kind === "filter" ? step.rowsIn.findIndex((row) => row.key === key) : -1;
    return at === -1 || at < tested;
  });
  const more = pooled.length > POOL_SEATS ? pooled.length - POOL_SEATS + 1 : 0;
  const order = keysInTable(step);
  const free = Array.from({ length: order.length + gaps.length }, (_, slot) => slot).filter((slot) => !gaps.includes(slot));
  const current = new Map((step.kind === "filter" ? step.rowsIn : step.rowsOut).map((row) => [row.key, row]));

  const problemOf = (key: string) => {
    // Sebelum langkah penyebabnya selesai, belum ada yang bisa disalahkan.
    if (!cause || index < cause.step || (index === cause.step && testing)) return null;
    return cause.missing.includes(key) ? "missing" : cause.extra.includes(key) ? "extra" : null;
  };

  // Yang salah dibuang mendapat tempat lebih dulu.
  const seats = [...pooled].sort((a, b) => Number(problemOf(b) !== null) - Number(problemOf(a) !== null));
  const rows = source.map((row, color): StagedRow => {
    const inPool = seats.indexOf(row.key);
    const tucked = more > 0 && inPool >= POOL_SEATS - 1;
    const at = step.kind === "filter" ? step.rowsIn.findIndex((item) => item.key === row.key) : -1;
    const slot = tucked ? POOL_SEATS - 1 : inPool >= 0 ? inPool : free[order.indexOf(row.key)] ?? color;
    return {
      key: row.key,
      name: nameOf(row),
      cells: Object.values(current.get(row.key)?.cells ?? {}),
      color,
      place: inPool >= 0 ? "pool" : groupAt >= 0 && index >= groupAt ? "tray" : "table",
      slot,
      tucked,
      state: inPool >= 0 ? "dropped" : at < 0 ? "waiting" : at < tested ? "passed" : at === tested ? "testing" : "waiting",
      problem: problemOf(row.key) ?? (inPool < 0 && (groupAt < 0 || index < groupAt) && extra.includes(slot) ? "extra" : null),
    };
  });
  const tray = groupAt < 0 ? null : trayAt(trace, groupAt, index, tested, cause);
  const served = tray?.phase === "served" ? step.rowsOut.map((row, place): StagedRow => ({
    key: row.key, name: "", cells: Object.values(row.cells), color: place, place: "table", slot: free[place]!, tucked: false,
    state: "waiting", problem: extra.includes(free[place]!) ? "extra" : null,
  })) : [];

  const capacity = trace.steps.reduce((sum, item) => sum + item.dropped.length, 0);
  const hasPool = capacity > 0 || trace.steps.some((item) => item.kind === "filter");
  return {
    columns: ["scan", "filter", "group"].includes(step.kind) ? sourceColumns(source) : trace.result.columns,
    rows: [...rows, ...served],
    slots: source.length,
    filled: step.kind === "scan" || step.kind === "filter" ? source.length : order.length + gaps.length,
    pool: hasPool ? { count: pooled.length, capacity: Math.min(capacity, POOL_SEATS), more } : null,
    tray,
    askable: step.kind === "filter",
    gate: gateOf(step, { step: index, tested, asked }, cause, (key) => rows.find((row) => row.key === key)!.name),
  };
}

function trayAt(trace: Trace, at: number, index: number, tested: number, cause: Cause | null): SoleTray {
  const { rowsIn, rowsOut } = trace.steps[at]!;
  const wrong = cause?.step === at ? cause.counts?.map(({ label }) => label) ?? [] : [];
  return fillTray({
    columns: sourceColumns(trace.steps[0]!.rowsOut),
    rows: rowsIn.map(({ key, cells }) => ({ key, cells: Object.values(cells) })),
    notes: Object.entries(rowsOut[0]!.cells).map(([label, value]) => ({ title: countTitle(label), value, problem: wrong.includes(label) })),
    phase: index < at ? "waiting" : index > at ? "served" : "seated",
    written: index === at ? tested : 0,
  });
}

/** Bagian tabel yang terlihat: baris pertamanya, dan banyaknya. */
export type Window = { from: number; visible: number; filled: number };

/** Baris pertama yang terlihat setelah bergeser secukupnya ke `slot`, dengan satu baris tetangga di tiap sisi. */
export function follow({ from, visible, filled }: Window, slot: number): number {
  const wanted = Math.min(Math.max(from, slot - visible + 2), Math.max(0, slot - 1));
  return Math.max(0, Math.min(wanted, filled - visible));
}

/** Urutan masuk kolam sampai langkah ini. Yang terbuang lebih dulu ada di depan. */
const poolOrder = (trace: Trace, index: number) =>
  trace.steps.slice(0, index + 1).flatMap((step) => step.dropped.map((item) => item.key));

/** Selama WHERE, tempat baris yang terbuang dibiarkan kosong. */
const keysInTable = (step: Step) => (step.kind === "filter" ? step.rowsIn : step.rowsOut).map((row) => row.key);

/** Gerbangnya berdiri di yang sedang diuji. Setelah selesai, ia pindah ke yang ditanyakan user atau ke penyebabnya. */
export function gateOf(step: Step, { step: index, tested, asked }: Moment, cause: Cause | null, nameOf: (key: string) => string): Gate | null {
  if (!isTest(step)) return null;
  const testing = tested < step.rowsIn.length;
  const key = testing ? step.rowsIn[tested]!.key : asked ?? suspectOf(step, index === cause?.step ? cause : null);
  if (!key) return null;
  const reason = step.dropped.find((item) => item.key === key)?.reason;
  const verdict: Verdict = !reason ? "true" : reason === "unknown" ? "unknown" : "false";
  const tests = step.tests?.[key] ?? [];
  return {
    of: step.kind === "having" ? "tray" : "row",
    key,
    slot: step.rowsIn.findIndex((row) => row.key === key),
    name: nameOf(key),
    verdict,
    tests,
    whole: wholeTest(tests, verdict),
    test: decisive(tests),
    asking: testing,
  };
}

/** Baris yang paling menjelaskan: nilainya tepat di batas, lalu yang hilang, lalu yang berlebih. */
function suspectOf(step: Step, cause: Cause | null): string | undefined {
  if (!cause) return undefined;
  const atLimit = [...cause.missing, ...cause.extra].find((key) => limitTest(step.tests?.[key] ?? []));
  return atLimit ?? cause.missing[0] ?? cause.extra[0];
}

/** Syarat yang menentukan nasib barisnya: yang gagal, atau semuanya kalau tidak ada yang gagal. */
export function decisive(tests: Test[]): Test | null {
  const failed = tests.find((test) => test.verdict === "false") ?? tests.find((test) => test.verdict === "unknown");
  return failed ?? wholeTest(tests, "true");
}

function wholeTest(tests: Test[], verdict: Verdict): Test | null {
  if (tests.length < 2) return tests[0] ?? null;
  return { text: tests.map((test) => test.text).join(" AND "), verdict, reason: { kind: "and", parts: tests } };
}

/**
 * Syarat yang nilainya tepat di angka batas, tempat orang paling sering keliru.
 * Baris yang lolos di dua batas sekaligus tidak menunjuk salah satunya, karena yang keliru tidak bisa dipastikan.
 */
export function limitTest(tests: Test[]): Test | undefined {
  const failed = decisive(tests);
  const touching = (failed?.verdict === "true" ? tests : failed ? [failed] : []).filter(({ reason }) => reason && touchesLimit(reason));
  return touching.length === 1 ? touching[0] : undefined;
}

export function touchesLimit(reason: Reason): boolean {
  if (reason.kind === "compare") return /^[<>]=?$/.test(reason.operator) && sameValue(reason.left, reason.right);
  if (reason.kind !== "between" || reversed(reason)) return false;
  return sameValue(reason.left, reason.low) || sameValue(reason.left, reason.high);
}

/** BETWEEN yang angka besarnya ditulis lebih dulu tidak pernah cocok. */
export function reversed({ low, high }: { low: string; high: string }): boolean {
  if (isNumber(low) && isNumber(high)) return Number(low) > Number(high);
  return /^'\d{4}-\d\d-\d\d'$/.test(low) && /^'\d{4}-\d\d-\d\d'$/.test(high) && low > high;
}

const isNumber = (value: string) => /^-?\d+(\.\d+)?$/.test(value);
const sameValue = (a: string, b: string) => (isNumber(a) && isNumber(b) ? Number(a) === Number(b) : a === b && a !== "NULL");

export const bare = (name: string) => name.slice(name.indexOf(".") + 1);
export const sourceColumns = (rows: TraceRow[]) => Object.keys(rows[0]?.cells ?? {}).map(bare);

export function nameOf(row: TraceRow): string {
  const cells = Object.entries(row.cells).map(([name, value]) => [bare(name), value] as const);
  const name = cells.find(([column]) => column === "nama")?.[1];
  return name ? String(name) : `${row.sources[0]!.table} ${cells[0]?.[1] ?? ""}`.trim();
}
