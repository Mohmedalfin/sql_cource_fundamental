/** Dua syarat yang digabung di "Gabungkan syaratnya". Hasilnya dicocokkan dengan PostgreSQL di tests/features/combined-conditions.test.ts. */
import type { CombinePlay } from "@/content/schema";
import { joins } from "./signs";
import { formatCell } from "@/features/animation/table-rows";

export type Condition = CombinePlay["conditions"][number];
export type Joiner = "AND" | "OR";
export type Combination = { joiner: Joiner; not: boolean };

export const combinations: Combination[] = [
  { joiner: "AND", not: false }, { joiner: "OR", not: false }, { joiner: "AND", not: true }, { joiner: "OR", not: true },
];

export const meets = (cell: string, { sign, value }: Condition): boolean =>
  typeof value === "number" ? joins(Number(cell), sign, value) : cell === value;

export function passes([first, second]: [boolean, boolean], { joiner, not }: Combination): boolean {
  return (joiner === "AND" ? first && second : first || second) !== not;
}

export function whereOf(conditions: CombinePlay["conditions"], { joiner, not }: Combination): string {
  const joined = conditions.map(({ column, sign, value }) => `${column} ${sign} ${typeof value === "number" ? value : `'${value}'`}`).join(` ${joiner} `);
  return `WHERE ${not ? `NOT (${joined})` : joined}`;
}

/** Tulisan pendek di badan baris: "kopi" atau "< 20.000". */
export const shortOf = ({ sign, value }: Condition) => typeof value === "number" ? `${sign} ${formatCell(String(value), true)}` : value;

export function meaningOf({ joiner, not }: Combination): string {
  if (joiner === "AND") return not ? "Semua ikut, kecuali yang cocok di kedua syarat." : "Hanya yang cocok di kedua syarat.";
  return not ? "Hanya yang tidak cocok di kedua syarat." : "Yang cocok di salah satu syarat, atau di keduanya.";
}

/** Petak tiap baris: yang ikut dan yang terbuang masing-masing mengisi barisannya dari kiri. */
export function placesOf(joining: boolean[], perLine: number): { column: number; line: number }[] {
  const filled = { true: 0, false: 0 };
  return joining.map((stays) => {
    const index = filled[`${stays}`]++;
    return { column: index % perLine, line: Math.floor(index / perLine) };
  });
}

export const linesOf = (count: number, perLine: number) => Math.ceil(count / perLine);
