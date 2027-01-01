"use client";

/** "Pilih kolomnya, lalu arahnya": empat baris yang sama bertukar tempat. */
import { useState, type CSSProperties } from "react";
import type { OrderPlay } from "@/content/schema";
import { RowHead } from "@/components/characters/row-head";
import { rowColor } from "@/features/animation/living-table";
import table from "@/features/animation/living-table.module.css";
import { rankRows } from "./order-choice";
import { ariaSort, SortedName } from "@/features/animation/sorted-name";
import { SqlText } from "@/components/sql-text";
import { formatCell, type Cells } from "@/features/animation/table-rows";
import shared from "./limit-playground.module.css";
import styles from "./order-playground.module.css";
import places from "./place-playground.module.css";
import { Playground } from "./playground";

const ways = [
  { descending: false, title: "Tanpa DESC", tells: "Terkecil di atas", bars: [30, 58, 92] },
  { descending: true, title: "DESC", tells: "Terbesar di atas", bars: [92, 58, 30] },
];
const day = new Intl.DateTimeFormat("id", { day: "numeric", month: "short", timeZone: "UTC" });

export function OrderPlayground({ play, source }: { play: OrderPlay; source: Cells }) {
  const { heading, intro, by, columns, start } = play;
  const [{ column, descending }, setChoice] = useState(start);
  const rows = rankRows(source, play, column, descending);
  const chosen = columns.findIndex(({ title }) => title === column);
  const written = (cell: string, index: number) => (columns[index]!.from === "by" ? day.format(new Date(cell)) : formatCell(cell, true));
  return (
    <Playground
      heading={heading}
      intro={intro}
      choices={(
        <>
          <div role="group" aria-label="Urutkan menurut" className={`${places.limits} ${styles.columns}`}>
            <p aria-hidden="true">Urutkan menurut</p>
            {columns.map(({ title }) => <button key={title} type="button" aria-pressed={title === column} onClick={() => setChoice({ column: title, descending })}>{title}</button>)}
          </div>
          {ways.map((way) => (
            <button key={way.title} type="button" aria-pressed={way.descending === descending} className={`${places.place} ${styles.way}`} onClick={() => setChoice({ column, descending: way.descending })}>
              <b>{way.title}</b>
              <span>{way.tells}</span>
              <svg viewBox="0 0 120 52" aria-hidden="true">
                {way.bars.map((width, index) => <rect key={index} x="8" y={3 + index * 17} width={width} height="11.5" rx="5.5" />)}
              </svg>
            </button>
          ))}
        </>
      )}
      query={(
        <span className={shared.clause}>
          <span><SqlText sql={`GROUP BY ${by}`} /></span> <span><SqlText sql="ORDER BY" /> <mark>{column}</mark>{descending && <> <SqlText sql="DESC" /></>}</span>
        </span>
      )}
      meaning={columns[chosen]!.says[descending ? "descending" : "ascending"]}
    >
      <div className={styles.stage} role="table" aria-label="Hasil yang diurutkan">
        <div role="row" className={`${styles.cells} ${styles.header}`}>
          {columns.map(({ title }, index) => {
            const mark = index === chosen ? { descending } : undefined;
            return <span key={title} role="columnheader" aria-sort={ariaSort(mark)}><SortedName name={title} mark={mark} /></span>;
          })}
        </div>
        <div role="rowgroup" className={styles.floor} style={{ "--count": rows.length } as CSSProperties}>
          {rows.map((_, place) => <div key={place} aria-hidden="true" className={styles.place} style={{ "--place": place } as CSSProperties}><b>{place + 1}</b></div>)}
          {rows.map(({ key, color, cells, place }) => (
            <div key={key} role="row" aria-rowindex={place + 2} data-day={key} className={styles.row} style={{ ...rowColor(color), "--place": place } as CSSProperties}>
              <div className={table.block}>
                <RowHead tail mood="awake" />
                <div className={styles.cells}>
                  {cells.map((cell, index) => <span key={index} role="cell" data-sorted={index === chosen || undefined}>{written(cell, index)}</span>)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Playground>
  );
}
