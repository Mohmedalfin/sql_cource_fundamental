/** Potongan gambar yang dipakai lebih dari satu tokoh. */
import type { ReactNode } from "react";
import { INK, WHITE } from "@/components/iso/colors";
import { createSpace } from "@/components/iso/space";
import { moods, type Face, type Mood } from "./character";

/** Ukuran gambarnya. Pemakainya memperbesar atau memperkecil dari sini. */
export const SIZE = 31;
export const MOST_LENGTH = 6;
export const WIDTH = 0.95;
export const HEIGHT = 0.72;
/** Tebal tepi balok yang membulat, di luar ukurannya. */
export const EDGE = 0.07;

/** Atas kaki, di balik badannya. */
export const LEG_TOP = SIZE * -0.7;

export const space = createSpace(SIZE);
/** Letak mata yang dekat dan yang jauh, dari sudut depan. */
export const eyesAt = [-0.42, -1.06].map((y) => space.at([WIDTH - 0.2, y])) as [[number, number], [number, number]];
export const RADIUS = SIZE * 0.27;
/** Titik di antara kedua mata, untuk jambul dan antena. */
export const between = [(eyesAt[0][0] + eyesAt[1][0]) / 2, (eyesAt[0][1] + eyesAt[1][1]) / 2] as const;

export const Line = ({ d, width = 2.6, color = INK }: { d: string; width?: number; color?: string }) => (
  <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
);

/** Isi sisi depan balok, dalam satuan balok, dari sudut kiri atasnya. */
export const Front = ({ children }: { children: ReactNode }) => <g transform={`${space.onFront([WIDTH, 0, 0])} scale(${SIZE})`}>{children}</g>;

export const Smile = ({ sad = false }: { sad?: boolean }) => <Line d={sad ? "M.66 .5q.2 -.26 .4 0" : "M.66 .34q.2 .26 .4 0"} width={0.075} />;
export const Cheeks = () => <>{[0.24, 1.48].map((x) => <ellipse key={x} cx={x} cy={0.36} rx={0.15} ry={0.09} fill={WHITE} opacity={0.55} />)}</>;

export const Eye = ({ at: [x, y], radius: r, look = 1 }: { at: readonly [number, number]; radius: number; look?: 1 | -1 }) => (
  <g transform={`translate(${x} ${y}) scale(${r})`}>
    <circle cy={-0.7} r={1} fill={WHITE} />
    <circle cx={look * 0.24} cy={-0.53} r={0.52} fill={INK} />
    <circle cx={look * 0.24 + 0.17} cy={-0.78} r={0.17} fill={WHITE} />
  </g>
);

/** Digambar sekali saja, supaya sprites.tsx tahu tokoh mana yang memakai gambar yang sama. */
const once = (draw: Face): Face => {
  const drawings = Object.fromEntries(moods.map((mood) => [mood, draw(mood)])) as Record<Mood, ReactNode>;
  return (mood) => drawings[mood];
};

export const roundEyes = once((mood) => eyesAt.map(([x, y]) => (mood === "asleep"
  ? <Line key={x} d={`M${x - RADIUS * 0.8} ${y - RADIUS * 0.7}q${RADIUS * 0.8} ${RADIUS * 0.8} ${RADIUS * 1.6} 0`} width={RADIUS * 0.36} />
  : <Eye key={x} at={[x, y]} radius={RADIUS} />
)));

export const sunglasses = (
  <>
    {eyesAt.map(([x, y]) => (
      <g key={x} transform={`translate(${x} ${y}) scale(${RADIUS})`}>
        <rect x={-1.02} y={-0.65} width={2.04} height={1.45} rx={0.55} transform="translate(0 -.7) skewY(-12)" fill={INK} />
        <path d="M-.5 -.7l.5 -.45" stroke={WHITE} strokeWidth={0.22} strokeLinecap="round" opacity={0.8} />
      </g>
    ))}
    <path d={`M${eyesAt.map(([x, y]) => `${x} ${y - RADIUS * 0.95}`).join("L")}`} stroke={INK} strokeWidth={RADIUS * 0.35} />
  </>
);

const flatAt = [11, 33];
export const FlatWhites = ({ radius = 10 }: { radius?: number }) => <>{flatAt.map((x) => <circle key={x} cx={x} cy={12} r={radius} fill={WHITE} />)}</>;

/** Mata bulat di baris tabel. Di kolam tetap terjaga. */
export const drawFlatEyes = (mood: Mood, radius = 10) => (
  <>
    <FlatWhites radius={radius} />
    {mood === "asleep" ? flatAt.map((x) => <Line key={x} d={`M${x - 5} 12q5 5 10 0`} />) : mood === "sad" ? (
      <>
        {[12, 32].map((x) => <circle key={x} cx={x} cy={16} r={radius / 2} fill={INK} />)}
        <Line d="M2 8 15 2M42 8 29 2" width={3.5} />
      </>
    ) : (
      <>
        {[13, 35].map((x) => <circle key={x} cx={x} cy={13} r={radius / 2} fill={INK} />)}
        {[15, 37].map((x) => <circle key={x} cx={x} cy={11} r={1.7} fill={WHITE} />)}
      </>
    )}
  </>
);

export const flatEyes = once(drawFlatEyes);

export const flatSunglasses = (
  <>
    <path d="M16 9h12v4H16z" fill={INK} />
    {[1, 24].map((x) => <rect key={x} x={x} y={5} width={19} height={15} rx={6} fill={INK} />)}
    {[7, 30].map((x) => <Line key={x} d={`M${x} 14l5-5`} width={2.4} color={WHITE} />)}
  </>
);
