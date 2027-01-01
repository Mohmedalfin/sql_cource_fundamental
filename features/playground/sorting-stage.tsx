/** Panggung "coba sendiri": baris yang ikut berkumpul di atas air, yang terbuang turun ke kolam. */
import type { CSSProperties, ReactNode } from "react";
import { linesOf, placesOf } from "./combined-conditions";
import { RowHead } from "@/components/characters/row-head";
import { rowColor } from "@/features/animation/living-table";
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
                <RowHead mood={stays ? "awake" : "pool"} />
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

const marks = {
  yes: { name: "cocok", path: "m1.5 6.5 3 3 6-7" },
  no: { name: "tidak cocok", path: "m2 2 8 8M10 2l-8 8" },
  unknown: { name: "tidak diketahui", path: "M3 3.6a3 2.7 0 1 1 4.6 2.1C6.400 6.500 6 6.900 6 7.800M6 11h.01" },
};

/** Jawaban satu baris untuk satu syarat. `null` berarti tidak diketahui. Tanpa isi, jawabannya sendiri yang ditulis. */
export function Answer({ yes, children }: { yes: boolean | null; children?: ReactNode }) {
  const kind = yes === null ? "unknown" : yes ? "yes" : "no";
  const { name, path } = marks[kind];
  return (
    <span data-answer={kind}>
      <svg width="12" height="12" viewBox="0 0 12 12" {...(children ? { role: "img", "aria-label": `${name}:` } : { "aria-hidden": true })}>
        <path d={path} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {children ?? name}
    </span>
  );
}
