"use client";

/** "Gabungkan syaratnya": tiap baris menunjukkan dua jawabannya, lalu naik ke yang ikut atau turun ke kolam. */
import { useState, type CSSProperties } from "react";
import type { CombinePlay } from "../../../../content/schema";
import { combinations, linesOf, meaningOf, meets, passes, placesOf, shortOf, whereOf, type Combination } from "../../../_ui/combined-conditions";
import { Eyes, rowColor } from "../../../_ui/living-table";
import { SqlText } from "../../../_ui/sql-text";
import styles from "./combine-playground.module.css";
import { Playground, Water } from "./playground";

/** `cells`: isi kolom yang diuji, satu untuk tiap syarat. `color`: nomor barisnya di tabel. */
export type Contestant = { name: string; cells: [string, string]; color: number };

const joiners = [{ joiner: "AND", name: "harus cocok semua" }, { joiner: "OR", name: "cukup salah satu" }] as const;
/** Banyaknya baris per barisan, di laptop dan di ponsel. */
const WIDE = 3, NARROW = 2;

export function CombinePlayground({ play: { heading, intro, conditions }, players }: { play: CombinePlay; players: Contestant[] }) {
  const [choice, setChoice] = useState<Combination>({ joiner: "AND", not: false });
  const answers = players.map(({ cells }) => [meets(cells[0], conditions[0]), meets(cells[1], conditions[1])] as [boolean, boolean]);
  const joiningFor = (combination: Combination) => answers.map((answer) => passes(answer, combination));
  const joining = joiningFor(choice);
  const count = joining.filter(Boolean).length;

  /** Letaknya untuk satu lebar layar. Panggungnya setinggi pilihan yang paling banyak makan tempat. */
  const layout = (perLine: number) => {
    const heights = combinations.map((combination) => {
      const joined = joiningFor(combination).filter(Boolean).length;
      return linesOf(joined, perLine) + linesOf(players.length - joined, perLine);
    });
    return { places: placesOf(joining, perLine), above: linesOf(count, perLine), lines: Math.max(...heights) };
  };
  const wide = layout(WIDE);
  const narrow = layout(NARROW);

  return (
    <Playground
      heading={heading}
      intro={intro}
      choices={(
        <>
          {joiners.map(({ joiner, name }) => (
            <button key={joiner} type="button" aria-pressed={joiner === choice.joiner} className={styles.joiner} onClick={() => setChoice({ ...choice, joiner })}>
              <b>{joiner}</b> <span>{name}</span>
            </button>
          ))}
          <button type="button" aria-pressed={choice.not} className={`${styles.joiner} ${styles.not}`} onClick={() => setChoice({ ...choice, not: !choice.not })}>
            <b>NOT</b> <span>membalik jawabannya</span>
          </button>
        </>
      )}
      query={<span className={styles.where}><SqlText sql={whereOf(conditions, choice)} /></span>}
      meaning={meaningOf(choice)}
    >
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
                  <span className={styles.name}>{name}</span>
                  <span className={styles.answers}>
                    {conditions.map((condition, part) => <Answer key={part} text={shortOf(condition)} yes={answers[index]![part]!} />)}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </Playground>
  );
}

/** Jawaban satu baris untuk satu syarat. */
const Answer = ({ text, yes }: { text: string; yes: boolean }) => (
  <span data-yes={yes}>
    <svg width="12" height="12" viewBox="0 0 12 12" role="img" aria-label={yes ? "cocok:" : "tidak cocok:"}>
      <path d={yes ? "m1.5 6.5 3 3 6-7" : "m2 2 8 8M10 2l-8 8"} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    {text}
  </span>
);
