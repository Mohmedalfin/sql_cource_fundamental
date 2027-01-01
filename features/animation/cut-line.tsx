/** LIMIT di baris hasil: garis gunting, dan keterangan di tempat baris yang terpotong. Dipakai panggung nampan dan panggung JOIN. */
import type { CSSProperties } from "react";
import styles from "./cut-line.module.css";

/** Di bawah baris terakhir yang diambil. Sebelum memotong, garisnya menunggu tanpa terlihat. */
export const CutLine = ({ text, at }: { text: string; at: number | null }) => (
  <div aria-hidden="true" className={styles.rip} data-on={at !== null || undefined} style={{ "--result": at ?? 0 } as CSSProperties}>
    <svg viewBox="0 0 30 26" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
      <path d="M10.5 9 28 19M10.5 17 28 7" /><circle cx="6.5" cy="6.5" r="4.3" /><circle cx="6.5" cy="19.5" r="4.3" />
    </svg>
    <b>{text}</b>
  </div>
);

type CutRowProps = { slot: number; name: string; /** Padahal diminta soal. */ wanted: boolean; seen: boolean };

export const CutRow = ({ slot, name, wanted, seen }: CutRowProps) => (
  <div role="row" aria-hidden={!seen} data-state={wanted ? "missing" : "cut"} className={styles.cut} style={{ "--result": slot } as CSSProperties}>
    <b role="cell">{name}</b>
    <span role="cell">{wanted ? "terpotong, padahal diminta" : "terpotong"}</span>
  </div>
);
