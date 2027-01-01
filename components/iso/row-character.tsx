/** Satu baris data yang hidup: balok panjang dengan kepala tokoh pilihan user. Titik nolnya di sudut belakang balok. */
import type { CSSProperties, ReactNode } from "react";
import type { Mood } from "@/components/characters/character";
import { Part } from "@/components/characters/part";
import { EDGE, HEIGHT as ROW_HEIGHT, SIZE, WIDTH as ROW_WIDTH } from "@/components/characters/parts";
import styles from "./row-character.module.css";
import { Box, Face, slab } from "./shapes";
import { INK, shade, WHITE } from "./colors";
import { COS, createSpace, SIN } from "./space";

export { ROW_HEIGHT, ROW_WIDTH };
/** Tinggi kaki. Baris tanpa kaki langsung menempel di pulaunya. */
export const LEG_HEIGHT = 0.36;

/** Kaki yang jauh digambar lebih dulu. Yang melangkah bersama selalu bersilangan, seperti hewan berjalan. */
const steps = [
  { part: 0.2, far: true, odd: true }, { part: 0.78, far: true, odd: false },
  { part: 0.2, far: false, odd: false }, { part: 0.78, far: false, odd: true },
];

type Props = {
  unit: number;
  length: number;
  color: string;
  name?: string;
  price?: string;
  legs?: boolean;
  mood?: Exclude<Mood, "pool">;
  /** Gaya tokohnya di kolam. "ready" berarti baru dipakai saat baris masuk kolam. */
  pool?: "ready" | "on";
  /** Berkacamata hitam di darat. */
  sunglasses?: boolean;
  /** Tulisan di atas badannya, kalau name dan price tidak cukup. */
  children?: ReactNode;
};

export function RowCharacter({ unit: u, length, color, name, price, legs = false, mood = "awake", pool, sunglasses = false, children }: Props) {
  const space = createSpace(u);
  const base = legs ? LEG_HEIGHT : 0;
  const top = base + ROW_HEIGHT;
  const place = (y: number) => `translate(${space.at([0, y, top]).join(" ")}) scale(${u / SIZE})`;
  const colors = { "--row": color, "--row-front": shade(color, 0.84), "--row-side": shade(color, 0.7) } as CSSProperties;
  const worded = Boolean(name || price || children);

  return (
    <g style={colors}>
      {legs && steps.map(({ part, far, odd }) => {
        const [x, y] = space.at(far ? [ROW_WIDTH - 0.13, length * part + 0.34] : [ROW_WIDTH, length * part]);
        const inward = (part < 0.5 ? 1 : -1) * length * u;
        return (
          <g key={`${part} ${far}`} className={`${styles.leg} ${odd ? styles.legOdd : ""}`}>
            <g style={{ transform: `translate(calc(var(--stance) * ${-inward * COS}px), calc(var(--stance) * ${inward * SIN}px))` }}>
              <g transform={`translate(${x} ${y}) scale(${u / SIZE})`}><Part name={far ? "far-leg" : "leg"} /></g>
            </g>
          </g>
        );
      })}
      <g className={styles.body}>
        <g transform={place(0)}><Part name="back" /></g>
        <Box
          space={space} at={[0, 0, base]} size={[ROW_WIDTH, length, ROW_HEIGHT]} radius={u * 0.14}
          colors={["var(--row)", "var(--body-front, var(--row-front))", "var(--body-side, var(--row-side))"]}
        />
        <g transform={`${space.onFront([ROW_WIDTH, length, top])} scale(${u})`}>
          <Part name="front" x={-EDGE} y={-EDGE} width={length + 2 * EDGE} height={ROW_HEIGHT} />
        </g>
        <Shine unit={u} length={length} z={top} />
        {!worded && <g transform={place(0)}><Part name="top" /></g>}
        {name && <TopText unit={u} y={length - 1.57} z={top} size={0.345} beside>{name}</TopText>}
        {price && (
          <TopText unit={u} y={0.14} z={top} align="end" size={name ? 0.345 : 0.5} weight={name ? 500 : 700}>
            {price}
          </TopText>
        )}
        {children}
        <g transform={place(length)}>
          {pool !== "on" && <Head mood={mood} className={pool && styles.dry} />}
          {pool && <Head mood="pool" className={pool === "ready" ? styles.wet : undefined} />}
          {pool && <g className={`${styles.gear} ${pool === "on" ? styles.gearOn : ""}`}><Part name="gear" /></g>}
          {sunglasses && <Part name="sunglasses" />}
        </g>
      </g>
    </g>
  );
}

const Head = ({ mood, className }: { mood: Mood; className?: string }) => (
  <g className={className}>
    <Part name={`head-${mood}`} />
    <g className={styles.eyes}><Part name={`eyes-${mood}`} /></g>
  </g>
);

/** Garis cahaya di tepi atas balok. */
export const Shine = ({ unit, length, z }: { unit: number; length: number; z: number }) => (
  <Face space={createSpace(unit)} radius={0} fill={WHITE} opacity={0.45} points={slab(0.1, 0.1, z, 0.1, length - 0.2)} />
);

type TopTextProps = {
  unit: number; y: number; z: number; size: number; baseline?: number;
  align?: "start" | "middle" | "end"; weight?: number;
  /** Tepat di sebelah kepala: bergeser kalau kepala tokohnya lebih lebar. */
  beside?: boolean; children: ReactNode;
};

/** Tulisan di sisi atas balok, sejajar panjangnya. */
export const TopText = ({ unit, y, z, size, baseline = 0.62, align = "start", weight = 700, beside = false, children }: TopTextProps) => (
  <g transform={createSpace(unit).onTop([0, y, z])}>
    <text
      y={baseline * unit}
      textAnchor={align}
      fontWeight={weight}
      fontSize={size * unit}
      fill={INK}
      style={beside ? { transform: `translateX(calc(var(--head-room, 0) * ${unit}px))` } : undefined}
    >
      {children}
    </text>
  </g>
);

export { styles as rowStyles };
