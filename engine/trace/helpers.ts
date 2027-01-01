import type { Node } from "libpg-query";
import type { Database, QueryResult, SqlValue } from "../database";
import type { SqlParser } from "../parser";
import type { RowRef, Step, StepKind, TraceRow, DropReason, Group, JoinInfo, Test } from "./types";

export const MAX_ROWS = 50;

export type Context = { db: Database; parser: SqlParser };

export async function run(context: Context, node: Node): Promise<QueryResult> {
  return context.db.query(await context.parser.deparse(node));
}

/** Sisi kosong dari LEFT, RIGHT, dan FULL JOIN punya ctid NULL dan tidak ikut dalam kunci. */
export const rowKey = (refs: { alias: string; rid: string | null }[]) =>
  refs
    .filter((ref) => ref.rid !== null)
    .map((ref) => `${ref.alias}:${ref.rid}`)
    .join("|");

export const sourcesOf = (rows: TraceRow[]): RowRef[] => {
  const seen = new Map<string, RowRef>();
  for (const source of rows.flatMap((row) => row.sources)) {
    seen.set(`${source.table}:${source.rid}`, source);
  }
  return [...seen.values()];
};

export const textOrNull = (value: unknown) => value as SqlValue;

export function step(
  kind: StepKind,
  sqlRange: [number, number],
  rows: { in: TraceRow[]; out: TraceRow[] },
  extra: { dropped?: { key: string; reason: DropReason }[]; join?: JoinInfo; groups?: Group[]; by?: string[]; tests?: Record<string, Test[]>; order?: Step["order"] } = {},
): Omit<Step, "id"> {
  return {
    kind,
    sqlRange,
    rowsIn: rows.in,
    rowsOut: rows.out,
    dropped: extra.dropped ?? [],
    ...(extra.join ? { join: extra.join } : {}),
    ...(extra.groups ? { groups: extra.groups } : {}),
    ...(extra.by ? { by: extra.by } : {}),
    ...(extra.order ? { order: extra.order } : {}),
    ...(extra.tests ? { tests: extra.tests } : {}),
    stats: {
      rowsIn: rows.in.length,
      rowsOut: rows.out.length,
      ...(extra.groups ? { groups: extra.groups.length } : {}),
    },
    issues: [],
  };
}
