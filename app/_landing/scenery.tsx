/** Latar bagian atas dan barisan penutup landing page. */
import { RowCharacter, rowStyles } from "../_iso/row-character";
import { rowColors } from "../_iso/colors";
import { Cloud } from "../_iso/shapes";
import { Mountain, sceneryStyles } from "../_ui/scenery";
import styles from "./landing.module.css";

export const Sky = () => (
  <svg className={styles.sky} viewBox="0 0 1440 860" width="1440" height="860" aria-hidden="true">
    <circle cx="566" cy="630" r="78" fill="var(--sky-sun)" />
    <Mountain x={168} y={524} />
    <path d="M-900 780V740C-500 690-200 700 60 712S420 750 700 728s560 20 800 4 600-30 900 10v60z" fill="var(--sky-hill)" />
    <rect x="-900" y="763" width="3300" height="600" fill="var(--sky-ground)" />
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
          <RowCharacter unit={34} length={3.2} color={color} legs glasses={name === "purple" ? "on" : undefined} />
        </g>
      </g>
    ))}
  </svg>
);
