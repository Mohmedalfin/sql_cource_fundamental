"use client";

/** Tiap soal satu tokoh. Yang belum benar masih tidur. */
import Link from "next/link";
import type { CSSProperties } from "react";
import { lessonPath } from "../../../../../content/paths";
import { RowCharacter, rowStyles } from "../../../../_iso/row-character";
import { Island } from "../../../../_iso/shapes";
import { createSpace, INK } from "../../../../_iso/space";
import { Highlighted } from "../../../../_ui/highlighted";
import { paletteColor } from "../../../../_ui/living-table";
import { solvedOf, useLessonProgress } from "../../../../_ui/progress";
import { Confetti, Flag } from "../celebration";
import frame from "../lesson-frame.module.css";
import type { LessonInfo } from "../lesson-info";
import styles from "./finish.module.css";

const list = new Intl.ListFormat("id");
const colorOrder = [3, 0, 2, 1];
const ASLEEP = "#B9C6EA";

type Props = { lesson: LessonInfo; heading: string; recap: string[] };

export function Achievement({ lesson: { id, exercises }, heading, recap }: Props) {
  const solved = solvedOf(useLessonProgress(id));
  const numbers = Array.from({ length: exercises }, (_, index) => index + 1);
  const left = numbers.filter((number) => !solved.includes(number));
  return (
    <main className={styles.main}>
      <div className={styles.told}>
        <h1>{left.length === 0 ? heading : left.length === exercises ? "Belum ada soal yang selesai" : `Tinggal Soal ${list.format(left.map(String))}`}</h1>
        <ul className={styles.recap}>
          {recap.map((note) => (
            <li key={note}>
              <svg viewBox="0 0 28 28" aria-hidden="true">
                <rect width="28" height="28" rx="9" fill="#CDEFD8" />
                <path d="m8.5 14.5 4 4 7.5-8.5" fill="none" stroke="#0D6238" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span><Highlighted text={note} /></span>
            </li>
          ))}
        </ul>
        {left.length > 0 && <Link href={lessonPath(id, left[0]!)} className={frame.primary}>Kerjakan Soal {left[0]}</Link>}
      </div>
      <div className={styles.party} aria-hidden="true">
        <Stand numbers={numbers} solved={solved} />
        {left.length === 0 && <Confetti />}
      </div>
    </main>
  );
}

const STRIDE = 1.35;

/** Pulau pasir dengan satu tokoh untuk tiap soal. */
function Stand({ numbers, solved }: { numbers: number[]; solved: number[] }) {
  const space = createSpace(44, 330, 170);
  const [poleX, poleY] = space.at([-0.1, -0.1]);
  return (
    <svg viewBox="40 -20 580 460">
      {solved.length === numbers.length && <g transform={`translate(${poleX - 10} ${poleY - 180})`}><Flag /></g>}
      <Island space={space} at={[-0.45, -0.45]} size={[numbers.length * STRIDE + 0.5, 5.7]} />
      {numbers.map((number, index) => {
        const awake = solved.includes(number);
        return (
          <g key={number} transform={`translate(${space.at([0.05 + index * STRIDE, 0]).join(" ")})`} fill={INK}>
            <g className={awake ? `${rowStyles.trotting} ${styles.jumping}` : undefined} style={{ "--delay": `${index * -0.13}s` } as CSSProperties}>
              <RowCharacter unit={44} length={4.8} color={awake ? paletteColor(colorOrder[index % 4]!) : ASLEEP} price={`Soal ${number}`} mood={awake ? "happy" : "asleep"} legs />
            </g>
          </g>
        );
      })}
    </svg>
  );
}
