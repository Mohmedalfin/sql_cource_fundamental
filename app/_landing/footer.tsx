/** Kaki halaman: satu baris tautan, lalu nama besar yang tenggelam di tepi bawah. */
import Link from "next/link";
import { chapterPath, outline } from "../../content/outline";
import { Eye, rowStyles } from "../_iso/row-character";
import { INK, rowColors, shade, WHITE } from "../_iso/colors";
import { creator } from "./creator";
import styles from "./footer.module.css";

export const Footer = () => (
  <footer className={styles.footer}>
    <div className={styles.inner}>
      <div className={styles.bar}>
        <p>Dibuat oleh <a href={creator.href} target="_blank" rel="noreferrer">{creator.handle}</a></p>
        <nav aria-label="Kaki halaman">
          <a href="#bab">Semua bab</a>
          {outline.filter((chapter) => chapter.open).map(({ id, title }) => <Link key={id} href={chapterPath(id)}>{title}</Link>)}
          <a href="#dobel">Kenapa totalnya dobel?</a>
        </nav>
      </div>
      <Wordmark />
    </div>
  </footer>
);

/** Lebar "BarisSQL" pada ukuran 100: 4,6 sampai 395,8. Huruf kecil setinggi 50, huruf besar 69.
    Dipotong di tengah kaki huruf L, supaya tidak terbaca sebagai I. */
const Wordmark = () => (
  <svg className={styles.wordmark} viewBox="4.6 -90 391.2 85" aria-hidden="true">
    <text fontSize="100" textLength="396.8">BarisSQL</text>
    <Buddy x={64} y={-49.5} color={rowColors.orange} />
    <Buddy x={106} y={-49.5} color={rowColors.green} delay={-0.9} />
    <Buddy x={174} y={-50} color={rowColors.teal} delay={-1.7} />
    <Buddy x={290} y={-69.5} color={rowColors.pink} delay={-0.5} />
  </svg>
);

/** Baris dari depan, berdiri di atas huruf. Titik nolnya di telapak kaki kiri. */
const Buddy = ({ x, y, color, delay = 0 }: { x: number; y: number; color: string; delay?: number }) => (
  <g transform={`translate(${x} ${y})`}>
    {[5, 13, 21, 29].map((leg) => <rect key={leg} x={leg} y={-5} width={1.8} height={5} rx={0.9} fill={shade(color, 0.72)} />)}
    <g className={styles.breathe} style={{ animationDelay: `${delay}s` }}>
      <rect y={-17} width={36} height={14} rx={4} fill={color} />
      <path d="M4 -15.2h28" stroke={WHITE} strokeOpacity={0.5} strokeWidth={1} strokeLinecap="round" />
      <g className={rowStyles.eyes} style={{ animationDelay: `${delay * 2}s` }}><Eye at={[8, -7.5]} radius={3.2} /><Eye at={[16, -7.5]} radius={3.2} /></g>
      <path d="M10.2 -6q1.8 2 3.6 0" fill="none" stroke={INK} strokeWidth={0.9} strokeLinecap="round" />
    </g>
  </g>
);
