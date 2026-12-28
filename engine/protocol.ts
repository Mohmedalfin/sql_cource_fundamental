/** Pesan antara client.ts dan worker.ts. */
import type { AnswerCheck, AnswerKey } from "./grade";
import type { Trace } from "./trace/types";

export type QueryError = { code: string; message: string; position?: number };

/** Pekerjaan untuk satu query user. */
export type Job = { type: "run"; sql: string } | { type: "check"; sql: string; key: AnswerKey };

export type ToWorker = { type: "init"; seed: string } | (Job & { id: number });

export type FromWorker =
  | { type: "booted" }
  | { type: "ready" }
  | { type: "failed"; message: string }
  | { type: "result"; id: number; trace: Trace }
  | { type: "checked"; id: number; check: AnswerCheck }
  | { type: "error"; id: number; error: QueryError };
