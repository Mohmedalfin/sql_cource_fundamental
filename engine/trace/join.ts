import type { Plan, Relation } from "./analyze";
import { column, integer, select, target } from "./nodes";
import { MAX_ROWS, rowKey, run, step, type Context } from "./helpers";
import type { Range } from "./ranges";
import { tooManyRows } from "./scan";
import type { TraceRow } from "./types";
import { Unsupported } from "./unsupported";

/** Langkah untuk JOIN ke-`index` (0 = JOIN pertama): gabungkan `left` dengan `right`. */
export async function joinStep(
  context: Context,
  plan: Plan,
  index: number,
  left: TraceRow[],
  right: TraceRow[],
  sqlRange: Range,
) {
  const join = plan.joins[index]!;
  const relations = plan.relations.slice(0, index + 2);
  const result = await run(
    context,
    select({
      targetList: relations.map((relation) => target(column(relation.alias, "ctid"))),
      fromClause: [join.tree],
      limitCount: integer(MAX_ROWS + 1),
      limitOption: "LIMIT_OPTION_COUNT",
    }),
  );
  if (result.rows.length > MAX_ROWS) throw new Unsupported(tooManyRows);

  const empty = (sides: Relation[]) => Object.fromEntries(sides.flatMap(({ alias, columns }) => columns.map((name) => [`${alias}.${name}`, null])));
  const [emptyLeft, emptyRight] = [empty(relations.slice(0, -1)), empty(relations.slice(-1))];
  const leftByKey = new Map(left.map((row) => [row.key, row]));
  const rightByKey = new Map(right.map((row) => [row.key, row]));
  const matched = new Set<string>();

  const joined: TraceRow[] = result.rows.map((rids) => {
    const refs = relations.map((relation, i) => ({ alias: relation.alias, rid: rids[i]! }));
    const leftRow = leftByKey.get(rowKey(refs.slice(0, -1)));
    const rightRow = rightByKey.get(rowKey(refs.slice(-1)));
    for (const row of [leftRow, rightRow]) if (row) matched.add(row.key);
    return {
      key: rowKey(refs),
      sources: [...(leftRow?.sources ?? []), ...(rightRow?.sources ?? [])],
      cells: { ...(leftRow?.cells ?? emptyLeft), ...(rightRow?.cells ?? emptyRight) },
    };
  });

  const inputs = [...left, ...right];
  const dropped = inputs
    .filter((row) => !matched.has(row.key))
    .map((row) => ({ key: row.key, reason: "no_match" as const }));

  return step("join", sqlRange, { in: inputs, out: joined }, { dropped, join: { kind: join.kind, keys: join.keys } });
}
