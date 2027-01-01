/** Kepala tokoh di baris tabel, menempel di tepi atas badannya. Dipasang di dalam badan barisnya. */
import type { Mood } from "./character";
import { Part } from "./part";
import styles from "./row-head.module.css";

type Props = { mood: Mood; /** Ekornya di ujung kanan, untuk baris yang selebar tabel. */ tail?: boolean };

export const RowHead = ({ mood, tail = false }: Props) => (
  <>
    <svg data-head className={styles.head} viewBox="0 0 44 24" width="44" height="24" aria-hidden="true">
      <Part name={`flat-head-${mood}`} />
      <g className={mood === "awake" ? styles.blinking : undefined}><Part name={`flat-eyes-${mood}`} /></g>
    </svg>
    {tail && <svg data-tail className={styles.tail} viewBox="0 0 26 26" width="26" height="26" aria-hidden="true"><Part name="flat-tail" /></svg>}
    {mood === "pool" && <svg data-around className={styles.around} viewBox="0 0 17 44" preserveAspectRatio="none" aria-hidden="true"><Part name="flat-around" /></svg>}
  </>
);
