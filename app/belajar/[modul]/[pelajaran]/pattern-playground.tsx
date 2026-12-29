"use client";

/** "Susun polanya": kata dan letaknya menjadi pola, dan bagian nama yang ditemukan ditandai. */
import { useState } from "react";
import type { PatternPlay } from "../../../../content/schema";
import { describePattern, findWord, patternOf, places, type Place } from "../../../_ui/pattern-choice";
import { SqlText } from "../../../_ui/sql-text";
import styles from "./pattern-playground.module.css";
import { Playground } from "./playground";
import { Answer, SortingStage, type Contestant } from "./sorting-stage";

/** `text`: isi kolom yang dicocokkan. */
export type Named = Contestant & { text: string };

export function PatternPlayground({ play: { heading, intro, column, words }, players }: { play: PatternPlay; players: Named[] }) {
  const [word, setWord] = useState(words[0]!);
  const [place, setPlace] = useState<Place>("start");
  const found = players.map(({ text }) => findWord(text, word, place));
  const joining = found.map(({ matches }) => matches);
  const options = words.flatMap((item) => places.map((option) => players.map(({ text }) => findWord(text, item, option.place).matches)));
  const { name: wanted } = places.find((item) => item.place === place)!;
  return (
    <Playground
      heading={heading}
      intro={intro}
      choices={(
        <>
          <div role="group" aria-label="Katanya" className={styles.group}>
            {words.map((item) => (
              <button key={item} type="button" aria-pressed={item === word} onClick={() => setWord(item)}>{item}</button>
            ))}
          </div>
          <div role="group" aria-label="Letaknya" className={styles.group}>
            {places.map((item) => (
              <button key={item.place} type="button" aria-pressed={item.place === place} onClick={() => setPlace(item.place)}>
                <b aria-hidden="true">{patternOf("…", item.place)}</b> <span>{item.name}</span>
              </button>
            ))}
          </div>
        </>
      )}
      query={<span className={styles.where}><SqlText sql={`WHERE ${column} LIKE '${patternOf(word, place)}'`} /></span>}
      meaning={describePattern(word, place, joining.filter(Boolean).length)}
    >
      <SortingStage
        players={players}
        joining={joining}
        options={options}
        nameOf={(index) => {
          const { text } = players[index]!;
          const { at, matches } = found[index]!;
          return at === null ? text : <>{text.slice(0, at)}<mark className={styles.found} data-matches={matches}>{word}</mark>{text.slice(at + word.length)}</>;
        }}
      >
        {(index) => {
          const { at, matches } = found[index]!;
          return <Answer yes={matches}>{at === null ? `tidak ada ${word}` : matches ? wanted : `bukan ${wanted}`}</Answer>;
        }}
      </SortingStage>
    </Playground>
  );
}
