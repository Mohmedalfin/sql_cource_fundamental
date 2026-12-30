/** Rentang di "Geser batasnya". Hasilnya dicocokkan dengan PostgreSQL di tests/features/price-range.test.ts. */
import { formatCell } from "@/features/animation/table-rows";

/** Batas pertama dan kedua, sesuai urutan menulisnya. Boleh terbalik. */
export type Limits = readonly [number, number];

export const inRange = (value: number, [first, second]: Limits) => first <= value && value <= second;

const amount = (value: number) => formatCell(String(value), true);

export function describeRange([first, second]: Limits): string {
  if (first > second) return `Tidak ada angka yang mulai dari ${amount(first)} dan berhenti di ${amount(second)}, jadi nol baris.`;
  if (first === second) return `Hanya yang tepat ${amount(first)}.`;
  return `Dari ${amount(first)} sampai ${amount(second)}, dan kedua batasnya ikut.`;
}

/** Tingkat tiap benda di atas garis, supaya tidak ada yang bertumpuk. `items` urut dari kiri. */
export function levelsOf(items: { center: number; width: number }[], gap: number): number[] {
  const ends: number[] = [];
  return items.map(({ center, width }) => {
    const free = ends.findIndex((end) => end + gap <= center - width / 2);
    const level = free === -1 ? ends.length : free;
    ends[level] = center + width / 2;
    return level;
  });
}
