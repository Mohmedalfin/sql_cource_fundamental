/** Kolom yang dinyalakan di "Nyalakan kolomnya". Hasilnya dicocokkan dengan PostgreSQL di tests/features/column-choice.test.ts. */
import type { Cells } from "@/features/animation/table-rows";

/** Kolom yang baru dinyalakan masuk paling akhir. */
export const toggleColumn = (chosen: string[], name: string): string[] =>
  chosen.includes(name) ? chosen.filter((item) => item !== name) : [...chosen, name];

export const selectOf = (chosen: string[], table: string) => `SELECT ${chosen.join(", ") || "…"}\nFROM ${table}`;

export function pickColumns({ columns, rows }: Cells, chosen: string[]): Cells {
  const places = chosen.map((name) => columns.indexOf(name));
  return { columns: chosen, rows: rows.map((row) => places.map((place) => row[place] ?? null)) };
}

export function describeChoice(chosen: string[], { columns, rows }: Cells): string {
  if (chosen.length === 0) return "Belum ada kolom yang menyala. Tekan salah satu.";
  if (chosen.join() === columns.join()) return "Semua kolom, dengan urutan aslinya. Sama dengan menulis SELECT *.";
  return `${chosen.length} kolom: ${chosen.join(", lalu ")}. Barisnya tetap ${rows.length}.`;
}
