import type { SqlValue } from "../database";

export type Candidate<T> = {
  row: T;
  values: SqlValue[];
  /** Baris dengan `tie` sama boleh bertukar posisi: SQL tidak menentukan urutannya. */
  tie: string;
};

/**
 * Susun kandidat supaya jendela `[offset, offset + original.length)` sama persis,
 * baris demi baris, dengan hasil query asli. Pertukaran hanya terjadi di antara
 * baris dengan `tie` yang sama. Mengembalikan null kalau tidak bisa sama.
 */
export function align<T>(
  candidates: Candidate<T>[],
  original: SqlValue[][],
  offset: number,
): T[] | null {
  const unused = new Set(candidates);
  const result: (Candidate<T> | undefined)[] = candidates.map(() => undefined);

  for (const [i, values] of original.entries()) {
    const slot = candidates[offset + i];
    if (!slot) return null;
    const wanted = JSON.stringify(values);
    const match = [...unused].find((c) => c.tie === slot.tie && JSON.stringify(c.values) === wanted);
    if (!match) return null;
    unused.delete(match);
    result[offset + i] = match;
  }

  for (const [position, candidate] of candidates.entries()) {
    if (result[position]) continue;
    const match = [...unused].find((c) => c.tie === candidate.tie)!;
    unused.delete(match);
    result[position] = match;
  }
  return result.map((candidate) => candidate!.row);
}
