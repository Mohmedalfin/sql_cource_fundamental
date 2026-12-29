/** Bentuk dasar dunia isometrik: balok, pulau, pohon, awan, kolam. */
import { INK, shade, type Point, type Space } from "./space";

type FaceProps = { space: Space; points: Point[]; fill: string; radius?: number; opacity?: number };

export const Face = ({ space, points, fill, radius = 5, opacity }: FaceProps) => (
  <polygon
    points={space.points(points)}
    fill={fill}
    stroke={fill}
    strokeWidth={radius}
    strokeLinejoin="round"
    opacity={opacity}
  />
);

export const slab = (x: number, y: number, z: number, w: number, d: number): Point[] => [
  [x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z],
];

type BoxProps = {
  space: Space;
  at: [x: number, y: number, z: number];
  size: [w: number, d: number, h: number];
  /** Warna sisi atas, depan, dan samping. Dua yang terakhir boleh dihitung dari atas. */
  colors: [top: string, front?: string, side?: string];
  radius?: number;
};

export function Box({ space, at: [x, y, z], size: [w, d, h], colors, radius }: BoxProps) {
  const [top, front = shade(top, 0.84), side = shade(top, 0.7)] = colors;
  const X = x + w, Y = y + d, Z = z + h;
  return (
    <>
      <Face space={space} radius={radius} fill={side} points={[[x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z]]} />
      <Face space={space} radius={radius} fill={front} points={[[X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z]]} />
      <Face space={space} radius={radius} fill={top} points={slab(x, y, Z, w, d)} />
    </>
  );
}

export const land = {
  sand: ["#FFE08A", "#F2B53C", "#DB9722"],
  white: ["#FFFFFF", "#C3CFF2", "#A5B5E6"],
  bridge: ["#FFFFFF", "#C9D3EE", "#AEBBE0"],
  green: ["#C9F0D8", "#86D3A5", "#63B585"],
  violet: ["#E3D9FF", "#B7A2F2", "#957CDD"],
  gate: ["#4C74F0", "#2450D8", "#173AA8"],
  gateTop: ["#6C8FF7", "#2450D8", "#173AA8"],
} satisfies Record<string, [string, string, string]>;

type IslandProps = { space: Space; at: [number, number]; size: [number, number]; depth?: number; colors?: BoxProps["colors"] };

export const Island = ({ space, at: [x, y], size: [w, d], depth = 1, colors = land.sand }: IslandProps) => (
  <Box space={space} at={[x, y, -depth]} size={[w, d, depth]} colors={colors} radius={space.unit * 0.42} />
);

/** Tempat satu baris di pulau tabel. */
export const Slot = ({ space, x, y, length }: { space: Space; x: number; y: number; length: number }) => (
  <Face space={space} radius={space.unit * 0.12} fill="#F3C95A" points={slab(x, y, 0, 0.95, length)} />
);

export function Tree({ space, x, y, scale = 1 }: { space: Space; x: number; y: number; scale?: number }) {
  const u = space.unit * scale;
  return (
    <g transform={`translate(${space.at([x, y]).join(" ")})`}>
      <ellipse rx={u * 0.4} ry={u * 0.16} fill={INK} opacity={0.16} />
      <rect x={-u * 0.07} y={-u * 0.6} width={u * 0.14} height={u * 0.6} rx={u * 0.05} fill="#8A4B2A" />
      <circle cy={-u * 0.95} r={u * 0.5} fill="#2E9E63" />
      <circle cx={-u * 0.13} cy={-u * 1.1} r={u * 0.3} fill="#58C086" />
    </g>
  );
}

type CloudProps = { x: number; y: number; scale: number; fill?: string; className?: string };

export const Cloud = ({ x, y, scale, fill = "#FFFFFF", className }: CloudProps) => (
  <g className={className}>
    <path
      transform={`translate(${x} ${y}) scale(${scale})`}
      d="M0 40a22 22 0 0 1 14-41 34 34 0 0 1 64-9 26 26 0 0 1 40 13 19 19 0 0 1 2 37z"
      fill={fill}
    />
  </g>
);

/** Kolam pelampung tempat baris yang terbuang bersantai. */
export function Pool({ space, at: [x, y], size: [w, d] }: { space: Space; at: [number, number]; size: [number, number] }) {
  const u = space.unit;
  const layer = (z: number, fill: string, radius = u) => (
    <Face space={space} radius={radius} fill={fill} points={slab(x, y, z, w, d)} />
  );
  const ripples = [[0.12, 0.2], [0.9, 0.75], [0.2, 0.9]].map(([a, b]) => space.at([x + w * a!, y + d * b!]));
  return (
    <>
      {layer(-0.95, "#C4482A")}
      {layer(-0.55, "#FFFFFF")}
      {layer(-0.3, "#E25C33")}
      {layer(0, "#F9835C")}
      {layer(0, "#2F9FCB", u * 0.35)}
      <g transform={`translate(0 ${u * 0.16})`}>{layer(0, "#66CDEB", u * 0.16)}</g>
      {ripples.map(([cx, cy]) => (
        <path
          key={cx}
          d={`M${cx - u * 0.4} ${cy}q${u * 0.2} ${-u * 0.12} ${u * 0.4} 0t${u * 0.4} 0`}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={u * 0.07}
          strokeLinecap="round"
          opacity={0.8}
        />
      ))}
    </>
  );
}
