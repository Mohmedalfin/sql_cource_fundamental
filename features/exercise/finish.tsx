/** Garis akhir di bawah tabel: benderanya menunggu, lalu baris yang benar berkumpul di sana. */
import type { CSSProperties } from "react";
import { RowCharacter, rowStyles } from "@/components/iso/row-character";
import { INK } from "@/components/iso/colors";
import { tintColor } from "@/features/animation/living-table";
import type { Tint } from "@/features/animation/table-rows";
import { Confetti, Flag } from "@/components/celebration";
import styles from "./exercise.module.css";

/** Lebih dari ini tokohnya terlalu kecil. */
const MOST_ARRIVED = 6;

/** `arrived`: warna baris yang sampai. Kosong berarti benderanya masih menunggu. */
export function Finish({ arrived }: { arrived: Tint[] }) {
  const shown = arrived.slice(0, MOST_ARRIVED);
  const middle = Math.ceil(shown.length / 2);
  return (
    <div className={styles.finish} aria-hidden="true">
      <div className={styles.ground}>
        {shown.slice(0, middle).map((color, index) => <Guest key={index} color={color} delay={index} />)}
        <svg className={styles.flag} viewBox="-18 0 156 200">
          <ellipse cx="10" cy="194" rx="26" ry="5" fill={INK} opacity=".2" />
          <Flag />
        </svg>
        {shown.slice(middle).map((color, index) => <Guest key={index} color={color} delay={middle + index} />)}
      </div>
      {shown.length > 0 && <Confetti />}
    </div>
  );
}

const Guest = ({ color, delay }: { color: Tint; delay: number }) => (
  <svg className={`${styles.guest} ${rowStyles.trotting}`} viewBox="-87 -52 119 120" preserveAspectRatio="xMidYMax meet" style={{ "--delay": `${delay * -0.13}s` } as CSSProperties}>
    <RowCharacter unit={31} length={3} color={tintColor(color)} legs />
  </svg>
);
