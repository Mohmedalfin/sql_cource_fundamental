"use client";

/** Tiap soal satu tokoh. Yang belum benar masih tidur. */
import Link from "next/link";
import type { CSSProperties } from "react";
import { lessonPath } from "@/content/paths";
import { RowCharacter, rowStyles } from "@/components/iso/row-character";
import { INK, quietColors } from "@/components/iso/colors";
import { Island } from "@/components/iso/shapes";
import { createSpace } from "@/components/iso/space";
import { paletteColor } from "@/features/animation/living-table";
import { solvedOf, useLessonProgress } from "@/features/progress/progress";
import { Confetti, Flag } from "@/components/celebration";
import frame from "./lesson-frame.module.css";
import type { LessonInfo } from "./lesson-info";
import { RecapList } from "./recap-list";
import styles from "./finish.module.css";

const list = new Intl.ListFormat("id");
const colorOrder = [3, 0, 2, 1];

type Props = { lesson: LessonInfo; heading: string; recap: string[] };

export function Achievement({ lesson: { address, exercises }, heading, recap }: Props) {
  const solved = solvedOf(useLessonProgress(address));
  const numbers = exercises.map((_, index) => index + 1);
  const left = numbers.filter((number) => !solved.includes(number));
  return (
    <main className={styles.main}>
      <div className={styles.told}>
        <h1>{left.length === 0 ? heading : left.length === exercises.length ? "Belum ada soal yang selesai" : `Tinggal Soal ${list.format(left.map(String))}`}</h1>
        <RecapList notes={recap} />
        {left.length > 0 && <Link href={lessonPath(address, left[0]!)} className={frame.primary}>Kerjakan Soal {left[0]}</Link>}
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
  // Ruang untuk empat tokoh, lalu bertambah searah sumbu pulaunya.
  const extra = (numbers.length - 4) * STRIDE * 44;
  return (
    <svg viewBox={`40 -20 ${580 + extra * 0.87} ${460 + extra * 0.5}`}>
      {solved.length === numbers.length && <g transform={`translate(${poleX - 10} ${poleY - 180})`}><Flag /></g>}
      <Island space={space} at={[-0.45, -0.45]} size={[numbers.length * STRIDE + 0.5, 5.7]} />
      {numbers.map((number, index) => {
        const awake = solved.includes(number);
        return (
          <g key={number} transform={`translate(${space.at([0.05 + index * STRIDE, 0]).join(" ")})`} fill={INK}>
            <g className={awake ? `${rowStyles.trotting} ${styles.jumping}` : undefined} style={{ "--delay": `${index * -0.13}s` } as CSSProperties}>
              <RowCharacter unit={44} length={4.8} color={awake ? paletteColor(colorOrder[index % 4]!) : quietColors.asleepOnIsland} price={`Soal ${number}`} mood={awake ? "awake" : "asleep"} legs />
            </g>
          </g>
        );
      })}
    </svg>
  );
}
