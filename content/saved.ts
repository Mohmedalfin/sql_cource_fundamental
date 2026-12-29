/** Data yang tampil sebelum database dimuat. Berkas JSON-nya dibuat tests/content/saved.test.ts. */
import type { QueryResult } from "../engine/database";
import type { Trace } from "../engine/trace/types";
import type { Lesson } from "./schema";
import { seeds, type SeedName } from "./seeds";
import kedaiDemos from "./seeds/kedai-senja.demos.json";
import kedaiResults from "./seeds/kedai-senja.results.json";
import kedaiTables from "./seeds/kedai-senja.tables.json";
import ramaiDemos from "./seeds/kedai-senja-ramai.demos.json";
import ramaiResults from "./seeds/kedai-senja-ramai.results.json";
import ramaiTables from "./seeds/kedai-senja-ramai.tables.json";

export type SavedColumn = { name: string; type: string; key: boolean; references: string | null };
export type SavedTable = { name: string; columns: SavedColumn[]; rows: (string | null)[][] };

const saved: Record<SeedName, { tables: SavedTable[]; results: Record<string, QueryResult[]>; demos: Record<string, Trace> }> = {
  "kedai-senja": { tables: kedaiTables, results: kedaiResults, demos: kedaiDemos as unknown as Record<string, Trace> },
  "kedai-senja-ramai": { tables: ramaiTables, results: ramaiResults, demos: ramaiDemos as unknown as Record<string, Trace> },
};

export function savedTables(seed: SeedName): (SavedTable & { note: string })[] {
  return Object.entries(seeds[seed].notes).map(([name, note]) => ({
    ...saved[seed].tables.find((table) => table.name === name)!,
    note,
  }));
}

/** Hasil yang diminta, satu per soal. */
export const savedResults = (lesson: Lesson): QueryResult[] => saved[lesson.seed].results[lesson.id] ?? [];

/** Trace contoh di Materi. */
export const savedDemo = (lesson: Lesson): Trace => saved[lesson.seed].demos[lesson.id]!;
