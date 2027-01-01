/** Data yang tampil sebelum database dimuat. Berkas JSON-nya dibuat tests/content/saved.test.ts. */
import type { QueryResult } from "@/engine/database";
import type { Difference } from "@/engine/grade";
import type { Trace } from "@/engine/trace/types";
import type { Lesson, TaughtLesson } from "./schema";
import { seeds, type SeedName } from "./seeds";
import bukuDemos from "./generated/kedai-senja-buku-baru.demos.json";
import bukuExamples from "./generated/kedai-senja-buku-baru.examples.json";
import bukuResults from "./generated/kedai-senja-buku-baru.results.json";
import bukuTables from "./generated/kedai-senja-buku-baru.tables.json";
import kedaiDemos from "./generated/kedai-senja.demos.json";
import kedaiExamples from "./generated/kedai-senja.examples.json";
import kedaiResults from "./generated/kedai-senja.results.json";
import kedaiTables from "./generated/kedai-senja.tables.json";
import mingguDemos from "./generated/kedai-senja-minggu.demos.json";
import mingguExamples from "./generated/kedai-senja-minggu.examples.json";
import mingguResults from "./generated/kedai-senja-minggu.results.json";
import mingguTables from "./generated/kedai-senja-minggu.tables.json";
import ramaiDemos from "./generated/kedai-senja-ramai.demos.json";
import ramaiExamples from "./generated/kedai-senja-ramai.examples.json";
import ramaiResults from "./generated/kedai-senja-ramai.results.json";
import ramaiTables from "./generated/kedai-senja-ramai.tables.json";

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
  "kedai-senja-buku-baru": {
    tables: bukuTables,
    results: bukuResults,
    demos: bukuDemos as unknown as Record<string, Trace>,
    examples: bukuExamples as unknown as Record<string, SavedExamples>,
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
