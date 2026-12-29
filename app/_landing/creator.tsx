/** Pembuat BarisSQL: tokoh baris yang membawa nama Instagram-nya. */
import { Eye } from "../_iso/row-character";
import { INK } from "../_iso/space";
import styles from "./creator.module.css";

export const creator = { handle: "@mohmedalfin_", href: "https://www.instagram.com/mohmedalfin_/" };

export const CreatorTag = () => (
  <a href={creator.href} target="_blank" rel="noreferrer" className={styles.tag}>
    <span className={styles.legs} aria-hidden="true"><i /><i /><i /><i /></span>
    <span className={styles.body}>
      <svg width="37" height="26" viewBox="0 0 37 26" aria-hidden="true">
        <g className={styles.eyes}><Eye at={[10, 15]} radius={7} /><Eye at={[26, 15]} radius={7} /></g>
        <path d="M14 19.5q4 4.5 8 0" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      </svg>
      <span className={styles.srOnly}>Instagram pembuat BarisSQL, </span>
      <span className={styles.handle}>{creator.handle}</span>
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="1.5" y="1.5" width="17" height="17" rx="5" /><circle cx="10" cy="10" r="3.8" /><circle cx="14.6" cy="5.4" r="0.6" />
      </svg>
    </span>
  </a>
);
