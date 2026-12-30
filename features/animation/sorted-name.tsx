/** Judul kolom hasil. Yang dipakai ORDER BY diberi panah: turun dari yang terbesar, naik dari yang terkecil. Harus langsung di dalam sel judulnya. */
import styles from "./sorted-name.module.css";

export type SortMark = { descending: boolean } | undefined;

export const ariaSort = (mark: SortMark) => mark && (mark.descending ? "descending" : "ascending");

/** Di ponsel, nama yang panjang dilipat di garis bawahnya. */
export const SortedName = ({ name, mark }: { name: string; mark: SortMark }) => (
  <span className={styles.name} data-on={mark !== undefined || undefined}>
    <i aria-hidden="true">{mark?.descending ? "↓" : "↑"}</i>
    {name.split(/(?<=_)/).map((part, at) => <span key={at}>{at > 0 && <wbr />}{part}</span>)}
  </span>
);
