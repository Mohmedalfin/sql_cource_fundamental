/** Urutan putar bagian “Kenapa totalnya dobel?”: FROM, JOIN, lalu SUM baris demi baris. */
export type DoubleTotalFrame = {
  step: 0 | 1 | 2;
  /** Berapa baris yang sudah dijumlahkan, dan baris yang sedang dijumlahkan. */
  added: number;
  adding: number | null;
  hold: number;
};

export function doubleTotalFrames(rows: number, from = 0, to = 2): DoubleTotalFrame[] {
  const frames: DoubleTotalFrame[] = [
    { step: 0, added: 0, adding: null, hold: 2000 },
    { step: 1, added: 0, adding: null, hold: 3600 },
    { step: 2, added: 0, adding: null, hold: 600 },
    ...Array.from({ length: rows }, (_, row) => ({ step: 2 as const, added: row + 1, adding: row, hold: 950 })),
    { step: 2, added: rows, adding: null, hold: 0 },
  ];
  return frames.filter((frame) => frame.step >= from && frame.step <= to);
}
