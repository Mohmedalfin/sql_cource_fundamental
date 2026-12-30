/** Satu baris data yang hidup: balok bermata. Titik nolnya di sudut belakang balok. */
import type { ReactNode } from "react";
import styles from "./row-character.module.css";
import { Box, Face, slab } from "./shapes";
import { INK, WHITE } from "./colors";
import { createSpace } from "./space";

export const ROW_WIDTH = 0.95;
export const ROW_HEIGHT = 0.72;
/** Tinggi kaki. Baris tanpa kaki langsung menempel di pulaunya. */
const LEG_HEIGHT = 0.26;

type Props = {
  unit: number;
  length: number;
  color: string;
  name?: string;
  price?: string;
  legs?: boolean;
  mood?: "happy" | "sad" | "asleep";
  /** Kacamata hitam. "ready" berarti baru dipakai saat baris masuk kolam. */
  glasses?: "ready" | "on";
};

export function RowCharacter({ unit: u, length, color, name, price, legs = false, mood = "happy", glasses }: Props) {
  const space = createSpace(u);
  const base = legs ? LEG_HEIGHT : 0;
  const top = base + ROW_HEIGHT;
  const eyes = [length - 0.42, length - 1.06].map((y) => space.at([ROW_WIDTH - 0.2, y, top]));

  return (
    <g>
      {legs &&
        [0.2, 0.5, 0.8].map((part, index) => {
          const [x, y] = space.at([ROW_WIDTH, length * part]);
          return (
            <g key={part} className={`${styles.leg} ${index % 2 ? styles.legOdd : ""}`}>
              <rect x={x - u * 0.09} y={y - u * 0.3} width={u * 0.18} height={u * 0.38} rx={u * 0.09} fill={INK} />
            </g>
          );
        })}
      <g className={styles.body}>
        <Box space={space} at={[0, 0, base]} size={[ROW_WIDTH, length, ROW_HEIGHT]} colors={[color]} radius={u * 0.14} />
        <Shine unit={u} length={length} z={top} />
        <g transform={`${space.onFront([ROW_WIDTH, length, top])} scale(${u})`}>
          <path d={mood === "sad" ? "M.66 .5q.2 -.26 .4 0" : "M.66 .34q.2 .26 .4 0"} fill="none" stroke={INK} strokeWidth={0.075} strokeLinecap="round" />
          <ellipse cx={0.24} cy={0.36} rx={0.15} ry={0.09} fill={WHITE} opacity={0.55} />
          <ellipse cx={1.48} cy={0.36} rx={0.15} ry={0.09} fill={WHITE} opacity={0.55} />
        </g>
        {name && <TopText unit={u} y={length - 1.57} z={top} size={0.345}>{name}</TopText>}
        {price && (
          <TopText unit={u} y={0.14} z={top} align="end" size={name ? 0.345 : 0.5} weight={name ? 500 : 700}>
            {price}
          </TopText>
        )}
        <g className={styles.eyes}>
          {eyes.map((at) => (mood === "asleep"
            ? <ClosedEye key={at.join()} at={at} radius={u * 0.27} />
            : <Eye key={at.join()} at={at} radius={u * 0.27} />
          ))}
        </g>
        {glasses && <Glasses eyes={eyes} radius={u * 0.27} on={glasses === "on"} />}
      </g>
    </g>
  );
}

/** Garis cahaya di tepi atas balok. */
export const Shine = ({ unit, length, z }: { unit: number; length: number; z: number }) => (
  <Face space={createSpace(unit)} radius={0} fill={WHITE} opacity={0.45} points={slab(0.1, 0.1, z, 0.1, length - 0.2)} />
);

type TopTextProps = {
  unit: number; y: number; z: number; size: number; baseline?: number;
  align?: "start" | "middle" | "end"; weight?: number; children: ReactNode;
};

/** Tulisan di sisi atas balok, sejajar panjangnya. */
export const TopText = ({ unit, y, z, size, baseline = 0.62, align = "start", weight = 700, children }: TopTextProps) => (
  <text
    transform={createSpace(unit).onTop([0, y, z])}
    y={baseline * unit}
    textAnchor={align}
    fontWeight={weight}
    fontSize={size * unit}
    fill={INK}
  >
    {children}
  </text>
);

export const Eye = ({ at: [x, y], radius: r, look = 1 }: { at: [number, number]; radius: number; look?: 1 | -1 }) => (
  <g transform={`translate(${x} ${y}) scale(${r})`}>
    <circle cy={-0.7} r={1} fill={WHITE} />
    <circle cx={look * 0.24} cy={-0.53} r={0.52} fill={INK} />
    <circle cx={look * 0.24 + 0.17} cy={-0.78} r={0.17} fill={WHITE} />
  </g>
);

const ClosedEye = ({ at: [x, y], radius: r }: { at: [number, number]; radius: number }) => (
  <path d={`M${x - r * 0.8} ${y - r * 0.7}q${r * 0.8} ${r * 0.8} ${r * 1.6} 0`} fill="none" stroke={INK} strokeWidth={r * 0.36} strokeLinecap="round" />
);

function Glasses({ eyes, radius: r, on }: { eyes: [number, number][]; radius: number; on: boolean }) {
  const [near, far] = eyes as [[number, number], [number, number]];
  return (
    <g className={`${styles.glasses} ${on ? styles.glassesOn : ""}`}>
      {eyes.map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${r})`}>
          <rect x={-1.02} y={-0.65} width={2.04} height={1.45} rx={0.55} transform="translate(0 -.7) skewY(-12)" fill={INK} />
          <path d="M-.5 -.7l.5 -.45" stroke={WHITE} strokeWidth={0.22} strokeLinecap="round" opacity={0.8} />
        </g>
      ))}
      <path d={`M${near[0]} ${near[1] - r * 0.95}L${far[0]} ${far[1] - r * 0.95}`} stroke={INK} strokeWidth={r * 0.35} />
    </g>
  );
}

export { styles as rowStyles };
