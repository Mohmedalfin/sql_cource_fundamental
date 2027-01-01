"use client";

/** "Pilih kuncinya, lihat garisnya pindah": tiga kolom yang bisa disambungkan, satu yang benar. */
import { useState, type CSSProperties } from "react";
import { RowHead } from "@/components/characters/row-head";
import { Highlighted } from "@/components/highlighted";
import { SqlText } from "@/components/sql-text";
import type { KeyPlay } from "@/content/schema";
import { JoinLines } from "@/features/animation/join-lines";
import parts from "@/features/animation/join-parts.module.css";
import { rowColor } from "@/features/animation/living-table";
import table from "@/features/animation/living-table.module.css";
import { formatCell, type Cells } from "@/features/animation/table-rows";
import { clauseOf, matchRows } from "./key-choice";
import styles from "./key-playground.module.css";
import { Playground } from "./playground";

type Props = { play: KeyPlay; left: Cells; right: Cells };

export function KeyPlayground({ play, left, right }: Props) {
  const { heading, intro, other, columns } = play;
  const [chosen, setChosen] = useState(play.start);
  const pairs = matchRows(left, chosen, right, other.key);
  const clause = clauseOf(play, chosen);
  const cell = ({ columns, rows }: Cells, row: number, name: string) => rows[row]![columns.indexOf(name)] ?? null;
  const count = Math.max(left.rows.length, right.rows.length);
  // Tabel yang lebih pendek direnggangkan sampai setinggi tabel di sebelahnya.
  const placeOf = (side: 0 | 1, row: number) => (row * (count - 1)) / Math.max(1, (side === 0 ? left : right).rows.length - 1);
  const label = columns[0]!.name;

  const sides = [
    { name: play.table, source: left, names: columns.map((column) => column.name), key: chosen },
    { name: other.table, source: right, names: [other.key, other.shows], key: other.key },
  ];
  return (
    <Playground
      heading={heading}
      intro={<span className={styles.intro}><Highlighted text={intro} /></span>}
      choices={columns.map(({ name, tells }) => (
        <button key={name} type="button" aria-pressed={name === chosen} className={styles.choice} onClick={() => setChosen(name)}>
          <b>{name}</b>
          <span>{tells}</span>
        </button>
      ))}
      query={<span className={styles.clause}><SqlText sql={clause.slice(0, -chosen.length)} /><mark>{chosen}</mark></span>}
      meaning={<Highlighted text={columns.find(({ name }) => name === chosen)!.says} />}
    >
      <div className={styles.stage} style={{ "--count": count } as CSSProperties}>
        {sides.map(({ name, source, names, key }, side) => (
          <div key={name} role="table" aria-label={`Tabel ${name}`} className={styles.side} data-side={side}>
            <b aria-hidden="true" className={parts.label} style={rowColor(name)}>{name}</b>
            <div role="row" className={styles.cells}>
              {names.map((column) => <span key={column} role="columnheader" data-key={column === key || undefined} className={parts.name}>{column}</span>)}
            </div>
            {source.rows.map((_, row) => (
              <div key={row} role="row" className={`${table.row} ${styles.row}`} style={{ ...rowColor(name), "--place": placeOf(side as 0 | 1, row) } as CSSProperties}>
                <div className={table.block}>
                  <RowHead mood={pairs.some((pair) => pair[side] === row) ? "awake" : "asleep"} />
                  <div className={styles.cells}>
                    {names.map((column) => <span key={column} role="cell" data-key={column === key || undefined} className={parts.value}>{formatCell(cell(source, row, column), column === "total")}</span>)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ))}
        <JoinLines
          key={chosen}
          visible={count}
          placeOf={placeOf}
          lines={pairs.map(([a, b]) => ({ key: `${a} ${b}`, left: a, right: b, kind: "right", faded: false, label: null }))}
        />
        <div role="table" aria-label="Hasil" className={styles.side} data-side="result">
          <b aria-hidden="true" className={parts.label}>hasil</b>
          <div role="row" className={styles.cells}>
            <span role="columnheader">{label}</span><span role="columnheader">{other.shows}</span>
          </div>
          {pairs.map(([a, b], place) => (
            <div key={`${chosen} ${a} ${b}`} role="row" className={styles.merged} style={{ "--place": place } as CSSProperties}>
              <RowHead mood="awake" />
              <div>
                <span role="cell" style={rowColor(play.table)}>{cell(left, a, label)}</span>
                <span role="cell" style={rowColor(other.table)} className={parts.seam}>{cell(right, b, other.shows)}</span>
              </div>
            </div>
          ))}
          {pairs.length === 0 && <p className={styles.empty}>kosong</p>}
        </div>
      </div>
    </Playground>
  );
}
