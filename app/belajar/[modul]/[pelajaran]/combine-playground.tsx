"use client";

/** "Gabungkan syaratnya": tiap baris menunjukkan dua jawabannya, lalu naik ke yang ikut atau turun ke kolam. */
import { useState } from "react";
import type { CombinePlay } from "../../../../content/schema";
import { combinations, meaningOf, meets, passes, shortOf, whereOf, type Combination } from "../../../_ui/combined-conditions";
import { SqlText } from "../../../_ui/sql-text";
import styles from "./combine-playground.module.css";
import { Playground } from "./playground";
import { Answer, SortingStage, type Contestant } from "./sorting-stage";

/** `cells`: isi kolom yang diuji, satu untuk tiap syarat. */
export type Tested = Contestant & { cells: [string, string] };

const joiners = [{ joiner: "AND", name: "harus cocok semua" }, { joiner: "OR", name: "cukup salah satu" }] as const;

export function CombinePlayground({ play: { heading, intro, conditions }, players }: { play: CombinePlay; players: Tested[] }) {
  const [choice, setChoice] = useState<Combination>({ joiner: "AND", not: false });
  const answers = players.map(({ cells }) => [meets(cells[0], conditions[0]), meets(cells[1], conditions[1])] as [boolean, boolean]);
  const joiningFor = (combination: Combination) => answers.map((answer) => passes(answer, combination));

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
      <SortingStage players={players} joining={joiningFor(choice)} options={combinations.map(joiningFor)}>
        {(index) => conditions.map((condition, part) => <Answer key={part} yes={answers[index]![part]!}>{shortOf(condition)}</Answer>)}
      </SortingStage>
    </Playground>
  );
}
