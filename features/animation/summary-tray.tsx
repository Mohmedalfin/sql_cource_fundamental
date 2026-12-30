/**
 * Nampan untuk hitungan tanpa GROUP BY: semua barisnya duduk di satu nampan, dan notanya ditulis satu hitungan
 * demi satu. Dipakai living-stage.tsx, yang barisnya pindah ke sini. Isinya dari stage/summary.ts.
 */
import type { CSSProperties } from "react";
import type { SqlValue } from "@/engine/database";
import type { Seat, SoleTray } from "@/stage/summary";
import { quietColors, shade } from "@/components/iso/colors";
import { rowColor } from "./living-table";
import styles from "./summary-tray.module.css";
import { formatCell } from "./table-rows";

const isNumber = (value: unknown) => typeof value === "string" && /^-?\d+(\.\d+)?$/.test(value);
const written = (value: unknown) => formatCell(value as SqlValue, isNumber(value));

/** Ukuran nampannya, dipasang di panggung sejak langkah pertama. */
export function traySize({ seating, notes }: SoleTray): CSSProperties {
  const longest = Math.max(...notes.map(({ title, value }) => title.length * 9.2 + written(value).length * 13));
  return {
    "--across": seating.across,
    "--seat-lines": seating.lines,
    "--notes": notes.length,
    "--note-width": `${Math.round(Math.min(310, Math.max(notes.length > 1 ? 250 : 206, longest + 58)))}px`,
  } as CSSProperties;
}

export const trayStage = styles.stage;
export const seated = styles.seated;
export const served = styles.served;

export const seatOf = (index: number, seat: Seat, color: number, { across }: SoleTray["seating"]) => ({
  ...(seat.used ? rowColor(color) : ({ "--row": quietColors.cell, "--row-shade": shade(quietColors.cell, 0.82) } as CSSProperties)),
  "--column": index % across,
  "--line": Math.floor(index / across),
}) as CSSProperties;

/** Nomor baris di kiri, nilai yang sedang dihitung di kanan. */
export const SeatCells = ({ seat: { label, shown }, labelled }: { seat: Seat; labelled: boolean }) => (
  <span className={styles.chip}>
    {labelled && <span role="cell">{written(label)}</span>}
    <span role="cell" className={styles.value}>{shown === null ? <i>NULL</i> : written(shown)}</span>
  </span>
);

export const SeatHeader = ({ tray: { labelled, shown, seats, seating } }: { tray: SoleTray }) => (
  <div role="row" className={styles.header}>
    {Array.from({ length: Math.min(seating.across, seats.length) }, (_, column) => (
      <span key={column} className={styles.pair}>
        {labelled !== null && <span role="columnheader">{labelled}</span>}
        <span role="columnheader" className={styles.value}>{shown ?? "baris ke-"}</span>
      </span>
    ))}
  </div>
);

export function SummaryTray({ tray: { phase, notes, seats } }: { tray: SoleTray }) {
  const hidden = phase !== "seated" || undefined;
  return (
    <>
      <div className={styles.tray} aria-hidden="true">{seats.length === 0 && <span>Nampannya kosong</span>}</div>
      <div className={styles.note} role="presentation" aria-hidden={hidden}>
        {notes.map(({ title, value, state, problem }) => (
          <div key={title} role="row" data-state={state} data-problem={(problem && state !== "empty") || undefined}>
            <span role="rowheader" title={title}>{title}</span>
            <b role="cell">{state === "empty" ? "" : written(value)}</b>
          </div>
        ))}
      </div>
    </>
  );
}
