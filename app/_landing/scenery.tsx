/** Latar bagian atas dan barisan penutup landing page. */
import { RowCharacter, rowStyles } from "../_iso/row-character";
import { Cloud } from "../_iso/shapes";
import { INK, rowColors } from "../_iso/space";
import styles from "./landing.module.css";

export const Sky = () => (
  <svg className={styles.sky} viewBox="0 0 1440 860" width="1440" height="860" aria-hidden="true">
    <circle cx="566" cy="630" r="78" fill="#FFB81C" />
    <g transform="translate(168 524) scale(.98 .82)">
      <path d="M-200 300C40 262 150 160 214 92q14-14 26 0l14-6q12-6 22 6c70 82 190 176 420 208z" fill="#A9C2FC" />
      <path d="M214 92q14-14 26 0l14-6q12-6 22 6l26 30-22-8-14 16-18-20-20 18-14-14-26 10z" fill="#FFFFFF" />
    </g>
    <path d="M-900 780V740C-500 690-200 700 60 712S420 750 700 728s560 20 800 4 600-30 900 10v60z" fill="#93B1F8" />
    <rect x="-900" y="763" width="3300" height="600" fill="#7F9FF0" />
    <Cloud className={styles.cloud} x={505} y={262} scale={0.6} />
    <Cloud className={`${styles.cloud} ${styles.slowCloud}`} x={1310} y={330} scale={0.55} fill="#E6EEFF" />
  </svg>
);

/** Kucing dan kopi di tepi jalan. */
export const CafeCat = () => (
  <svg className={styles.cat} viewBox="0 0 520 190" aria-hidden="true">
    <ellipse cx="190" cy="176" rx="170" ry="9" fill="#6687DE" />
    <path d="M92 104h70v9H92zM100 113h8l-6 62h-7zM146 113h8l5 62h-7z" fill={INK} />
    <g transform="translate(26 0)">
      <path d="M176 78h132v10H176zM238 88h9v80h-9zM212 168h61v8h-61z" fill={INK} />
      <path d="M206 58h34v8a12 12 0 0 1-12 12h-10a12 12 0 0 1-12-12z" fill="#FFFFFF" />
      <path d="M240 61h5a5 5 0 0 1 0 10h-7" fill="none" stroke="#FFFFFF" strokeWidth="4" />
      <path className={styles.steam} d="M217 48q-6-7 0-14t0-14M230 48q-6-7 0-14t0-14" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
    </g>
    <g fill="#F26B3A">
      <path className={styles.tail} d="M143 100c22 0 24-16 18-26-3-6 5-10 9-3 9 18 0 37-22 37z" />
      <path d="M98 104c-3-22 4-34 12-40-5-8-5-16-3-27l9 8q7-2 14 0l9-8c2 12 1 20-4 27 12 7 17 22 16 40z" />
    </g>
    <path d="M116 53h.1M129 53h.1" stroke={INK} strokeWidth="5" strokeLinecap="round" />
    <path d="M119 104V84M130 104V84" stroke="#B9420F" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

/** Enam baris menunggu di bagian penutup. */
export const WaitingRows = () => (
  <svg className={styles.waiting} viewBox="0 0 800 170" aria-hidden="true">
    {Object.entries(rowColors).map(([name, color], index) => (
      <g key={name} transform={`translate(${index * 132 + 101} ${81 - (index % 2) * 8})`}>
        <g className={rowStyles.idle} style={{ animationDelay: `${-index * 0.45}s` }}>
          <RowCharacter unit={34} length={3.2} color={color} legs glasses={name === "purple" ? "on" : undefined} />
        </g>
      </g>
    ))}
  </svg>
);
