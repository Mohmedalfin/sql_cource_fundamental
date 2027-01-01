/** Contoh kecil di atas menu: temannya, satu baris berjalan, dan satu baris di kolam. Semuanya ikut pilihan user. */
import { Companion } from "@/components/companion";
import { rowColors } from "@/components/iso/colors";
import { RowCharacter, rowStyles } from "@/components/iso/row-character";
import { Pool } from "@/components/iso/shapes";
import { createSpace } from "@/components/iso/space";
import styles from "./settings-menu.module.css";

const pool = createSpace(17);

export const Preview = () => (
  <svg className={styles.preview} viewBox="0 0 368 104" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <path d="M0 80C80 62 180 74 250 78S340 82 368 74V104H0z" fill="var(--sky-hill)" />
    <rect y="92" width="368" height="12" fill="var(--sky-ground)" />
    <g transform="translate(-30 -2) scale(.58)">
      <path d="M92 104h70v9H92zM100 113h8l-6 62h-7zM146 113h8l5 62h-7z" fill="var(--sky-furniture)" />
      <Companion />
    </g>
    <g transform="translate(180 54)" className={rowStyles.walking}><RowCharacter unit={23} length={3} color={rowColors.orange} legs /></g>
    <g transform="translate(300 42)">
      <Pool space={pool} at={[0, 0]} size={[2.6, 3.4]} />
      <g transform="translate(6 10)"><g className={rowStyles.swimming}><RowCharacter unit={17} length={2.6} color={rowColors.purple} pool="on" /></g></g>
    </g>
  </svg>
);
