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

/** Warna yang sama, lebih gelap untuk sisi yang tidak kena cahaya. */
export function shade(color: string, factor: number): string {
  const channels = [1, 3, 5].map((start) => Math.round(parseInt(color.slice(start, start + 2), 16) * factor));
  return `#${channels.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}

export const INK = "#1D2033";

/** Warna tiap menu, sama di semua layar. */
export const rowColors = {
  orange: "#F7A072",
  green: "#8FD694",
  yellow: "#FFC83D",
  purple: "#B79CF2",
  pink: "#F9A8C5",
  teal: "#6FD0DC",
};
export type RowColor = keyof typeof rowColors;
