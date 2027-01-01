/**
 * Menilai jawaban dari hasilnya, bukan dari teks query-nya. Query dijalankan
 * pada data yang terlihat user dan pada data tersembunyi.
 */
import type { QueryResult, SqlValue } from "./database";
import { findCause, findWrongCounts, pairGroups, pairRows } from "./diagnose/cause";
import type { Context } from "./trace/helpers";
import { buildTrace } from "./trace/build";
import type { Cause, Trace, TraceRow } from "./trace/types";

export type AnswerKey = {
  solution: string;
  /** Urutan baris ikut dinilai. */
  ordered: boolean;
  /** SQL yang mengganti isi tabel dengan data tersembunyi. */
  hiddenData: string;
};

export type Difference = {
  /** Kalau "different", barisnya tidak dibandingkan. */
  columns: "same" | "reordered" | "different";
  /** Nomor baris di hasil yang diminta yang tidak ada di hasil user. */
  missing: number[];
  /** Nomor baris di hasil user yang tidak diminta. */
  extra: number[];
  order: "same" | "different";
  /** Kolom yang isinya salah, padahal barisnya benar. Barisnya tidak ikut disebut di `missing` dan `extra`. */
  values?: string[];
};

export type Verdict =
  | { status: "correct" }
  | { status: "wrong"; difference: Difference }
  /** Cocok dengan data yang terlihat, tetapi tidak dengan data lain. */
  | { status: "wrong_on_other_data" }
  | { status: "not_graded"; message: string };

export type AnswerCheck = {
  verdict: Verdict;
  /** Trace query user, atau null kalau query-nya tidak dijalankan. */
  trace: Trace | null;
  expected: QueryResult;
  /** Langkah tempat barisnya mulai salah, kalau bisa ditunjuk. */
  cause: Cause | null;
};

const messages = {
  empty: "Belum ada query untuk dinilai.",
  many: "Tulis satu query saja.",
  notSelect: "Soal ini dijawab dengan SELECT. Datanya tidak diubah.",
  unknownSyntax: "Query ini jalan, tetapi belum bisa dinilai. Coba tulis dengan cara lain.",
};

/** Error PostgreSQL di query user dilempar apa adanya. */
export async function checkAnswer(sql: string, key: AnswerKey, context: Context): Promise<AnswerCheck> {
  const expected = await context.db.query(key.solution);
  const notGraded = (message: string, trace: Trace | null = null): AnswerCheck => ({
    verdict: { status: "not_graded", message }, trace, expected, cause: null,
  });

  const kind = await kindOf(sql, context);
  if (kind !== "select" && kind !== "unknownSyntax") return notGraded(messages[kind]);

  let trace: Trace;
  try {
    trace = await readOnly(context, () => buildTrace(sql, context));
  } catch (error) {
    if (codeOf(error) === READ_ONLY_VIOLATION) return notGraded(messages.notSelect);
    throw error;
  }
  if (kind === "unknownSyntax") return notGraded(messages.unknownSyntax, trace);

  const difference = compare(trace.result as QueryResult, expected, key.ordered);
  if (difference) {
    const rowsDiffer = difference.missing.length > 0 || difference.extra.length > 0;
    const wanted = rowsDiffer ? await buildTrace(key.solution, context) : null;
    const { wrong, unpaired } = wanted ? wrongValues(trace, wanted, expected.columns, difference) : { wrong: [], unpaired: {} };
    if (wrong.length > 0) {
      const values = expected.columns.filter((name) => wrong.some(({ column }) => column === name));
      return { verdict: { status: "wrong", difference: { ...difference, ...unpaired, values } }, trace, expected, cause: findCause(trace, wanted!) ?? findWrongCounts(trace, wrong) };
    }
    return { verdict: { status: "wrong", difference }, trace, expected, cause: wanted && findCause(trace, wanted) };
  }

  const status = (await matchesHiddenData(sql, key, context)) ? "correct" : "wrong_on_other_data";
  return { verdict: { status }, trace, expected, cause: null };
}

async function kindOf(sql: string, context: Context): Promise<"select" | keyof typeof messages> {
  let statements;
  try {
    statements = (await context.parser.parse(sql)).stmts ?? [];
  } catch {
    return "unknownSyntax";
  }
  if (statements.length === 0) return "empty";
  if (statements.length > 1) return "many";
  return "SelectStmt" in statements[0]!.stmt! ? "select" : "notSelect";
}

const READ_ONLY_VIOLATION = "25006";
const codeOf = (error: unknown) => (error as { code?: unknown } | null)?.code;

/** SELECT pun bisa menulis, misalnya lewat WITH atau INTO. */
async function readOnly<T>({ db }: Context, work: () => Promise<T>): Promise<T> {
  await db.exec("SET default_transaction_read_only = on");
  try {
    return await work();
  } finally {
    await db.exec("SET default_transaction_read_only = off");
  }
}

/** Data tersembunyi hanya ada di dalam transaksi ini. */
async function matchesHiddenData(sql: string, key: AnswerKey, { db }: Context): Promise<boolean> {
  await db.exec("BEGIN");
  try {
    await db.exec(key.hiddenData);
    await db.exec("SET TRANSACTION READ ONLY");
    const expected = await db.query(key.solution);
    const actual = await db.query(sql).catch(() => null);
    return actual !== null && compare(actual, expected, key.ordered) === null;
  } finally {
    await db.exec("ROLLBACK");
  }
}

/** Null berarti sama. */
function compare(actual: QueryResult, expected: QueryResult, ordered: boolean): Difference | null {
  const positions = matchColumns(actual.columns, expected.columns);
  if (!positions) return { columns: "different", missing: [], extra: [], order: "same" };

  const actualKeys = actual.rows.map((row) => rowKey(positions.map((position) => row[position]!)));
  const expectedKeys = expected.rows.map(rowKey);
  const difference: Difference = {
    columns: positions.every((position, i) => position === i) ? "same" : "reordered",
    missing: unmatched(expectedKeys, actualKeys),
    extra: unmatched(actualKeys, expectedKeys),
    order: "same",
  };
  const sameRows = difference.missing.length === 0 && difference.extra.length === 0;
  if (ordered && sameRows && actualKeys.some((key, i) => key !== expectedKeys[i])) difference.order = "different";

  return sameRows && difference.columns === "same" && difference.order === "same" ? null : difference;
}

type Wrong = { row: TraceRow; column: string }[];

/**
 * Sel yang isinya berbeda di baris yang sama, dan baris yang memang tidak punya pasangan.
 * Barisnya sama kalau asalnya sama, atau kalau nama kelompoknya sama.
 */
function wrongValues(trace: Trace, wanted: Trace, columns: string[], { missing, extra }: Difference): { wrong: Wrong; unpaired: Pick<Difference, "missing" | "extra"> } {
  const compared = (pairs: [TraceRow, TraceRow][]): Wrong => pairs.flatMap(([row, target]) =>
    columns.filter((name) => plain(row.cells[name] as SqlValue) !== plain(target.cells[name] as SqlValue)).map((column) => ({ row, column })));
  const rows = pairRows(trace, wanted);
  if (rows) return { wrong: compared(rows), unpaired: { missing: [], extra: [] } };
  const groups = pairGroups(trace, wanted) ?? [];
  const [mine, theirs] = [trace, wanted].map((item) => item.steps.at(-1)?.rowsOut ?? []) as [TraceRow[], TraceRow[]];
  return {
    wrong: compared(groups.map((pair) => [mine[pair.mine]!, theirs[pair.theirs]!])),
    unpaired: {
      missing: missing.filter((index) => !groups.some((pair) => pair.theirs === index)),
      extra: extra.filter((index) => !groups.some((pair) => pair.mine === index)),
    },
  };
}

/** Letak tiap kolom yang diminta di hasil user. Null kalau kolomnya memang lain. */
function matchColumns(actual: string[], expected: string[]): number[] | null {
  if (actual.length !== expected.length) return null;
  if (actual.every((name, i) => name === expected[i])) return expected.map((_, i) => i);
  if (new Set(expected).size !== expected.length) return null;
  const positions = expected.map((name) => actual.indexOf(name));
  return positions.includes(-1) ? null : positions;
}

/** Baris kembar dihitung satu per satu. */
function unmatched(keys: string[], others: string[]): number[] {
  const left = new Map<string, number>();
  for (const key of others) left.set(key, (left.get(key) ?? 0) + 1);
  return keys.flatMap((key, i) => {
    const count = left.get(key) ?? 0;
    left.set(key, count - 1);
    return count > 0 ? [] : [i];
  });
}

/** Nilai berupa teks PostgreSQL, jadi 20 dan 20.00 disamakan dulu. */
const plain = (value: SqlValue) => (value && /^-?\d+\.\d+$/.test(value) ? value.replace(/\.?0+$/, "") : value);
const rowKey = (row: SqlValue[]) => JSON.stringify(row.map(plain));
