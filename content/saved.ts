/** Data yang tampil sebelum database dimuat. Berkas JSON-nya dibuat tests/content/saved.test.ts. */
import type { QueryResult } from "../engine/database";
import type { Lesson } from "./schema";
import { seeds, type SeedName } from "./seeds";
import kedaiResults from "./seeds/kedai-senja.results.json";
import kedaiTables from "./seeds/kedai-senja.tables.json";

export type SavedColumn = { name: string; type: string; key: boolean; references: string | null };
export type SavedTable = { name: string; columns: SavedColumn[]; rows: (string | null)[][] };

const saved: Record<SeedName, { tables: SavedTable[]; results: Record<string, QueryResult[]> }> = {
  "kedai-senja": { tables: kedaiTables, results: kedaiResults },
};

export function savedTables(seed: SeedName): (SavedTable & { note: string })[] {
  return Object.entries(seeds[seed].notes).map(([name, note]) => ({
    ...saved[seed].tables.find((table) => table.name === name)!,
    note,
  }));
}

/** Hasil yang diminta, satu per soal. */
export const savedResults = (lesson: Lesson): QueryResult[] => saved[lesson.seed].results[lesson.id] ?? [];
