"use client";

/** "Nyalakan kolomnya": kolom tabelnya datang dan pergi, barisnya tetap. */
import { useState } from "react";
import type { ColumnPlay } from "@/content/schema";
import { describeChoice, pickColumns, selectOf, toggleColumn } from "./column-choice";
import { LivingTable, SHOWN } from "@/features/animation/living-table";
import { SqlText } from "@/components/sql-text";
import { tableRows, type Cells } from "@/features/animation/table-rows";
import styles from "./column-playground.module.css";
import { Playground } from "./playground";

export function ColumnPlayground({ play: { heading, intro, table, start }, source }: { play: ColumnPlay; source: Cells }) {
  const [chosen, setChosen] = useState(start);
  const { columns, rows } = pickColumns(source, chosen);
  return (
    <Playground
      heading={heading}
      intro={intro}
      choices={source.columns.map((name) => {
        const place = chosen.indexOf(name) + 1;
        return (
          <button key={name} type="button" aria-pressed={place > 0} className={styles.column} onClick={() => setChosen(toggleColumn(chosen, name))}>
            <i aria-hidden="true">{place || "+"}</i> <span>{name}</span>
          </button>
        );
      })}
      query={<SqlText sql={selectOf(chosen, table)} />}
      meaning={describeChoice(chosen, source)}
    >
      <div className={styles.table} aria-hidden={chosen.length === 0 || undefined}>
        <LivingTable label="Tabel dengan kolom pilihanmu" columns={columns.map((name) => ({ name }))} rows={tableRows(rows)} most={SHOWN} />
      </div>
    </Playground>
  );
}
