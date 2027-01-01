/**
 * Dunia isometrik: x ke kanan bawah, y ke kiri bawah, z ke atas.
 * Semua gambar tokoh, pulau, dan gerbang memakai proyeksi ini.
 */
export const COS = 0.866;
export const SIN = 0.5;

export type Point = [x: number, y: number, z?: number];

const round = (value: number) => Math.round(value * 10) / 10;

export type Space = ReturnType<typeof createSpace>;

export function createSpace(unit: number, originX = 0, originY = 0) {
  const at = ([x, y, z = 0]: Point): [number, number] => [
    round(originX + (x - y) * COS * unit),
    round(originY + (x + y) * SIN * unit - z * unit),
  ];
  return {
    unit,
    at,
    points: (list: Point[]) => list.map((point) => at(point).join()).join(" "),
    /** Tulisan yang menempel di sisi atas, dimulai dari titik ini. */
    onTop: (point: Point) => `matrix(${COS} ${-SIN} ${COS} ${SIN} ${at(point).join(" ")})`,
    /** Tulisan yang menempel di sisi depan. */
    onFront: (point: Point) => `matrix(${COS} ${-SIN} 0 1 ${at(point).join(" ")})`,
  };
}
