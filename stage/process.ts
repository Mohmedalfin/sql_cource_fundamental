/**
 * Panggung "Hasilmu": letak tiap baris di satu saat, dibaca dari Trace. Fungsi murni.
 * Baris yang terbuang pindah ke kolam dan tetap di sana sampai akhir.
 */
import type { Cause, Step, Reason, Test, Trace, TraceRow, Verdict } from "../engine/trace/types";

/** `tested`: banyaknya baris yang sudah melewati gerbang WHERE. Di GROUP BY: 0 barisnya baru naik ke nampan, 1 notanya sudah terisi. `asked`: baris yang alasannya sedang dibaca user. */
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
  place: "table" | "pool";
  slot: number;
  /** Kolamnya penuh, jadi baris ini hanya terhitung di "lainnya". */
  tucked: boolean;
  state: "waiting" | "testing" | "passed" | "dropped";
  problem: "missing" | "extra" | null;
};

export type Gate = {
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
  /** Barisnya sedang di WHERE, jadi alasannya bisa ditanyakan. */
  askable: boolean;
};

const kinds = ["scan", "filter", "project", "sort", "limit"];

/** Query satu tabel yang barisnya tidak digabung atau dikelompokkan. Yang dikelompokkan ada di trays.ts. */
export const canStage = (trace: Trace) =>
  trace.coverage === "full" &&
  trace.steps.length > 0 &&
  trace.steps.every((step) => kinds.includes(step.kind)) &&
  trace.steps.filter((step) => step.kind === "scan").length === 1;

/** Tempat di kolam. Kalau lebih, tempat terakhir dipakai untuk "+3 lainnya". */
export const POOL_SEATS = 6;

/** Lebih dari ini, menunggu tiap baris diuji terlalu lama. */
const MOST_TESTED = 12;

/** Lama satu langkah dan satu ujian baris, dalam milidetik. */
export type Pace = { step: number; row: number };
const quick: Pace = { step: 800, row: 420 };

export function momentsOf(trace: Trace, pace: Pace = quick): (Moment & { hold: number })[] {
  return trace.steps.flatMap((step, index) => {
    const end = { ...settled(trace, index), hold: index === trace.steps.length - 1 ? 0 : pace.step };
    if (step.kind === "group") return [{ step: index, tested: 0, hold: pace.step }, end];
    if (step.kind !== "filter" || step.rowsIn.length > MOST_TESTED) return [end];
    return [...step.rowsIn.map((_, tested) => ({ step: index, tested, hold: pace.row })), end];
  });
}

/** Keadaan akhir satu langkah. */
export const settled = (trace: Trace, index: number): Moment => {
  const { kind, rowsIn } = trace.steps[index]!;
  return { step: index, tested: kind === "filter" ? rowsIn.length : kind === "group" ? 1 : 0 };
};

/** Gerbang pindah ke baris ini. Kalau barisnya sudah di gerbang karena user, gerbangnya dilepas. */
export function askAbout(trace: Trace, { step, asked }: Moment, key: string): Moment {
  return asked === key ? settled(trace, step) : { ...settled(trace, step), asked: key };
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
      place: inPool >= 0 ? "pool" : "table",
      slot,
      tucked,
      state: inPool >= 0 ? "dropped" : at < 0 ? "waiting" : at < tested ? "passed" : at === tested ? "testing" : "waiting",
      problem: problemOf(row.key) ?? (inPool < 0 && extra.includes(slot) ? "extra" : null),
    };
  });

  const capacity = trace.steps.reduce((sum, item) => sum + item.dropped.length, 0);
  const hasPool = capacity > 0 || trace.steps.some((item) => item.kind === "filter");
  return {
    columns: step.kind === "scan" || step.kind === "filter" ? sourceColumns(source) : trace.result.columns,
    rows,
    slots: source.length,
    filled: step.kind === "scan" || step.kind === "filter" ? source.length : order.length + gaps.length,
    pool: hasPool ? { count: pooled.length, capacity: Math.min(capacity, POOL_SEATS), more } : null,
    askable: step.kind === "filter",
    gate: gateOf(step, testing ? step.rowsIn[tested]!.key : asked ?? suspectOf(step, index === cause?.step ? cause : null), testing, rows),
  };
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

function gateOf(step: Step, key: string | undefined, testing: boolean, rows: StagedRow[]): Gate | null {
  if (step.kind !== "filter" || !key) return null;
  const reason = step.dropped.find((item) => item.key === key)?.reason;
  const verdict: Verdict = !reason ? "true" : reason === "unknown" ? "unknown" : "false";
  const tests = step.tests?.[key] ?? [];
  return {
    key,
    slot: step.rowsIn.findIndex((row) => row.key === key),
    name: rows.find((row) => row.key === key)!.name,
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
