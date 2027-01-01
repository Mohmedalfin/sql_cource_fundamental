/** Lebar huruf Red Hat Mono 0,6 em, jadi lebar kolom bisa dihitung tanpa mengukur DOM. */
export type Metrics = {
  compact: boolean;
  width: number;
  font: number; label: number; title: number;
  pad: number;
  rowH: number; rowGap: number;
  top: number; bottom: number; edge: number;
  gap: { min: number; max: number };
  chip: number;
};

export const EM = 0.6;

export function metricsFor(width: number): Metrics {
  return width < 600
    ? { compact: true, width, font: 12, label: 10, title: 11, pad: 7, rowH: 30, rowGap: 6, top: 50, bottom: 14, edge: 10, gap: { min: 34, max: 60 }, chip: 78 }
    : { compact: false, width, font: 14, label: 11, title: 12, pad: 10, rowH: 36, rowGap: 8, top: 60, bottom: 20, edge: 16, gap: { min: 56, max: 120 }, chip: 96 };
}
