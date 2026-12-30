/** Enam tanda pembanding di "Ganti tandanya". */
import type { SignPlay } from "@/content/schema";
import { formatCell } from "@/features/animation/table-rows";

export type Sign = SignPlay["start"];

export const signs: { sign: Sign; name: string }[] = [
  { sign: "=", name: "sama dengan" },
  { sign: "!=", name: "tidak sama dengan" },
  { sign: "<", name: "kurang dari" },
  { sign: "<=", name: "kurang dari atau sama" },
  { sign: ">", name: "lebih dari" },
  { sign: ">=", name: "lebih dari atau sama" },
];

/** Hasilnya dicocokkan dengan PostgreSQL di tests/features/signs.test.ts. */
export function joins(value: number, sign: Sign, limit: number): boolean {
  if (value === limit) return sign === "=" || sign === "<=" || sign === ">=";
  return sign === "!=" || (value < limit ? sign.startsWith("<") : sign.startsWith(">"));
}

export function meaningOf(sign: Sign, limit: number): string {
  const amount = formatCell(String(limit), true);
  if (sign === "=") return `Hanya yang tepat ${amount}.`;
  if (sign === "!=") return `Semuanya, kecuali yang tepat ${amount}.`;
  const side = sign.startsWith("<") ? "di bawah" : "di atas";
  return sign.endsWith("=")
    ? `Yang ${side} ${amount}, dan angka ${amount} juga ikut.`
    : `Yang ${side} ${amount}. Angka ${amount} sendiri tidak ikut.`;
}
