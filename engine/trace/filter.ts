import type { Plan } from "./analyze";
import { rowTests } from "./conditions";
import { column, select, target } from "./nodes";
import { rowKey, run, step, type Context } from "./helpers";
import type { Range } from "./ranges";
import type { DropReason, TraceRow } from "./types";

/**
 * Nilai syarat WHERE diminta sebagai kolom boolean, jadi benar, salah, dan
 * tidak diketahui ditentukan PostgreSQL sendiri.
 */
export async function filterStep(context: Context, sql: string, plan: Plan, inputs: TraceRow[], sqlRange: Range) {
  const { statement, relations } = plan;
  const result = await run(
    context,
    select({
      targetList: [
        ...relations.map((relation) => target(column(relation.alias, "ctid"))),
        target(statement.whereClause!),
      ],
      fromClause: statement.fromClause,
    }),
  );
  const verdicts = new Map(
    result.rows.map((row) => [
      rowKey(relations.map((relation, i) => ({ alias: relation.alias, rid: row[i]! }))),
      row[relations.length],
    ]),
  );

  const kept: TraceRow[] = [];
  const dropped: { key: string; reason: DropReason }[] = [];
  for (const row of inputs) {
    const verdict = verdicts.get(row.key);
    if (verdict === "t") kept.push(row);
    else dropped.push({ key: row.key, reason: verdict === "f" ? "false" : "unknown" });
  }
  const tests = await rowTests(context, sql, plan, inputs);
  return step("filter", sqlRange, { in: inputs, out: kept }, { dropped, tests });
}
