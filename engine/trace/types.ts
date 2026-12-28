export type RowRef = { table: string; rid: string };

/** `cells` menyimpan nilai dalam bentuk teks PostgreSQL, atau null. */
export type TraceRow = { key: string; sources: RowRef[]; cells: Record<string, unknown> };

export type StepKind =
  | "create" | "insert" | "update" | "delete" | "reject"
  | "scan" | "join" | "filter" | "group" | "having"
  | "window" | "project" | "distinct" | "setop" | "sort" | "limit"
  | "cte";

export type DropReason = "false" | "unknown" | "no_match" | "cut";

export type Issue = { code: string; severity: "error" | "warning"; rows: string[]; message: string };

export type Group = { key: string; label: string; members: string[] };

export type Step = {
  id: string;
  kind: StepKind;
  /** Bagian query yang disorot, sebagai indeks string JavaScript. */
  sqlRange: [number, number];
  rowsIn: TraceRow[];
  rowsOut: TraceRow[];
  dropped: { key: string; reason: DropReason }[];
  groups?: Group[];
  stats: { rowsIn: number; rowsOut: number; groups?: number };
  issues: Issue[];
};

export type Trace = {
  sql: string;
  steps: Step[];
  result: { columns: string[]; rows: unknown[][] };
  coverage: "full" | "result_only";
  unsupported?: string;
};
