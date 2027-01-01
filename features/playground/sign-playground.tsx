"use client";

/** "Ganti tandanya": papan tiap baris membuka kalau syaratnya tidak cocok. */
import { useState } from "react";
import type { SignPlay } from "@/content/schema";
import { Drawing } from "@/components/drawing";
import { RowCharacter, rowStyles } from "@/components/iso/row-character";
import { joins, meaningOf, signs, type Sign } from "./signs";
import { formatCell } from "@/features/animation/table-rows";
import { Playground, Water } from "./playground";
import styles from "./sign-playground.module.css";

export type Player = { name: string; value: number; color: string };

export function SignPlayground({ play: { heading, intro, column, limit, start }, players }: { play: SignPlay; players: Player[] }) {
  const [sign, setSign] = useState<Sign>(start);
  return (
    <Playground
      heading={heading}
      intro={intro}
      choices={signs.map((item) => (
        <button key={item.sign} type="button" aria-pressed={item.sign === sign} onClick={() => setSign(item.sign)}>
          <b>{item.sign}</b> <span>{item.name}</span>
        </button>
      ))}
      query={<><b>WHERE</b> {column} <mark>{sign}</mark> {limit}</>}
      meaning={meaningOf(sign, limit)}
    >
      <ul className={styles.deck}>
        {players.map(({ name, value, color }) => {
          const stays = joins(value, sign, limit);
          return (
            <li key={name} data-joins={stays}>
              <span className={styles.value} data-limit={value === limit || undefined}>{formatCell(String(value), true)}</span>
              <span className={styles.fate}>{stays ? "ikut" : "tidak ikut"}</span>
              <span className={styles.plank} />
              <Drawing className={stays ? rowStyles.cheering : undefined} viewBox="-87 -52 119 120">
                <RowCharacter unit={31} length={3} color={color} legs pool={stays ? "ready" : "on"} />
              </Drawing>
            </li>
          );
        })}
      </ul>
      <Water className={styles.water} />
    </Playground>
  );
}
