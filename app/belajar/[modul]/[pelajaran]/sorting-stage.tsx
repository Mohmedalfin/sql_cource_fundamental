/** Panggung "coba sendiri": baris yang ikut berkumpul di atas air, yang terbuang turun ke kolam. */
import type { CSSProperties, ReactNode } from "react";
import { linesOf, placesOf } from "../../../_ui/combined-conditions";
import { Eyes, rowColor } from "../../../_ui/living-table";
import { Water } from "./playground";
import styles from "./sorting-stage.module.css";

/** `color`: nomor barisnya di tabel. */
export type Contestant = { name: string; color: number };

type Props = {
  players: Contestant[];
  /** Siapa yang ikut sekarang. */
  joining: boolean[];
  /** Siapa yang ikut di tiap pilihan yang mungkin. Panggungnya setinggi pilihan yang paling banyak makan tempat. */
  options: boolean[][];
  /** Nama yang ditampilkan, kalau sebagian hurufnya perlu ditandai. */
  nameOf?: (index: number) => ReactNode;
  /** Jawaban di bawah nama. */
  children: (index: number) => ReactNode;
};

/** Banyaknya baris per barisan, di laptop dan di ponsel. */
const WIDE = 3, NARROW = 2;
const countOf = (joining: boolean[]) => joining.filter(Boolean).length;

export function SortingStage({ players, joining, options, nameOf, children }: Props) {
  const count = countOf(joining);
  const layout = (perLine: number) => ({
    places: placesOf(joining, perLine),
    above: linesOf(count, perLine),
    lines: Math.max(...options.map((option) => linesOf(countOf(option), perLine) + linesOf(players.length - countOf(option), perLine))),
  });
  const wide = layout(WIDE);
  const narrow = layout(NARROW);
  return (
    <div
      className={styles.stage}
      style={{ "--wide-above": wide.above, "--wide-lines": wide.lines, "--narrow-above": narrow.above, "--narrow-lines": narrow.lines } as CSSProperties}
    >
      <div className={styles.pool}><Water className={styles.water} /></div>
      <p className={styles.zone}>Ikut, {count} baris</p>
      <p className={`${styles.zone} ${styles.out}`}>Terbuang, {players.length - count} baris</p>
      <ul>
        {players.map(({ name, color }, index) => {
          const stays = joining[index]!;
          const [at, small] = [wide.places[index]!, narrow.places[index]!];
          return (
            <li
              key={name}
              data-joins={stays}
              style={{ ...rowColor(color), "--wide-column": at.column, "--wide-line": at.line, "--narrow-column": small.column, "--narrow-line": small.line } as CSSProperties}
            >
              <div className={styles.row}>
                <Eyes mood={stays ? "awake" : "cool"} />
                <span className={styles.name}>{nameOf?.(index) ?? name}</span>
                <span className={styles.answers}>{children(index)}</span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Jawaban satu baris untuk satu syarat. */
export const Answer = ({ yes, children }: { yes: boolean; children: ReactNode }) => (
  <span data-yes={yes}>
    <svg width="12" height="12" viewBox="0 0 12 12" role="img" aria-label={yes ? "cocok:" : "tidak cocok:"}>
      <path d={yes ? "m1.5 6.5 3 3 6-7" : "m2 2 8 8M10 2l-8 8"} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    {children}
  </span>
);
