import { Cloud } from "@/components/iso/shapes";
import { Moon, Mountain, sceneryStyles, Stars, Sun } from "@/components/scenery";
import styles from "./lesson-frame.module.css";

/** Latar layar pelajaran. Bukit menempel di bawah; awan di atas, di luar daerah tabel. */
export const LessonSky = ({ peak = true }: { peak?: boolean }) => (
  <>
    <svg className={styles.hills} viewBox="0 0 1440 1000" width="1440" height="1000" aria-hidden="true">
      {peak && (
        <g className={styles.peak}>
          <Sun x={636} y={838} r={62} />
          <Mountain x={330} y={700} />
        </g>
      )}
      <path d="M-900 920V880C-500 830-200 840 60 852S420 890 700 868s560 20 800 4 600-30 900 10v60z" fill="var(--sky-hill)" />
      <rect x="-900" y="903" width="3300" height="97" fill="var(--sky-ground)" />
    </svg>
    <svg className={styles.clouds} width="330" height="44" aria-hidden="true">
      <Stars at={[[114, 12, 0.8], [140, 36, 0.4], [226, 34, 0.7], [236, 10, 0.4]]} />
      <Moon x={184} y={22} r={14} />
      <Cloud className={sceneryStyles.cloud} x={20} y={18} scale={0.5} />
      <Cloud className={`${sceneryStyles.cloud} ${sceneryStyles.slowCloud}`} x={250} y={14} scale={0.42} fill="var(--sky-cloud-soft)" />
    </svg>
  </>
);
