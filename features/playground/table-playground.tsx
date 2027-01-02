"use client";

/** "Nyalakan tabelnya satu per satu": tiap tabel menempel di barisnya, dan jumlah barisnya ikut berubah. */
import { useState, type CSSProperties } from "react";
import { RowHead } from "@/components/characters/row-head";
import { Highlighted } from "@/components/highlighted";
import { SqlText } from "@/components/sql-text";
import type { SqlValue } from "@/engine/database";
import type { TablePlay } from "@/content/schema";
import { capital, nounOfTable } from "@/stage/join";
import parts from "@/features/animation/join-parts.module.css";
import { rowColor } from "@/features/animation/living-table";
import table from "@/features/animation/living-table.module.css";
import type { Cells } from "@/features/animation/table-rows";
import { Playground } from "./playground";
import { arrange, clausesOf, combineAll, countsOf, isLocked, toggleTable, type Combination } from "./table-choice";
import styles from "./table-playground.module.css";

type Part = TablePlay["parts"][number];
type Props = { play: TablePlay; /** Isi tiap tabel, menurut urutan `play.parts`. */ sources: Cells[] };

export function TablePlayground({ play, sources }: Props) {
  const [lit, setLit] = useState(play.start);
  const combinations = combineAll(play.parts, sources);
  const { rows, count, lost } = arrange(play.parts, combinations, lit);
  const partOf = (alias: string) => play.parts.findIndex((part) => part.alias === alias);
  const cellOf = (at: number, row: number | null | undefined, column: string): SqlValue => (row == null ? null : sources[at]!.rows[row]![sources[at]!.columns.indexOf(column)] ?? null);
  const shining = play.slots.filter((alias) => lit.includes(alias));
  const slots = placeSlots(play, sources, combinations);
  const states = Object.keys(play.says).map((name) => arrange(play.parts, combinations, [...name]));
  /** Kolom yang sedang dipakai ON milik tabel lain. */
  const isKey = (alias: string, column: string) => play.parts.some((part) => lit.includes(part.alias) && part.on?.to === alias && part.on.key === column);

  const spoken = shining.map((alias) => ({ at: partOf(alias), ...play.parts[partOf(alias)]! }));
  return (
    <Playground
      heading={play.heading}
      intro={play.intro}
      choices={play.parts.map((part) => <Choice key={part.alias} part={part} parts={play.parts} lit={lit} onToggle={() => setLit(toggleTable(play.parts, lit, part.alias))} />)}
      query={(
        <span className={styles.counts}>
          {countsOf(play.parts, combinations, lit).map(({ alias, count }) => (
            <span key={alias} style={rowColor(play.parts[partOf(alias)]!.table)}><i>{play.parts[partOf(alias)]!.table} </i>{count}</span>
          ))}
          <em>baris</em>
        </span>
      )}
      meaning={<Highlighted text={play.says[lit.join("")]!} />}
    >
      <div
        className={styles.stage}
        style={{ "--most": Math.max(...states.map((state) => state.count)), "--most-swimming": Math.max(...states.filter((state) => state.lost.length > 0).map((state) => state.count)) } as CSSProperties}
      >
        <table className={styles.spoken} aria-label="Hasil">
          <thead><tr>{spoken.flatMap(({ table: name, columns }) => columns.map((column) => <th key={`${name} ${column}`} scope="col">{name}.{column}</th>))}</tr></thead>
          <tbody>
            {rows.map(({ place, lead }, index) => place !== null && lead && (
              <tr key={index}>{spoken.flatMap(({ at, alias, columns }) => columns.map((column) => <td key={`${alias} ${column}`}>{cellOf(at, combinations[index]![at], column) ?? "NULL"}</td>))}</tr>
            ))}
          </tbody>
        </table>
        <div className={styles.floor} aria-hidden="true">
          {play.slots.map((alias) => {
            const at = partOf(alias);
            const { table: name, columns } = play.parts[at]!;
            const on = lit.includes(alias);
            return (
              <div key={alias} className={styles.slot} data-on={on || undefined} style={{ ...rowColor(name), ...slots[alias] }}>
                <b className={parts.label}>{name}<i> {alias}</i></b>
                <div className={styles.cells}>{columns.map((column) => <span key={column} data-key={isKey(alias, column) || undefined} className={parts.name}>{column}</span>)}</div>
                <p><span>belum<i> dinyalakan</i></span></p>
              </div>
            );
          })}
          <div className={styles.pool} data-open={lost.length > 0 || undefined}><span>tidak ikut</span></div>
          {combinations.flatMap((combination, index) => play.slots.map((alias) => {
            const at = partOf(alias);
            const { table: name, columns } = play.parts[at]!;
            const { place, lead } = rows[index]!;
            const swims = place === null && at === 0;
            return (
              <div
                key={`${index} ${alias}`}
                className={`${table.row} ${styles.piece}`}
                data-hidden={!lit.includes(alias) || !lead || (place === null && !swims) || undefined}
                data-swims={swims || undefined}
                data-first={alias === shining[0] || undefined}
                data-last={alias === shining.at(-1) || undefined}
                style={{ ...rowColor(name), ...slots[alias], "--place": place ?? lost.indexOf(combination[0]!) } as CSSProperties}
              >
                <div className={table.block}>
                  <RowHead mood={swims ? "pool" : "awake"} />
                  <div className={styles.cells}>
                    {columns.map((column) => {
                      const value = cellOf(at, combination[at], column);
                      return <span key={column} className={parts.value}>{value ?? <i className={styles.nothing}>NULL</i>}</span>;
                    })}
                  </div>
                  {at === 0 && <span className={styles.swimmer}>{capital(nounOfTable(name))} {cellOf(0, combination[0], play.parts[0]!.columns[0]!)}</span>}
                </div>
              </div>
            );
          }))}
        </div>
      </div>
    </Playground>
  );
}

type ChoiceProps = { part: Part; parts: Part[]; lit: string[]; onToggle: () => void };

/** Satu baris query. Tabel pertama tidak bisa dimatikan, dan yang tabel sambungannya belum menyala menunggu. */
function Choice({ part, parts: all, lit, onToggle }: ChoiceProps) {
  const { name, on } = clausesOf(part);
  const locked = isLocked(all, lit, part.alias);
  const content = (
    <>
      <i aria-hidden="true" className={styles.stripe} />
      <span className={styles.clause}>
        <SqlText sql={name} />
        {!part.on ? <small>tabel pertama, selalu ada</small>
          : locked ? <small><Lock />nyalakan {all.find(({ alias }) => alias === part.on!.to)!.table} dulu</small>
          : <SqlText sql={on!} />}
      </span>
    </>
  );
  if (!part.on) return <div className={styles.choice} data-lit style={rowColor(part.table)}>{content}</div>;
  return (
    <button type="button" aria-pressed={lit.includes(part.alias)} aria-disabled={locked || undefined} data-lit={lit.includes(part.alias) || undefined} className={styles.choice} style={rowColor(part.table)} onClick={onToggle}>
      {content}
      <i aria-hidden="true" className={styles.switch} />
    </button>
  );
}

const Lock = () => (
  <svg width="13" height="15" viewBox="0 0 13 15" aria-hidden="true">
    <rect x="1" y="6" width="11" height="8" rx="2" fill="currentColor" />
    <path d="M3.5 6V4a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

/** Ukuran huruf di panggung yang lebar dan di ponsel, dalam piksel. Di ponsel hanya kolom pertama yang tampil. */
const sizes = {
  wide: { letter: 9, gap: 12, edges: 28, label: 9.6, labelEdges: 30, aliased: 2, columns: 2 },
  slim: { letter: 8.4, gap: 0, edges: 17, label: 7.2, labelEdges: 14, aliased: 0, columns: 1 },
};

/** Letak dan lebar tempat tiap tabel, dalam persen, menurut panjang isinya. Lebar kolomnya sama di judul dan di semua baris. */
function placeSlots({ parts: all, slots }: TablePlay, sources: Cells[], combinations: Combination[]): Record<string, CSSProperties> {
  const placed = slots.map((slot) => {
    const at = all.findIndex(({ alias }) => alias === slot);
    const { table: name, columns } = all[at]!;
    const used = new Set(combinations.flatMap((rows) => rows[at] ?? []));
    return { slot, name, letters: columns.map((column) => Math.max(column.length, ...[...used].map((row) => (sources[at]!.rows[row]![sources[at]!.columns.indexOf(column)] ?? "NULL").length))) };
  });
  const spotsOf = (size: (typeof sizes)["wide"]) => {
    const widths = placed.map(({ name, letters }) => Math.max(
      letters.slice(0, size.columns).reduce((sum, count) => sum + count * size.letter + size.gap, size.edges - size.gap),
      (name.length + size.aliased) * size.label + size.labelEdges,
    ));
    const percent = (items: number[]) => `${(items.reduce((sum, width) => sum + width, 0) / widths.reduce((sum, width) => sum + width, 0)) * 100}%`;
    return widths.map((width, index) => ({ x: percent(widths.slice(0, index)), w: percent([width]) }));
  };
  const [wide, slim] = [spotsOf(sizes.wide), spotsOf(sizes.slim)];
  return Object.fromEntries(placed.map(({ slot, letters }, index) => [slot, {
    "--tracks": letters.map((count) => `${count}ch`).join(" "),
    "--wide-x": wide[index]!.x, "--wide-w": wide[index]!.w, "--slim-x": slim[index]!.x, "--slim-w": slim[index]!.w,
  } as CSSProperties]));
}
