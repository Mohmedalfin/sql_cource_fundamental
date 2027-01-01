import type { Node, SortBy } from "libpg-query";
import { labelOf, type Plan } from "./analyze";
import type { Context } from "./helpers";
import { stringsOf } from "./nodes";
import type { Step } from "./types";
import { Unsupported } from "./unsupported";

/**
 * ORDER BY boleh menunjuk kolom hasil lewat nomor atau nama. Di dalam
 * OVER (ORDER BY ...) keduanya tidak berlaku, jadi diganti ekspresinya.
 */
export function resolvedSortClause(plan: Plan, columns: string[]): Node[] {
  return (plan.statement.sortClause ?? []).map((item) => {
    const sort = (item as { SortBy: SortBy }).SortBy;
    if (sort.sortby_dir === "SORTBY_USING") throw new Unsupported("ORDER BY ... USING belum dianimasikan.");

    let node = sort.node!;
    if ("A_Const" in node && node.A_Const.ival) {
      node = plan.outputs[(node.A_Const.ival.ival ?? 0) - 1]?.expr ?? node;
    } else if ("ColumnRef" in node && node.ColumnRef.fields?.length === 1) {
      // Nama kolom hasil didahulukan atas kolom tabel, sama seperti aturan PostgreSQL.
      const i = columns.indexOf(stringsOf(node.ColumnRef.fields)[0]!);
      if (i >= 0) node = plan.outputs[i]!.expr;
    }
    return { SortBy: { ...sort, node } };
  });
}

/** Kolom hasil yang diurutkan, dan arahnya. Dicocokkan lewat isinya, jadi `SUM(total)` sama dengan judul AS-nya. */
export async function sortedColumns(context: Context, plan: Plan, columns: string[]): Promise<NonNullable<Step["order"]>> {
  const shown = await Promise.all(plan.outputs.map(({ expr }) => labelOf(context, expr, plan.relations)));
  return Promise.all(resolvedSortClause(plan, columns).map(async (item) => {
    const { node, sortby_dir } = (item as { SortBy: SortBy }).SortBy;
    const column = shown.indexOf(await labelOf(context, node!, plan.relations));
    return { column: column < 0 ? null : column, descending: sortby_dir === "SORTBY_DESC" };
  }));
}
