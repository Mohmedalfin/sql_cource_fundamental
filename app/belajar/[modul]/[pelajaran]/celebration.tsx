/** Bendera di samping hasil yang diminta, dan kertas warna-warni saat jawabannya benar. */
import { INK, rowColors } from "../../../_iso/space";
import styles from "./lesson.module.css";

export const Flag = () => (
  <svg className={styles.flag} viewBox="0 0 150 270" aria-hidden="true">
    <rect x="6" y="4" width="8" height="262" rx="4" fill={INK} />
    <path d="M14 10q32-14 60 0t60 0v62q-32 14-60 0t-60 0z" fill="#2450D8" />
    <path d="m58 42 12 13 24-27" fill="none" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    <ellipse cx="10" cy="265" rx="26" ry="5" fill={INK} opacity=".2" />
  </svg>
);

const colors = [...Object.values(rowColors), "#2450D8", "#FFFFFF"];
/** Letaknya tetap, supaya server dan browser menggambar hal yang sama. */
const pieces = Array.from({ length: 26 }, (_, index) => ({
  x: (index * 83) % 200,
  y: (index * 47) % 300,
  turn: (index * 37) % 90,
  width: [8, 11, 14][index % 3]!,
  height: index % 2 ? 8 : 16,
  color: colors[index % colors.length]!,
  delay: -(index % 10) * 0.3,
}));

export const Confetti = () => (
  <svg className={styles.confetti} viewBox="0 0 214 316" aria-hidden="true">
    {pieces.map(({ x, y, turn, width, height, color, delay }, index) => (
      <g key={index} transform={`rotate(${turn} ${x} ${y})`}>
        <rect x={x} y={y} width={width} height={height} rx={3} fill={color} style={{ animationDelay: `${delay}s` }} />
      </g>
    ))}
  </svg>
);
