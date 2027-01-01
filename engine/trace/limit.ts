import type { Node } from "libpg-query";
import type { Plan } from "./analyze";
import { select, target } from "./nodes";
import { run, step, type Context } from "./helpers";
import type { Range } from "./ranges";
import type { TraceRow } from "./types";

export type Window = { offset: number; count: number | null };

/** Nilai LIMIT dan OFFSET boleh berupa ekspresi, jadi PostgreSQL yang menghitungnya. */
export async function limitWindow(context: Context, plan: Plan): Promise<Window> {
  const evaluate = async (node: Node | undefined) => {
    if (!node) return null;
    const value = (await run(context, select({ targetList: [target(node)] }))).rows[0]![0];
    return value === null ? null : Math.round(Number(value));
  };
  const { limitOffset, limitCount } = plan.statement;
  return { offset: (await evaluate(limitOffset)) ?? 0, count: await evaluate(limitCount) };
}

export const cut = <T>(rows: T[], { offset, count }: Window) =>
  rows.slice(offset, count === null ? undefined : offset + count);

export function limitStep(inputs: TraceRow[], window: Window, sqlRange: Range) {
  const kept = cut(inputs, window);
  const keys = new Set(kept.map((row) => row.key));
  const dropped = inputs
    .filter((row) => !keys.has(row.key))
    .map((row) => ({ key: row.key, reason: "cut" as const }));
  return step("limit", sqlRange, { in: inputs, out: kept }, { dropped });
}
