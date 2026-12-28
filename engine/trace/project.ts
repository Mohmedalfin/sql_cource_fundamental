import type { SqlValue } from "../database";
import type { Plan } from "./analyze";
import { column, select, target } from "./nodes";
import { rowKey, run, type Context } from "./helpers";
import type { TraceRow } from "./types";
import type { Candidate } from "./align";
import { cellNames } from "./outputs";
import { countAll, denseRank } from "./group";
import { resolvedSortClause } from "./sort";
import { Unsupported } from "./unsupported";

/**
 * Jalankan daftar SELECT, dengan kolom tersembunyi di ujung untuk mengenali baris
 * asalnya: ctid tiap tabel, atau nilai GROUP BY untuk query berkelompok.
 *
 * LIMIT dibuang supaya semua baris terlihat. Dengan ORDER BY, baris datang sudah
 * urut dan `tie` berisi peringkatnya: baris seri boleh bertukar posisi.
 */
export async function projectRows(
  context: Context,
  plan: Plan,
  inputs: TraceRow[],
  columns: string[],
  identities?: string[],
): Promise<{ rows: Candidate<TraceRow>[]; names: string[] }> {
  const { statement, relations, groupBy } = plan;
  const hidden = plan.grouped
    ? [...groupBy, countAll].map((node, i) => target(node, `__key${i}`))
    : relations.map((relation, i) => target(column(relation.alias, "ctid"), `__rid${i}`));
  const sortClause = resolvedSortClause(plan, columns);
  if (sortClause.length) hidden.push(target(denseRank(sortClause), "__tie"));

  const result = await run(
    context,
    select({
      ...statement,
      targetList: [...statement.targetList!, ...hidden],
      limitCount: undefined,
      limitOffset: undefined,
      limitOption: "LIMIT_OPTION_DEFAULT",
    }),
  );
  const names = cellNames(columns, plan.outputs);
  const byKey = new Map(inputs.map((row) => [row.key, row]));

  const rows = result.rows.map((row) => {
    const values: SqlValue[] = row.slice(0, columns.length);
    const extra = row.slice(columns.length);
    const input = plan.grouped
      ? inputs[identities!.indexOf(JSON.stringify(extra.slice(0, groupBy.length)))]
      : byKey.get(rowKey(relations.map((relation, i) => ({ alias: relation.alias, rid: extra[i]! }))));
    if (!input) throw new Unsupported("Asal baris hasil tidak bisa dipastikan.");

    const cells = Object.fromEntries(names.map((name, i) => [name, values[i]]));
    const tie = sortClause.length ? extra.at(-1)! : "";
    return { row: { key: input.key, sources: input.sources, cells }, values, tie };
  });
  return { rows, names };
}
