"use client";

/** "Ganti fungsinya": pesanan yang sama di satu nampan, dan baris yang tidak dipakai fungsinya tertidur. */
import { useState } from "react";
import type { FunctionPlay } from "../../../../content/schema";
import { describeCall, summarize, writeCall } from "../../../_ui/function-choice";
import { LivingStage } from "../../../_ui/living-stage";
import { SqlText } from "../../../_ui/sql-text";
import type { Cells } from "../../../_ui/table-rows";
import own from "./function-playground.module.css";
import { Playground } from "./playground";

export function FunctionPlayground({ play: { heading, intro, table, choices, start }, source }: { play: FunctionPlay; source: Cells }) {
  const [chosen, setChosen] = useState(start);
  const choice = choices[chosen]!;
  return (
    <Playground
      heading={heading}
      intro={intro}
      choices={choices.map((item, index) => (
        <button key={index} type="button" aria-pressed={index === chosen} className={own.call} onClick={() => setChosen(index)}>{writeCall(item)}</button>
      ))}
      query={<SqlText sql={`SELECT ${writeCall(choice)}`} />}
      meaning={describeCall(source, choice, table)}
    >
      <div className={own.stage}>
        <LivingStage label="Pesanan di atas satu nampan" step={0} view={summarize(source, choice)} counting={false} ghosts={[]} celebrates={false} />
      </div>
    </Playground>
  );
}
