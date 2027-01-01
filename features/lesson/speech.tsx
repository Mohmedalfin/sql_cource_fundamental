/** Balon bicara, diucapkan satu tokoh baris. */
import type { ReactNode } from "react";
import { Drawing } from "@/components/drawing";
import { RowCharacter, rowStyles } from "@/components/iso/row-character";
import { CafeCompanion } from "@/components/scenery";
import styles from "./speech.module.css";

type Tone = "pass" | "problem" | "note";
type SpeechProps = {
  tone: Tone;
  color: string;
  mood?: "awake" | "sad" | "asleep";
  cheering?: boolean;
  sunglasses?: boolean;
  children: ReactNode;
};

export const Speech = ({ tone, color, mood, cheering = false, sunglasses = false, children }: SpeechProps) => (
  <div className={styles.spoken}>
    <Bubble tone={tone}>{children}<Tail /></Bubble>
    <Drawing className={styles.speaker} viewBox="-87 -52 119 120">
      <g className={cheering ? rowStyles.cheering : undefined}>
        <RowCharacter unit={31} length={3} color={color} legs mood={mood} sunglasses={sunglasses} />
      </g>
    </Drawing>
  </div>
);

/** Permintaan pelanggan, disampaikan teman di kedai. */
export const RequestSpeech = ({ children }: { children: ReactNode }) => (
  <div className={styles.spoken}>
    <Bubble tone="note">{children}<Tail /></Bubble>
    <CafeCompanion className={styles.companion} viewBox="84 20 88 158" />
  </div>
);

const Tail = () => (
  <svg className={styles.tail} viewBox="0 0 22 28" aria-hidden="true">
    <path d="M0 0 20 20 0 28" stroke="var(--brand-line)" strokeWidth="2" strokeLinejoin="round" />
  </svg>
);

export const Bubble = ({ tone, children }: { tone: Tone; children: ReactNode }) => (
  <div className={styles.bubble} data-tone={tone}>{children}</div>
);
