/** Pola yang disusun di "Susun polanya". Hasilnya dicocokkan dengan PostgreSQL di tests/features/pattern-choice.test.ts. */
export type Place = "start" | "end" | "anywhere";

export const places: { place: Place; name: string; meaning: string }[] = [
  { place: "start", name: "di awal", meaning: "diawali" },
  { place: "end", name: "di akhir", meaning: "diakhiri" },
  { place: "anywhere", name: "di mana saja", meaning: "mengandung" },
];

export const patternOf = (word: string, place: Place) => `${place === "start" ? "" : "%"}${word}${place === "end" ? "" : "%"}`;

/** Letak katanya di teks, dan apakah letaknya sesuai pola. `at` null kalau katanya tidak ada. */
export function findWord(text: string, word: string, place: Place): { at: number | null; matches: boolean } {
  if (place === "end" && text.endsWith(word)) return { at: text.length - word.length, matches: true };
  const at = text.indexOf(word);
  if (at === -1) return { at: null, matches: false };
  return { at, matches: place === "anywhere" || (place === "start" && at === 0) };
}

export function describePattern(word: string, place: Place, count: number): string {
  const { meaning } = places.find((item) => item.place === place)!;
  return count === 0 ? `Tidak ada nama yang ${meaning} ${word}.` : `Yang namanya ${meaning} ${word}. Tanda % boleh diisi apa saja.`;
}
