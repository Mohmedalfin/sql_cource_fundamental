/** Pemandangan yang dipakai beberapa layar: gunung, dan kucing yang menunggu kopi. */
import { catColors, INK, WHITE } from "../_iso/colors";
import styles from "./scenery.module.css";

export { styles as sceneryStyles };

export const Mountain = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y}) scale(.98 .82)`}>
    <path d="M-200 300C40 262 150 160 214 92q14-14 26 0l14-6q12-6 22 6c70 82 190 176 420 208z" fill="var(--sky-mountain)" />
    <path d="M214 92q14-14 26 0l14-6q12-6 22 6l26 30-22-8-14 16-18-20-20 18-14-14-26 10z" fill="var(--sky-snow)" />
  </g>
);

export const CafeCat = ({ className, viewBox = "0 0 520 190" }: { className?: string; viewBox?: string }) => (
  <svg className={className} viewBox={viewBox} aria-hidden="true">
    <ellipse cx="190" cy="176" rx="170" ry="9" fill="var(--sky-shadow)" />
    <path d="M92 104h70v9H92zM100 113h8l-6 62h-7zM146 113h8l5 62h-7z" fill={INK} />
    <g transform="translate(26 0)">
      <path d="M176 78h132v10H176zM238 88h9v80h-9zM212 168h61v8h-61z" fill={INK} />
      <path d="M206 58h34v8a12 12 0 0 1-12 12h-10a12 12 0 0 1-12-12z" fill={WHITE} />
      <path d="M240 61h5a5 5 0 0 1 0 10h-7" fill="none" stroke={WHITE} strokeWidth="4" />
      <path className={styles.steam} d="M217 48q-6-7 0-14t0-14M230 48q-6-7 0-14t0-14" fill="none" stroke={WHITE} strokeWidth="4" strokeLinecap="round" />
    </g>
    <g fill={catColors.fur}>
      <path className={styles.tail} d="M143 100c22 0 24-16 18-26-3-6 5-10 9-3 9 18 0 37-22 37z" />
      <path d="M98 104c-3-22 4-34 12-40-5-8-5-16-3-27l9 8q7-2 14 0l9-8c2 12 1 20-4 27 12 7 17 22 16 40z" />
    </g>
    <path d="M116 53h.1M129 53h.1" stroke={INK} strokeWidth="5" strokeLinecap="round" />
    <path d="M119 104V84M130 104V84" stroke={catColors.stripe} strokeWidth="3" strokeLinecap="round" />
  </svg>
);
