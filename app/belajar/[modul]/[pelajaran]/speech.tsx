/** Balon bicara, diucapkan satu tokoh baris. */
import type { ReactNode } from "react";
import { RowCharacter, rowStyles } from "../../../_iso/row-character";
import styles from "./speech.module.css";

type Tone = "pass" | "problem" | "note";
type SpeechProps = {
  tone: Tone;
  color: string;
  mood?: "happy" | "sad" | "asleep";
  cheering?: boolean;
  sunglasses?: boolean;
  children: ReactNode;
};

export const Speech = ({ tone, color, mood, cheering = false, sunglasses = false, children }: SpeechProps) => (
  <div className={styles.spoken}>
    <Bubble tone={tone}>
      {children}
      <svg className={styles.tail} viewBox="0 0 22 28" aria-hidden="true">
        <path d="M0 0 20 20 0 28" stroke="var(--brand-ink)" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    </Bubble>
    <svg className={styles.speaker} viewBox="-87 -52 119 120" aria-hidden="true">
      <g className={cheering ? rowStyles.cheering : undefined}>
        <RowCharacter unit={31} length={3} color={color} legs mood={mood} glasses={sunglasses ? "on" : undefined} />
      </g>
    </svg>
  </div>
);

export const Bubble = ({ tone, children }: { tone: Tone; children: ReactNode }) => (
  <div className={styles.bubble} data-tone={tone}>{children}</div>
);
