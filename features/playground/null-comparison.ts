/** Empat pertanyaan di "Tanya kolom yang kosong". Jawabannya dicocokkan dengan PostgreSQL di tests/features/null-comparison.test.ts. */
export const questions = ["equals", "differs", "equalsNull", "isNull"] as const;
export type Question = (typeof questions)[number];

/** Jawaban satu baris. `null` berarti tidak diketahui. */
export function answerOf(cell: string | null, question: Question, value: string): boolean | null {
  if (question === "isNull") return cell === null;
  if (question === "equalsNull" || cell === null) return null;
  return (cell === value) === (question === "equals");
}

/** Bagian syarat setelah nama kolomnya. */
export const testOf = (question: Question, value: string) =>
  ({ equals: `= '${value}'`, differs: `!= '${value}'`, equalsNull: "= NULL", isNull: "IS NULL" })[question];

export const describeQuestion = (question: Question, column: string, value: string) => ({
  equals: `Yang ${column}nya NULL menjawab tidak diketahui. Yang tidak pasti ikut terbuang.`,
  differs: `Yang NULL mungkin saja bukan ${value}, tetapi tidak pasti. Jadi ikut terbuang.`,
  equalsNull: "Dibandingkan dengan NULL, jawabannya selalu tidak diketahui. Tidak ada yang ikut.",
  isNull: "Belum diisi? Jawabannya selalu ya atau tidak, juga untuk yang NULL.",
})[question];
