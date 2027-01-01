/** Panggung mana yang bisa menggambar sebuah query. Null kalau belum ada, jadi hanya hasilnya yang tampil. */
import type { Trace } from "@/engine/trace/types";
import { canJoin } from "./join";
import { canStage } from "./process";
import { canTray } from "./trays";

export type StageName = "rows" | "trays" | "join";

export const stageFor = (trace: Trace): StageName | null =>
  canJoin(trace) ? "join" : canTray(trace) ? "trays" : canStage(trace) ? "rows" : null;
