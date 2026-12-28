/** Pesan antara client.ts dan worker.ts. */
import type { Trace } from "./trace/types";

export type QueryError = { code: string; message: string; position?: number };

export type ToWorker = { type: "init"; seed: string } | { type: "run"; id: number; sql: string };

export type FromWorker =
  | { type: "booted" }
  | { type: "ready" }
  | { type: "failed"; message: string }
  | { type: "result"; id: number; trace: Trace }
  | { type: "error"; id: number; error: QueryError };
