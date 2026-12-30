"use client";

/** "Satu syarat, dua tempat": batas yang sama menguji barisnya di WHERE, atau nampannya di HAVING. */
import { useState } from "react";
import type { PlacesPlay } from "../../../../content/schema";
import { describePlace, keptDays, limitRows, type LimitPlace } from "../../../_ui/limit-choice";
import { SqlText } from "../../../_ui/sql-text";
import { formatCell, type Cells } from "../../../_ui/table-rows";
import { TrayStage } from "../../../_ui/tray-stage";
import styles from "./place-playground.module.css";
import shared from "./limit-playground.module.css";
import { Playground } from "./playground";

const amount = (value: number) => formatCell(String(value), true);
const works: Record<LimitPlace, string> = { WHERE: "Menguji baris, sebelum naik nampan", HAVING: "Menguji nampan, setelah dihitung" };

export function PlacePlayground({ play: { heading, intro, by, column, limits, start }, source }: { play: PlacesPlay; source: Cells }) {
  const [{ limit, place }, setChoice] = useState<{ limit: number; place: LimitPlace }>(start);
  const viewOf = (where: LimitPlace) => limitRows(source, { by, sum: column, count: "SUM" }, limit, where);
  const view = viewOf(place);
  const subject: Record<LimitPlace, string> = { WHERE: `WHERE ${column}`, HAVING: `HAVING SUM(${column})` };
  return (
    <Playground
      heading={heading}
      intro={intro}
      choices={(
        <>
          <div role="group" aria-label="Batasnya" className={styles.limits}>
            <p aria-hidden="true">Batasnya</p>
            {limits.map((value) => <button key={value} type="button" aria-pressed={value === limit} onClick={() => setChoice({ place, limit: value })}>{amount(value)}</button>)}
          </div>
          {(["WHERE", "HAVING"] as const).map((where) => {
            const { count, days } = keptDays(viewOf(where));
            return (
              <button key={where} type="button" aria-pressed={where === place} className={styles.place} onClick={() => setChoice({ limit, place: where })}>
                <b>{subject[where]}</b>
                <span>{works[where]}</span>
                <em><strong>{count} hari</strong> {days}</em>
              </button>
            );
          })}
        </>
      )}
      query={(
        <span className={shared.clause}>
          {place === "WHERE"
            ? <><span><SqlText sql={`${subject.WHERE} >=`} /> <mark>{limit}</mark></span> <span><SqlText sql={`GROUP BY ${by}`} /></span></>
            : <><span><SqlText sql={`GROUP BY ${by}`} /></span> <span><SqlText sql={`${subject.HAVING} >=`} /> <mark>{limit}</mark></span></>}
        </span>
      )}
      meaning={describePlace(view, limit, place)}
    >
      <div className={shared.stage}>
        <TrayStage
          label="Pesanan di atas nampan, dan yang terbuang di kolam"
          step={0}
          view={view}
          vacant={view.trays.map((tray) => (tray.state !== "dropped" ? null : tray.size > 0 ? "nampannya di kolam" : "semua barisnya di kolam"))}
        />
      </div>
    </Playground>
  );
}
