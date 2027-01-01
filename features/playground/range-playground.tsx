"use client";

/** "Geser batasnya": menu berdiri di atas garis harga, dan yang ada di dalam rentang menyala. */
import { useState, type CSSProperties } from "react";
import type { RangePlay } from "@/content/schema";
import { RowHead } from "@/components/characters/row-head";
import { rowColor } from "@/features/animation/living-table";
import { describeRange, inRange, levelsOf, type Limits } from "./price-range";
import { formatCell } from "@/features/animation/table-rows";
import { Playground } from "./playground";
import styles from "./range-playground.module.css";

/** `color`: nomor barisnya di tabel. */
export type Priced = { name: string; value: number; color: number };

const limitNames = ["Batas pertama", "Batas kedua"] as const;
/** Panjang garis di laptop paling sempit, dan perkiraan lebar kartu menu. */
const LINE = 540, LETTER = 7.7, SIDES = 22, GAP = 6;
const amount = (value: number) => formatCell(String(value), true);

export function RangePlayground({ play: { heading, intro, column, min, max, step, start }, players }: { play: RangePlay; players: Priced[] }) {
  const [limits, setLimits] = useState<Limits>(start);
  const move = (which: number, value: number) => {
    if (value >= min && value <= max) setLimits(which === 0 ? [value, limits[1]] : [limits[0], value]);
  };
  const [first, second] = limits;
  const share = (value: number) => (value - min) / (max - min);
  const sorted = [...players].sort((a, b) => a.value - b.value);
  const levels = levelsOf(sorted.map(({ name, value }) => ({ center: share(value) * LINE, width: name.length * LETTER + SIDES })), GAP);
  const ticks = Array.from({ length: 5 }, (_, index) => min + (index * (max - min)) / 4);

  return (
    <Playground
      heading={heading}
      intro={intro}
      choices={(
        <>
          {limitNames.map((name, which) => (
            <div key={name} role="group" aria-label={name} className={styles.stepper} data-limit={which + 1}>
              <p><i aria-hidden="true" />{name}</p>
              <button type="button" aria-label={`Kurangi ${name.toLowerCase()}`} aria-disabled={limits[which] === min} onClick={() => move(which, limits[which]! - step)}>−</button>
              <b>{amount(limits[which]!)}</b>
              <button type="button" aria-label={`Tambah ${name.toLowerCase()}`} aria-disabled={limits[which] === max} onClick={() => move(which, limits[which]! + step)}>+</button>
            </div>
          ))}
          <button type="button" className={styles.swap} onClick={() => setLimits([second, first])}>Tukar kedua batasnya</button>
        </>
      )}
      query={<span className={styles.where}><b>WHERE</b> {column} <span className={styles.limits}><b>BETWEEN</b> <mark>{first}</mark> <b>AND</b> <mark>{second}</mark></span></span>}
      meaning={describeRange(limits)}
    >
      <div className={styles.stage} style={{ "--levels": Math.max(...levels) + 1 } as CSSProperties}>
        <ul>
          {sorted.map(({ name, value, color }, index) => {
            const stays = inRange(value, limits);
            return (
              <li key={name} data-joins={stays} style={{ ...rowColor(color), "--at": share(value), "--level": levels[index] } as CSSProperties}>
                <div className={styles.menu}>
                  <RowHead mood={stays ? "awake" : "asleep"} />
                  <span>{name}</span>
                  <small>{amount(value)}</small>
                </div>
              </li>
            );
          })}
        </ul>
        <div className={styles.line} data-reversed={first > second || undefined} style={{ "--from": share(Math.min(first, second)), "--to": share(Math.max(first, second)) } as CSSProperties}>
          {limitNames.map((name, which) => (
            <input
              key={name}
              type="range"
              aria-label={`${name}, geser`}
              aria-valuetext={amount(limits[which]!)}
              min={min}
              max={max}
              step={step}
              value={limits[which]}
              data-limit={which + 1}
              onChange={(event) => move(which, Number(event.target.value))}
            />
          ))}
          <ol aria-hidden="true">
            {ticks.map((value) => <li key={value} style={{ "--at": share(value) } as CSSProperties}>{amount(value)}</li>)}
          </ol>
        </div>
      </div>
    </Playground>
  );
}
