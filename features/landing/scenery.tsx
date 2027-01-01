/** Latar bagian atas dan barisan penutup landing page. */
import { RowCharacter, rowStyles } from "@/components/iso/row-character";
import { rowColors } from "@/components/iso/colors";
import { Cloud } from "@/components/iso/shapes";
import { Moon, Mountain, sceneryStyles, Stars, Sun } from "@/components/scenery";
import styles from "./landing.module.css";

/** Letaknya di sela tulisan dan benda, bukan di belakangnya. */
const stars: [number, number, number][] = [
  [420, 262, 0.8], [690, 268, 0.9], [330, 232, 0.4], [700, 350, 0.4], [570, 330, 0.5], [690, 560, 0.8],
  [655, 232, 0.5], [1345, 440, 0.9], [1385, 560, 0.5], [1150, 385, 0.4], [1392, 330, 0.4], [560, 520, 0.5],
];

export const Sky = () => (
  <svg className={styles.sky} viewBox="0 0 1440 860" width="1440" height="860" aria-hidden="true">
    <Stars at={stars} />
    <g className={styles.sun}><Sun x={566} y={630} r={78} /></g>
    <g className={styles.moon}><Moon x={630} y={432} r={46} /></g>
    <Mountain x={168} y={524} />
    <path d="M-900 780V740C-500 690-200 700 60 712S420 750 700 728s560 20 800 4 600-30 900 10v60z" fill="var(--sky-hill)" />
    <rect x="-900" y="763" width="3300" height="1800" fill="var(--sky-ground)" />
    <Cloud className={`${sceneryStyles.cloud} ${styles.cloud}`} x={505} y={262} scale={0.6} />
    <Cloud className={`${sceneryStyles.cloud} ${sceneryStyles.slowCloud} ${styles.cloud}`} x={1310} y={330} scale={0.55} fill="var(--sky-cloud-soft)" />
  </svg>
);

/** Enam baris menunggu di bagian penutup. */
export const WaitingRows = () => (
  <svg className={styles.waiting} viewBox="0 0 800 170" aria-hidden="true">
    {Object.entries(rowColors).map(([name, color], index) => (
      <g key={name} transform={`translate(${index * 132 + 101} ${81 - (index % 2) * 8})`}>
        <g className={rowStyles.idle} style={{ animationDelay: `${-index * 0.45}s` }}>
          <RowCharacter unit={34} length={3.2} color={color} legs sunglasses={name === "purple"} />
        </g>
      </g>
    ))}
  </svg>
);
