import type { Plan } from "./analyze";
import { columnOf, testsOf, verdictOf, type Subjects } from "./conditions";
import { askGroups } from "./group";
import { step, type Context } from "./helpers";
import type { Range } from "./ranges";
import type { DropReason, TraceRow } from "./types";

/** Sama dengan WHERE, tetapi yang diuji kelompok yang sudah dihitung. PostgreSQL yang menjawab. */
export async function havingStep(context: Context, sql: string, plan: Plan, inputs: TraceRow[], sqlRange: Range) {
  const condition = plan.statement.havingClause!;
  const ask: Subjects["ask"] = async (nodes) => {
    const { rows } = await askGroups(context, plan, nodes);
    return new Map(inputs.map((row, i) => [row.key, rows[i]!]));
  };

  const answers = await ask([condition]);
  const kept: TraceRow[] = [];
  const dropped: { key: string; reason: DropReason }[] = [];
  for (const row of inputs) {
    const verdict = verdictOf(answers.get(row.key)![0]);
    if (verdict === "true") kept.push(row);
    else dropped.push({ key: row.key, reason: verdict });
  }

  const tests = await testsOf(context, sql, {
    condition,
    inputs,
    nameOf: (node) => {
      const aggregate = "FuncCall" in node && plan.aggregateNames.get(node.FuncCall as object);
      if (aggregate) return { cell: aggregate, column: aggregate };
      if (!("ColumnRef" in node)) return undefined;
      const named = columnOf(node, plan);
      if (!plan.groupLabels.includes(named.cell)) throw new Error(`Kolom ${named.cell} bukan nilai kelompok.`);
      return named;
    },
    ask,
  });
  return step("having", sqlRange, { in: inputs, out: kept }, { dropped, tests });
}
