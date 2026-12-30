/** Tabel yang barisnya hidup: tiap baris bermata dan berkaki, isinya tetap bisa dibaca sebagai tabel. */
import type { CSSProperties } from "react";
import { INK, rowColors, shade, WHITE } from "@/components/iso/colors";
import styles from "./living-table.module.css";
import { columnTracks, formatCell, type Column, type TableRow } from "./table-rows";

/** Lebih dari ini membuat halaman berat, misalnya setelah JOIN tanpa syarat. */
const MOST_ROWS = 100;
/** Hasil contoh yang lebih panjang dari MOST tidak muat di satu layar laptop, jadi hanya SHOWN baris yang digambar. */
export const MOST = 7, SHOWN = 5;
/** Lebih dari ini tabelnya bisa bergulir di laptop pendek, jadi harus bisa dijangkau keyboard. */
const ALWAYS_FITS = 6;

/** Urutannya sama dengan urutan menu di data kedai. */
const palette = [rowColors.orange, rowColors.green, rowColors.yellow, rowColors.purple, rowColors.teal, rowColors.pink];
export const paletteColor = (index: number) => palette[index % palette.length]!;

/** Warna balok satu baris, dibaca living-table.module.css. */
export const rowColor = (index: number) =>
  ({ "--row": paletteColor(index), "--row-shade": shade(paletteColor(index), 0.8) }) as CSSProperties;

const tags = { extra: "tidak diminta", missing: "tidak ada di hasilmu" };

type Props = {
  label: string;
  columns: Column[];
  rows: TableRow[];
  /** Barisnya melompat senang. */
  cheering?: boolean;
  /** Keterangan untuk baris yang seharusnya ada. */
  absent?: string;
  /** Hanya sebanyak ini yang digambar, sisanya disebut jumlahnya. */
  most?: number;
};

export function LivingTable({ label, columns, rows, cheering = false, absent = tags.missing, most = MOST_ROWS }: Props) {
  const { template, minimum, numeric } = columnTracks(columns, rows.map((row) => row.cells));
  const size = {
    "--tracks": template,
    "--minimum": `calc(${minimum}ch + ${columns.length - 1} * var(--gap))`,
  } as CSSProperties;

  return (
    <div className={styles.scroller} {...(Math.min(rows.length, most) > ALWAYS_FITS && { tabIndex: 0, role: "group", "aria-label": `${label}, bisa digulir` })}>
      <div role="table" aria-label={label} aria-rowcount={rows.length + 1} className={styles.table} style={size}>
        <div role="row" className={`${styles.cells} ${styles.header}`}>
          {columns.map(({ name, hint }, i) => (
            <span key={i} role="columnheader" className={numeric[i] ? styles.number : undefined}>
              {name}
              {hint && <span className={`${styles.hint} ${hint === "kunci" ? styles.keyHint : ""}`}>{hint}</span>}
            </span>
          ))}
        </div>
        {rows.slice(0, most).map((row, index) => {
          if (row.state === "missing") {
            return (
              <div key={index} role="row" data-state="missing" className={styles.missing}>
                <span role="cell">{formatCell(row.cells[0] ?? null, numeric[0] ?? false)}</span>
                <b role="cell">{absent}</b>
              </div>
            );
          }
          return (
            <div
              key={index}
              role="row"
              data-state={row.state}
              className={`${styles.row} ${row.state === "extra" ? styles.extra : ""} ${cheering ? styles.cheering : ""}`}
              style={rowColor(row.color)}
            >
              <div className={styles.block}>
                <Eyes mood={row.state === "extra" ? "sad" : "awake"} />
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
      {rows.length > most && <p className={styles.rest}>Dan {rows.length - most} baris lain.</p>}
    </div>
  );
}

export type EyeMood = "awake" | "sad" | "cool" | "asleep";

/** cool: berkacamata hitam, untuk baris yang santai di kolam. asleep: terpejam, untuk yang tidak ikut. */
export const Eyes = ({ mood }: { mood: EyeMood }) => (
  <svg className={`${styles.eyes} ${mood === "awake" ? styles.blinking : ""}`} viewBox="0 0 44 24" width="44" height="24" aria-hidden="true">
    {mood === "asleep" ? (
      <>
        {[11, 33].map((x) => <circle key={x} cx={x} cy="12" r="10" fill={WHITE} />)}
        {[11, 33].map((x) => <path key={x} d={`M${x - 5} 12q5 5 10 0`} fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />)}
      </>
    ) : mood === "cool" ? (
      <>
        <path d="M16 9h12v4H16z" fill={INK} />
        {[1, 24].map((x) => <rect key={x} x={x} y="5" width="19" height="15" rx="6" fill={INK} />)}
        {[7, 30].map((x) => <path key={x} d={`M${x} 14l5-5`} stroke={WHITE} strokeWidth="2.4" strokeLinecap="round" />)}
      </>
    ) : (
      <>
        {[11, 33].map((x) => <circle key={x} cx={x} cy="12" r="10" fill={WHITE} />)}
        {(mood === "sad" ? [12, 32] : [13, 35]).map((x) => <circle key={x} cx={x} cy={mood === "sad" ? 16 : 13} r="5" fill={INK} />)}
        {mood === "sad"
          ? <path d="M2 8 15 2M42 8 29 2" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
          : [15, 37].map((x) => <circle key={x} cx={x} cy="11" r="1.7" fill={WHITE} />)}
      </>
    )}
  </svg>
);
