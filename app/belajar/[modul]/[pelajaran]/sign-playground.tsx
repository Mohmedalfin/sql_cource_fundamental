"use client";

/** "Ganti tandanya": papan tiap baris membuka kalau syaratnya tidak cocok. */
import { useState } from "react";
import type { SignPlay } from "../../../../content/schema";
import { RowCharacter, rowStyles } from "../../../_iso/row-character";
import { joins, meaningOf, signs, type Sign } from "../../../_ui/signs";
import { formatCell } from "../../../_ui/table-rows";
import styles from "./sign-playground.module.css";

export type Player = { name: string; value: number; color: string };

export function SignPlayground({ play: { heading, intro, column, limit, start }, players }: { play: SignPlay; players: Player[] }) {
  const [sign, setSign] = useState<Sign>(start);
  return (
    <section className={styles.section} aria-labelledby="tanda">
      <div className={styles.choices}>
        <h2 id="tanda">{heading}</h2>
        <p>{intro}</p>
        <div className={styles.signs}>
          {signs.map((item) => (
            <button key={item.sign} type="button" aria-pressed={item.sign === sign} onClick={() => setSign(item.sign)}>
              <b>{item.sign}</b> <span>{item.name}</span>
            </button>
          ))}
        </div>
      </div>
      <div className={styles.scene}>
        <div className={styles.told} role="status">
          <code><b>WHERE</b> {column} <mark>{sign}</mark> {limit}</code>
          <p>{meaningOf(sign, limit)}</p>
        </div>
        <ul className={styles.deck}>
          {players.map(({ name, value, color }) => {
            const stays = joins(value, sign, limit);
            return (
              <li key={name} data-joins={stays}>
                <span className={styles.value} data-limit={value === limit || undefined}>{formatCell(String(value), true)}</span>
                <span className={styles.fate}>{stays ? "ikut" : "tidak ikut"}</span>
                <span className={styles.plank} />
                <svg className={stays ? rowStyles.cheering : undefined} viewBox="-87 -52 119 120" aria-hidden="true">
                  <RowCharacter unit={31} length={3} color={color} legs glasses={stays ? "ready" : "on"} />
                </svg>
              </li>
            );
          })}
        </ul>
        <svg className={styles.water} viewBox="0 0 800 86" preserveAspectRatio="none" aria-hidden="true">
          <path d={wave(12)} fill="#66CDEB" fillOpacity=".82" />
          <path d={wave(30)} fill="#46B6DA" fillOpacity=".75" />
        </svg>
      </div>
    </section>
  );
}

const wave = (y: number) => `M0 ${y}q25-14 50 0${"t50 0".repeat(15)}V86H0z`;
