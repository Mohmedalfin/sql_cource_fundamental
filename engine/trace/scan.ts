import { allColumns, column, integer, select, target } from "./nodes";
import { MAX_ROWS, rowKey, run, type Context } from "./helpers";
import type { Relation } from "./analyze";
import type { TraceRow } from "./types";
import { Unsupported } from "./unsupported";

/** Baca semua baris satu tabel, dengan ctid sebagai identitas baris. */
export async function scanRows(context: Context, relation: Relation): Promise<TraceRow[]> {
  const result = await run(
    context,
    select({
      targetList: [target(column(relation.alias, "ctid")), target(allColumns(relation.alias))],
      fromClause: [relation.node],
      limitCount: integer(MAX_ROWS + 1),
      limitOption: "LIMIT_OPTION_COUNT",
    }),
  );
  if (result.rows.length > MAX_ROWS) throw new Unsupported(tooManyRows);

  return result.rows.map(([rid, ...values]) => ({
    key: rowKey([{ alias: relation.alias, rid: rid! }]),
    sources: [{ table: relation.name, rid: rid! }],
    cells: Object.fromEntries(relation.columns.map((name, i) => [`${relation.alias}.${name}`, values[i]])),
  }));
}

export const tooManyRows = `Animasi hanya untuk paling banyak ${MAX_ROWS} baris per langkah.`;
