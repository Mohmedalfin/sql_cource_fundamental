import type { Node, SortBy } from "libpg-query";
import type { SqlValue } from "../database";
import type { Plan } from "./analyze";
import { column, select, str, target } from "./nodes";
import { rowKey, run, sourcesOf, step, type Context } from "./helpers";
import type { Range } from "./ranges";
import type { Group, TraceRow } from "./types";
import { Unsupported } from "./unsupported";

export const countAll: Node = { FuncCall: { funcname: [str("count")], agg_star: true } };

export const ascending = (node: Node): Node => ({
  SortBy: { node, sortby_dir: "SORTBY_DEFAULT", sortby_nulls: "SORTBY_NULLS_DEFAULT" } satisfies SortBy,
});

export const denseRank = (orderClause: Node[]): Node => ({
  // 1058 adalah bingkai bawaan yang dihasilkan parser untuk OVER (ORDER BY ...).
  FuncCall: { funcname: [str("dense_rank")], over: { orderClause, frameOptions: 1058 } },
});

/** Satu baris jawaban per kelompok, sebelum HAVING. Urutan kelompoknya selalu sama. */
export function askGroups(context: Context, { statement, groupBy }: Plan, nodes: Node[]) {
  return run(
    context,
    select({
      targetList: nodes.map((node) => target(node)),
      fromClause: statement.fromClause,
      whereClause: statement.whereClause,
      ...(groupBy.length ? { groupClause: groupBy, sortClause: groupBy.map(ascending) } : {}),
    }),
  );
}

export type Grouped = {
  step: ReturnType<typeof step>;
  /** Kunci pencocokan (nilai GROUP BY) tiap baris kelompok, urut sama dengan `step.rowsOut`. */
  identities: string[];
};

/** Anggota kelompok ditentukan PostgreSQL lewat dense_rank, bukan oleh JavaScript. */
export async function groupStep(
  context: Context,
  plan: Plan,
  inputs: TraceRow[],
  sqlRange: Range,
): Promise<Grouped> {
  const { statement, relations, groupBy, aggregates } = plan;
  const summaries = await askGroups(context, plan, [...groupBy, ...aggregates, countAll]);

  const members: string[][] = summaries.rows.map(() => []);
  if (groupBy.length === 0) {
    members[0] = inputs.map((row) => row.key);
  } else {
    const ranked = await run(
      context,
      select({
        targetList: [
          ...relations.map((relation) => target(column(relation.alias, "ctid"))),
          target(denseRank(groupBy.map(ascending))),
        ],
        fromClause: statement.fromClause,
        whereClause: statement.whereClause,
      }),
    );
    const rankOf = new Map(
      ranked.rows.map((row) => [
        rowKey(relations.map((relation, i) => ({ alias: relation.alias, rid: row[i]! }))),
        Number(row[relations.length]),
      ]),
    );
    for (const row of inputs) members[rankOf.get(row.key)! - 1]!.push(row.key);
  }

  const byKey = new Map(inputs.map((row) => [row.key, row]));
  const labels = [...plan.groupLabels, ...plan.aggregateLabels];
  const groups: Group[] = [];
  const rows: TraceRow[] = [];

  summaries.rows.forEach((values: SqlValue[], i) => {
    if (Number(values.at(-1)) !== members[i]!.length) {
      throw new Unsupported("Anggota kelompok tidak bisa dipastikan.");
    }
    const key = `group:${i + 1}`;
    const keyValues = values.slice(0, groupBy.length).map((value) => value ?? "NULL");
    groups.push({ key, label: groupBy.length ? keyValues.join(", ") : "Semua baris", members: members[i]! });
    rows.push({
      key,
      sources: sourcesOf(members[i]!.map((member) => byKey.get(member)!)),
      cells: Object.fromEntries(labels.map((label, c) => [label, values[c]])),
    });
  });

  return {
    step: step("group", sqlRange, { in: inputs, out: rows }, { groups, by: plan.groupLabels }),
    identities: summaries.rows.map((values) => JSON.stringify(values.slice(0, groupBy.length))),
  };
}
