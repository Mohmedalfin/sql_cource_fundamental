/** Catatan untuk diingat, di akhir Materi dan di layar Selesai. */
import { Highlighted } from "@/components/highlighted";
import styles from "./recap-list.module.css";

export const RecapList = ({ notes }: { notes: string[] }) => (
  <ul className={styles.recap}>
    {notes.map((note) => (
      <li key={note}>
        <svg viewBox="0 0 28 28" aria-hidden="true">
          <rect width="28" height="28" rx="9" fill="var(--brand-good-soft)" />
          <path d="m8.5 14.5 4 4 7.5-8.5" fill="none" stroke="var(--brand-good)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span><Highlighted text={note} /></span>
      </li>
    ))}
  </ul>
);
