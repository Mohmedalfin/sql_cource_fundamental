/** Tabel yang barisnya hidup: tiap baris bermata dan berkaki, isinya tetap bisa dibaca sebagai tabel. */
import type { CSSProperties } from "react";
import { INK, rowColors, shade } from "../_iso/space";
import styles from "./living-table.module.css";
import { columnTracks, formatCell, type Column, type TableRow } from "./table-rows";

/** Lebih dari ini membuat halaman berat, misalnya setelah JOIN tanpa syarat. */
const MOST_ROWS = 100;

/** Urutannya sama dengan urutan menu di data kedai. */
const palette = [rowColors.orange, rowColors.green, rowColors.yellow, rowColors.purple, rowColors.teal, rowColors.pink];
export const paletteColor = (index: number) => palette[index % palette.length]!;

const tags = { extra: "tidak diminta", missing: "tidak ada di hasilmu" };

type Props = {
  label: string;
  columns: Column[];
  rows: TableRow[];
  /** Barisnya melompat senang. */
  cheering?: boolean;
};

export function LivingTable({ label, columns, rows, cheering = false }: Props) {
  const { template, minimum, numeric } = columnTracks(columns, rows.map((row) => row.cells));
  const compact = columns.length < 3;
  const size = {
    "--tracks": template,
    "--minimum": `calc(${minimum}ch + ${columns.length - 1} * var(--gap))`,
  } as CSSProperties;

  return (
    <div className={styles.scroller}>
      <div role="table" aria-label={label} aria-rowcount={rows.length + 1} className={`${styles.table} ${compact ? styles.compact : ""}`} style={size}>
        <div role="row" className={`${styles.cells} ${styles.header}`}>
          {columns.map(({ name, hint }, i) => (
            <span key={i} role="columnheader" className={numeric[i] ? styles.number : undefined}>
              {name}
              {hint && <span className={`${styles.hint} ${hint === "kunci" ? styles.keyHint : ""}`}>{hint}</span>}
            </span>
          ))}
        </div>
        {rows.slice(0, MOST_ROWS).map((row, index) => {
          if (row.state === "missing") {
            return (
              <div key={index} role="row" data-state="missing" className={styles.missing}>
                <span role="cell">{formatCell(row.cells[0] ?? null, numeric[0] ?? false)}</span>
                <b role="cell">{tags.missing}</b>
              </div>
            );
          }
          const color = paletteColor(row.color);
          return (
            <div
              key={index}
              role="row"
              data-state={row.state}
              className={`${styles.row} ${row.state === "extra" ? styles.extra : ""} ${cheering ? styles.cheering : ""}`}
              style={{ "--row": color, "--row-shade": shade(color, 0.8) } as CSSProperties}
            >
              <div className={styles.block}>
                <Eyes sad={row.state === "extra"} />
                <div className={styles.cells}>
                  {row.cells.map((value, i) => (
                    <span key={i} role="cell" className={numeric[i] ? styles.number : undefined}>
                      {value === null ? <i>NULL</i> : formatCell(value, numeric[i] ?? false)}
                    </span>
                  ))}
                </div>
              </div>
              {row.state === "extra" && <span role="cell" className={styles.tag}>{tags.extra}</span>}
            </div>
          );
        })}
        {rows.length === 0 && <p className={styles.empty}>Tidak ada baris.</p>}
      </div>
      {rows.length > MOST_ROWS && <p className={styles.rest}>Dan {rows.length - MOST_ROWS} baris lain.</p>}
    </div>
  );
}

const Eyes = ({ sad }: { sad: boolean }) => (
  <svg className={`${styles.eyes} ${sad ? "" : styles.blinking}`} viewBox="0 0 44 24" width="44" height="24" aria-hidden="true">
    {[11, 33].map((x) => <circle key={x} cx={x} cy="12" r="10" fill="#FFFFFF" />)}
    {(sad ? [12, 32] : [13, 35]).map((x) => <circle key={x} cx={x} cy={sad ? 16 : 13} r="5" fill={INK} />)}
    {sad
      ? <path d="M2 8 15 2M42 8 29 2" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
      : [15, 37].map((x) => <circle key={x} cx={x} cy="11" r="1.7" fill="#FFFFFF" />)}
  </svg>
);
