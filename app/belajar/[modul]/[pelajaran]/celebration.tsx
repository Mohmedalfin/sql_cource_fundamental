/** Bendera dan kertas warna-warni untuk jawaban benar dan layar Selesai. */
import type { CSSProperties } from "react";
import { BLUE, INK, rowColors, WHITE } from "../../../_iso/colors";
import styles from "./celebration.module.css";

/** Tiangnya berdiri di x = 10, dari y = 4 sampai 195. */
export const Flag = () => (
  <>
    <rect x="6" y="4" width="8" height="191" rx="4" fill="var(--brand-line)" />
    <path d="M14 10q32-14 60 0t60 0v62q-32 14-60 0t-60 0z" fill={BLUE} />
    <path d="m58 42 12 13 24-27" fill="none" stroke={WHITE} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
  </>
);

const colors = [...Object.values(rowColors), BLUE, WHITE];
/** Letaknya tetap, supaya server dan browser menggambar hal yang sama. */
const pieces = Array.from({ length: 34 }, (_, index) => ({
  left: `${(index * 37) % 98}%`,
  top: `${(index * 53) % 78}%`,
  width: [6, 8, 10][index % 3]!,
  height: index % 2 ? 6 : 11,
  rotate: `${(index * 37) % 90}deg`,
  background: colors[index % colors.length]!,
  "--delay": `${(index % 9) * 0.09}s`,
}));

export const Confetti = () => (
  <div className={styles.confetti} aria-hidden="true">
    {pieces.map((style, index) => <i key={index} style={style as CSSProperties} />)}
  </div>
);
