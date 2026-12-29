/** Garis akhir di bawah tabel: benderanya menunggu, lalu baris yang benar berkumpul di sana. */
import type { CSSProperties } from "react";
import { RowCharacter, rowStyles } from "../../../../_iso/row-character";
import { INK, rowColors } from "../../../../_iso/space";
import { paletteColor } from "../../../../_ui/living-table";
import styles from "./exercise.module.css";

/** Lebih dari ini tokohnya terlalu kecil. */
const MOST_ARRIVED = 6;

/** `arrived`: nomor warna baris yang sampai. Kosong berarti benderanya masih menunggu. */
export function Finish({ arrived }: { arrived: number[] }) {
  const shown = arrived.slice(0, MOST_ARRIVED);
  const middle = Math.ceil(shown.length / 2);
  return (
    <div className={styles.finish} aria-hidden="true">
      <div className={styles.ground}>
        {shown.slice(0, middle).map((color, index) => <Guest key={index} color={color} delay={index} />)}
        <Flag />
        {shown.slice(middle).map((color, index) => <Guest key={index} color={color} delay={middle + index} />)}
      </div>
      {shown.length > 0 && <Confetti />}
    </div>
  );
}

const Guest = ({ color, delay }: { color: number; delay: number }) => (
  <svg className={`${styles.guest} ${rowStyles.trotting}`} viewBox="-87 -52 119 120" preserveAspectRatio="xMidYMax meet" style={{ "--delay": `${delay * -0.13}s` } as CSSProperties}>
    <RowCharacter unit={31} length={3} color={paletteColor(color)} legs />
  </svg>
);

const Flag = () => (
  <svg className={styles.flag} viewBox="-18 0 156 200">
    <ellipse cx="10" cy="194" rx="26" ry="5" fill={INK} opacity=".2" />
    <rect x="6" y="4" width="8" height="191" rx="4" fill={INK} />
    <path d="M14 10q32-14 60 0t60 0v62q-32 14-60 0t-60 0z" fill="#2450D8" />
    <path d="m58 42 12 13 24-27" fill="none" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const colors = [...Object.values(rowColors), "#2450D8", "#FFFFFF"];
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

const Confetti = () => (
  <div className={styles.confetti}>
    {pieces.map((style, index) => <i key={index} style={style as CSSProperties} />)}
  </div>
);
