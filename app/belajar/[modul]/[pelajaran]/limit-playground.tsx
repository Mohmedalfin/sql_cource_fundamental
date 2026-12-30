"use client";

/** "Geser batasnya": pesanan yang tidak lolos WHERE masuk kolam, lalu sisanya berkumpul di nampan tanggalnya. */
import { useState, type CSSProperties } from "react";
import type { LimitPlay } from "../../../../content/schema";
import { describeLimit, limitRows } from "../../../_ui/limit-choice";
import { SqlText } from "../../../_ui/sql-text";
import { formatCell, type Cells } from "../../../_ui/table-rows";
import { TrayStage } from "../../../_ui/tray-stage";
import styles from "./limit-playground.module.css";
import { Playground } from "./playground";

const amount = (value: number) => formatCell(String(value), true);

export function LimitPlayground({ play: { heading, intro, by, column, min, max, step, start }, source }: { play: LimitPlay; source: Cells }) {
  const [limit, setLimit] = useState(start);
  const view = limitRows(source, { by, sum: column, count: "COUNT(*)" }, limit, "WHERE");
  const move = (value: number) => {
    if (value >= min && value <= max) setLimit(value);
  };
  const stops = Array.from({ length: (max - min) / step + 1 }, (_, index) => min + index * step);
  return (
    <Playground
      heading={heading}
      intro={intro}
      choices={(
        <div role="group" aria-label={`Batas ${column}`} className={styles.dial}>
          <p>Batas {column}</p>
          <div className={styles.amount}>
            <button type="button" aria-label="Kurangi batasnya" aria-disabled={limit === min} onClick={() => move(limit - step)}>−</button>
            <b>{amount(limit)}</b>
            <button type="button" aria-label="Tambah batasnya" aria-disabled={limit === max} onClick={() => move(limit + step)}>+</button>
          </div>
          <div className={styles.line} style={{ "--share": (limit - min) / (max - min) } as CSSProperties}>
            <input type="range" aria-label="Batas, geser" aria-valuetext={amount(limit)} min={min} max={max} step={step} value={limit} onChange={(event) => move(Number(event.target.value))} />
            {stops.map((value) => <i key={value} aria-hidden="true" />)}
            <span aria-hidden="true" />
          </div>
          <div className={styles.ends} aria-hidden="true"><span>{amount(min)}</span><span>{amount(max)}</span></div>
        </div>
      )}
      query={<span className={styles.clause}><span><SqlText sql={`WHERE ${column} >=`} /> <mark>{limit}</mark></span> <span><SqlText sql={`GROUP BY ${by}`} /></span></span>}
      meaning={describeLimit(view)}
    >
      <div className={styles.stage}>
        <TrayStage label="Pesanan di atas nampan, dan yang terbuang di kolam" step={0} view={view} vacant={view.trays.map((tray) => (tray.state === "dropped" ? "semua barisnya di kolam" : null))} />
      </div>
    </Playground>
  );
}
