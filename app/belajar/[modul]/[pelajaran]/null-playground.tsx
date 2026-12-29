"use client";

/** "Tanya kolomnya": empat syarat untuk kolom yang sebagian isinya NULL, dengan tiga macam jawaban. */
import { useState } from "react";
import type { NullPlay } from "../../../../content/schema";
import { answerOf, describeQuestion, questions, testOf, type Question } from "../../../_ui/null-comparison";
import { SqlText } from "../../../_ui/sql-text";
import styles from "./null-playground.module.css";
import { Playground } from "./playground";
import { Answer, SortingStage, type Contestant } from "./sorting-stage";

/** `cell`: isi kolom yang ditanya. */
export type Asked = Contestant & { cell: string | null };

export function NullPlayground({ play: { heading, intro, column, value }, players }: { play: NullPlay; players: Asked[] }) {
  const [question, setQuestion] = useState<Question>("differs");
  const answers = players.map(({ cell }) => answerOf(cell, question, value));
  const joiningFor = (item: Question) => players.map(({ cell }) => answerOf(cell, item, value) === true);
  return (
    <Playground
      heading={heading}
      intro={intro}
      choices={questions.map((item) => (
        <button key={item} type="button" aria-pressed={item === question} className={styles.question} onClick={() => setQuestion(item)}>
          <b>{testOf(item, value)}</b>
        </button>
      ))}
      query={<span className={styles.where}><SqlText sql={`WHERE ${column} ${testOf(question, value)}`} /></span>}
      meaning={describeQuestion(question, column, value)}
    >
      <SortingStage
        players={players}
        joining={joiningFor(question)}
        options={questions.map(joiningFor)}
        nameOf={(index) => {
          const { name, cell } = players[index]!;
          return <>{name} <small className={styles.cell} data-empty={cell === null || undefined}>{cell ?? "NULL"}</small></>;
        }}
      >
        {(index) => <Answer yes={answers[index]!} />}
      </SortingStage>
    </Playground>
  );
}
