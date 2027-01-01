/** Judul kolom dan isi baris hasil, dengan tanda ORDER BY. Dipakai panggung nampan dan panggung JOIN. */
import type { CSSProperties } from "react";
import type { SqlValue } from "@/engine/database";
import type { SortedColumn } from "@/stage/trays";
import table from "./living-table.module.css";
import styles from "./result-row.module.css";
import { ariaSort, SortedName } from "./sorted-name";
import { columnTracks, formatCell } from "./table-rows";

type Tracks = ReturnType<typeof tracksOf>;

/** Di ponsel, judul yang panjang dilipat di garis bawahnya, dan hurufnya mengecil kalau kolomnya banyak. */
export function tracksOf(names: string[], rows: SqlValue[][]) {
  const { template, numeric, tail } = columnTracks(names.map((name) => ({ name })), rows);
  const folded = columnTracks(names.map((name) => ({ name: name.split(/(?<=_)/).sort((a, b) => b.length - a.length)[0]! })), rows);
  const room = 334 - (names.length - 1) * 7;
  const font = Math.max(11, Math.min(14, Math.floor((room / folded.minimum / 0.6) * 2) / 2));
  return { numeric, tail, style: { "--tracks": template, "--slim-tracks": folded.template, "--slim-font": `${font}px` } as CSSProperties };
}

export const ResultHeader = ({ shown, tracks, names, sorted = [] }: { shown: boolean; tracks: Tracks; names: string[]; sorted?: SortedColumn[] }) => (
  <div role="row" aria-hidden={!shown} data-shown={shown || undefined} className={`${table.cells} ${styles.header} ${styles.cells}`} style={tracks.style}>
    {names.map((name, i) => {
      const mark = sorted.find((item) => item.column === i);
      return (
        <span key={i} role="columnheader" aria-sort={ariaSort(mark)} data-sorted={mark !== undefined || undefined} className={tracks.numeric[i] ? table.number : undefined}>
          <SortedName name={name} mark={mark} />
        </span>
      );
    })}
  </div>
);

export const ResultCells = ({ tracks: { numeric, style }, cells, sorted = [] }: { tracks: Tracks; cells: SqlValue[]; sorted?: SortedColumn[] }) => (
  <div data-cells className={`${table.cells} ${styles.cells}`} style={style}>
    {cells.map((value, i) => (
      <span key={i} role="cell" data-sorted={sorted.some((item) => item.column === i) || undefined} className={numeric[i] ? table.number : undefined}>
        {value === null ? <i>NULL</i> : formatCell(value, numeric[i] ?? false)}
      </span>
    ))}
  </div>
);
