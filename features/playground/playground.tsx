/** Kerangka "coba sendiri": tombol di kiri, query dan akibatnya di kanan. */
import type { ReactNode } from "react";
import styles from "./playground.module.css";

type Props = {
  heading: string;
  intro: ReactNode;
  /** Tombol-tombolnya. */
  choices: ReactNode;
  query: ReactNode;
  meaning: ReactNode;
  children: ReactNode;
};

export const Playground = ({ heading, intro, choices, query, meaning, children }: Props) => (
  <section className={styles.section} aria-labelledby="coba-sendiri">
    <div className={styles.choices}>
      <h2 id="coba-sendiri">{heading}</h2>
      <p>{intro}</p>
      <div className={styles.signs}>{choices}</div>
    </div>
    <div className={styles.scene}>
      <div className={styles.told} role="status">
        <div className={styles.query}>{query}</div>
        <p>{meaning}</p>
      </div>
      {children}
    </div>
  </section>
);

/** Permukaan air di dasar panggung. */
export const Water = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 800 86" preserveAspectRatio="none" aria-hidden="true">
    <path d={wave(12)} fill="var(--world-water)" fillOpacity=".82" />
    <path d={wave(30)} fill="var(--world-water-deep)" fillOpacity=".75" />
  </svg>
);

const wave = (y: number) => `M0 ${y}q25-14 50 0${"t50 0".repeat(15)}V86H0z`;
