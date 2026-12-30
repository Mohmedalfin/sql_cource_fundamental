"use client";

/** "Nyalakan kolomnya": pesanan yang sama pindah nampan menurut kolom pengelompoknya. */
import { useState } from "react";
import type { GroupPlay } from "../../../../content/schema";
import { describeGroups, gatherRows, groupClause, toggleGroup } from "../../../_ui/grouping-choice";
import { SqlText } from "../../../_ui/sql-text";
import type { Cells } from "../../../_ui/table-rows";
import { TrayStage } from "../../../_ui/tray-stage";
import styles from "./column-playground.module.css";
import own from "./group-playground.module.css";
import { Playground } from "./playground";

export function GroupPlayground({ play: { heading, intro, columns, sum, start }, source }: { play: GroupPlay; source: Cells }) {
  const [chosen, setChosen] = useState(start);
  const view = gatherRows(source, chosen, sum);
  return (
    <Playground
      heading={heading}
      intro={intro}
      choices={columns.map((name) => (
        <button key={name} type="button" aria-pressed={chosen.includes(name)} className={styles.column} onClick={() => setChosen(toggleGroup(columns, chosen, name))}>
          <i aria-hidden="true">{chosen.includes(name) ? chosen.indexOf(name) + 1 : "+"}</i> <span>{name}</span>
        </button>
      ))}
      query={<SqlText sql={groupClause(chosen)} />}
      meaning={describeGroups(chosen, view)}
    >
      <div className={own.stage}><TrayStage label="Pesanan di atas nampan" step={chosen.length} view={view} /></div>
    </Playground>
  );
}
