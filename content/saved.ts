/** Data yang tampil sebelum database dimuat. Berkas JSON-nya dibuat tests/content/saved.test.ts. */
import type { QueryResult } from "../engine/database";
import type { Difference } from "../engine/grade";
import type { Trace } from "../engine/trace/types";
import type { Lesson, TaughtLesson } from "./schema";
import { seeds, type SeedName } from "./seeds";
import kedaiDemos from "./seeds/kedai-senja.demos.json";
import kedaiExamples from "./seeds/kedai-senja.examples.json";
import kedaiResults from "./seeds/kedai-senja.results.json";
import kedaiTables from "./seeds/kedai-senja.tables.json";
import mingguDemos from "./seeds/kedai-senja-minggu.demos.json";
import mingguExamples from "./seeds/kedai-senja-minggu.examples.json";
import mingguResults from "./seeds/kedai-senja-minggu.results.json";
import mingguTables from "./seeds/kedai-senja-minggu.tables.json";
import ramaiDemos from "./seeds/kedai-senja-ramai.demos.json";
import ramaiExamples from "./seeds/kedai-senja-ramai.examples.json";
import ramaiResults from "./seeds/kedai-senja-ramai.results.json";
import ramaiTables from "./seeds/kedai-senja-ramai.tables.json";

export type SavedColumn = { name: string; type: string; key: boolean; references: string | null };
export type SavedTable = { name: string; columns: SavedColumn[]; rows: (string | null)[][] };

/** Hasil tiap aturan di Materi, dan hasil query yang kelihatannya benar sebelum dan sesudah diperbaiki. */
export type SavedExamples = {
  rules: QueryResult[];
  trap: { wrong: QueryResult; right: QueryResult; difference: Difference };
};

type Saved = {
  tables: SavedTable[];
  results: Record<string, QueryResult[]>;
  demos: Record<string, Trace>;
  examples: Record<string, SavedExamples>;
};

const saved: Record<SeedName, Saved> = {
  "kedai-senja": {
    tables: kedaiTables,
    results: kedaiResults,
    demos: kedaiDemos as unknown as Record<string, Trace>,
    examples: kedaiExamples,
  },
  "kedai-senja-ramai": {
    tables: ramaiTables,
    results: ramaiResults,
    demos: ramaiDemos as unknown as Record<string, Trace>,
    examples: ramaiExamples as unknown as Record<string, SavedExamples>,
  },
  "kedai-senja-minggu": {
    tables: mingguTables,
    results: mingguResults,
    demos: mingguDemos as unknown as Record<string, Trace>,
    examples: mingguExamples as unknown as Record<string, SavedExamples>,
  },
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
export const savedDemo = (lesson: TaughtLesson): Trace => saved[lesson.seed].demos[lesson.id]!;

export const savedExamples = (lesson: TaughtLesson): SavedExamples => saved[lesson.seed].examples[lesson.id]!;
