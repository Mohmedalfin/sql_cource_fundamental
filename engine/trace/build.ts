/** Mengubah query menjadi Trace. Tidak bergantung pada browser atau React. */
import type { QueryResult } from "../database";
import { align } from "./align";
import { analyze, type Plan } from "./analyze";
import { filterStep } from "./filter";
import { groupStep } from "./group";
import { havingStep } from "./having";
import { step, type Context } from "./helpers";
import { joinStep } from "./join";
import { cut, limitStep, limitWindow } from "./limit";
import { projectRows } from "./project";
import { clauseRanges } from "./ranges";
import { scanRows } from "./scan";
import { sortedColumns } from "./sort";
import type { Step, Trace, TraceRow } from "./types";
import { Unsupported } from "./unsupported";

/**
 * Melempar error PostgreSQL apa adanya kalau query-nya memang gagal. Kalau query
 * jalan tetapi prosesnya tidak bisa disusun dengan pasti, hasilnya `result_only`.
 */
export async function buildTrace(sql: string, context: Context): Promise<Trace> {
  const statements = await parseStatements(context, sql);
  // Sintaks yang tidak dikenal parser bisa saja sah di database (PGlite lebih baru).
  if (!statements) return runOnly(context, sql, "Sintaks ini di luar cakupan pembaca query.");
  if (statements.length === 0) return runOnly(context, sql, "Belum ada perintah untuk dijalankan.");
  if (statements.length > 1) {
    return runOnly(context, sql, "Animasi hanya untuk satu perintah. Hasil di bawah dari perintah terakhir.");
  }
  const [statement] = statements;
  if (!statement || !("SelectStmt" in statement)) {
    return runOnly(context, sql, "Perintah ini belum dianimasikan.");
  }

  let plan: Plan;
  try {
    plan = await analyze(context, statement.SelectStmt);
  } catch (error) {
    return runOnly(context, sql, reasonOf(error));
  }

  const original = await context.db.query(sql);
  try {
    const steps = await buildSteps(context, sql, plan, original);
    return {
      sql,
      steps: steps.map((item, i) => ({ id: `${i + 1}-${item.kind}`, ...item })),
      result: original,
      coverage: "full",
    };
  } catch (error) {
    return resultOnly(sql, original, reasonOf(error));
  }
}

const reasonOf = (error: unknown) =>
  error instanceof Unsupported ? error.message : "Langkah query ini tidak bisa disusun.";

async function parseStatements(context: Context, sql: string) {
  try {
    return ((await context.parser.parse(sql)).stmts ?? []).map((item) => item.stmt!);
  } catch {
    return null;
  }
}

async function buildSteps(
  context: Context,
  sql: string,
  plan: Plan,
  original: QueryResult,
): Promise<Omit<Step, "id">[]> {
  const ranges = clauseRanges(sql, (await context.parser.scan(sql)).tokens);
  // Kurung di FROM membuat letak per tabel tidak pasti: sorot seluruh FROM.
  if (ranges.joins.length !== plan.joins.length) {
    ranges.tables = [];
    ranges.joins = [];
  }
  const steps: Omit<Step, "id">[] = [];
  let current: TraceRow[] = [];

  for (const [i, relation] of plan.relations.entries()) {
    const rows = await scanRows(context, relation);
    steps.push(step("scan", ranges.tables[i] ?? ranges.from, { in: rows, out: rows }));
    if (i === 0) {
      current = rows;
      continue;
    }
    const join = await joinStep(context, plan, i - 1, current, rows, ranges.joins[i - 1] ?? ranges.from);
    steps.push(join);
    current = join.rowsOut;
  }

  if (plan.statement.whereClause) {
    const filter = await filterStep(context, sql, plan, current, ranges.where);
    steps.push(filter);
    current = filter.rowsOut;
  }

  let identities: string[] | undefined;
  if (plan.grouped) {
    const sqlRange = plan.groupBy.length ? ranges.group : ranges.items;
    const group = await groupStep(context, plan, current, sqlRange);
    steps.push(group.step);
    current = group.step.rowsOut;
    identities = group.identities;
  }

  if (plan.statement.havingClause) {
    const having = await havingStep(context, sql, plan, current, ranges.having);
    steps.push(having);
    const kept = new Set(having.rowsOut);
    identities = identities!.filter((_, i) => kept.has(having.rowsIn[i]!));
    current = having.rowsOut;
  }

  const { rows: candidates, names } = await projectRows(context, plan, current, original.columns, identities);
  const window = await limitWindow(context, plan);
  const sorted = Boolean(plan.statement.sortClause);

  // Tanpa ORDER BY, urutan bebas di dalam jendela LIMIT saja; isinya harus sama.
  const inWindow = new Set(cut(candidates, window));
  const aligned =
    inWindow.size === original.rows.length
      ? align(
          sorted ? candidates : candidates.map((c) => ({ ...c, tie: inWindow.has(c) ? "in" : "out" })),
          original.rows,
          window.offset,
        )
      : null;
  if (!aligned) throw new Unsupported(differs);

  // Langkah SELECT masih memakai urutan baris masuk; ORDER BY yang menukarnya.
  const projected = sorted ? inOrderOf(current, aligned) : aligned;
  steps.push(step("project", ranges.select, { in: current, out: projected }));
  if (sorted) steps.push(step("sort", ranges.order, { in: projected, out: aligned }, { order: await sortedColumns(context, plan, original.columns) }));
  if (plan.statement.limitCount || plan.statement.limitOffset) {
    steps.push(limitStep(aligned, window, ranges.limit));
  }

  // Aturan utama: langkah terakhir sama dengan hasil query asli.
  const final = steps.at(-1)!.rowsOut.map((row) => names.map((name) => row.cells[name]));
  if (JSON.stringify(final) !== JSON.stringify(original.rows)) throw new Unsupported(differs);
  return steps;
}

const differs = "Hasil langkah terakhir berbeda dari hasil query asli.";

function inOrderOf(inputs: TraceRow[], rows: TraceRow[]): TraceRow[] {
  const byKey = new Map(rows.map((row) => [row.key, row]));
  return inputs.map((row) => byKey.get(row.key)!);
}

/** Jalankan query sekali tanpa query bantu. */
async function runOnly(context: Context, sql: string, reason: string): Promise<Trace> {
  const results = await context.db.exec(sql);
  return resultOnly(sql, results.at(-1) ?? { columns: [], rows: [] }, reason);
}

function resultOnly(sql: string, result: QueryResult, unsupported: string): Trace {
  return { sql, steps: [], result, coverage: "result_only", unsupported };
}
