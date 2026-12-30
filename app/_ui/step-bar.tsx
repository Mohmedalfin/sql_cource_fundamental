/** Titik langkah sesuai urutan database mengerjakan query, dengan tombol maju dan mundur. */
import { useEffect, type CSSProperties } from "react";
import type { Step, StepKind, Trace } from "../../engine/trace/types";
import { isSole } from "../../stage/process";
import styles from "./step-bar.module.css";

const stepLabels: Partial<Record<StepKind, string>> = { scan: "FROM", filter: "WHERE", group: "GROUP BY", having: "HAVING", project: "SELECT", sort: "ORDER BY", limit: "LIMIT" };

/** Tanpa GROUP BY, menghitung tidak punya perintah sendiri. */
export const labelOf = (step: Step) => (isSole(step) ? "Hitung" : stepLabels[step.kind] ?? step.kind);

type Props = {
  trace: Trace;
  current: number;
  /** `replay`: putar ulang langkahnya, tidak langsung ke keadaan akhir. */
  onStep: (step: number, replay: boolean) => void;
  /** Dari awal lagi. */
  onReplay: () => void;
};

/** Selain dengan tombolnya, langkah bisa diganti dengan panah kiri dan kanan, dan R untuk mengulang. */
export function StepBar({ trace, current, onStep, onReplay }: Props) {
  const last = trace.steps.length - 1;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const typing = event.target instanceof Element && event.target.closest("input, textarea, [contenteditable]");
      if (typing || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      if (event.key === "ArrowLeft" && current > 0) onStep(current - 1, false);
      if (event.key === "ArrowRight" && current < last) onStep(current + 1, true);
      if (event.key === "r") onReplay();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [current, last, onStep, onReplay]);

  return (
    <div role="group" aria-label="Langkah query" className={styles.bar} style={{ "--count": trace.steps.length } as CSSProperties}>
      <Arrow label="Langkah sebelumnya" path="M11 3 5 9l6 6" off={current === 0} onClick={() => onStep(current - 1, false)} />
      <ol className={styles.steps} data-many={trace.steps.length > 3 || undefined} style={{ "--done": last ? current / last : 1 } as CSSProperties}>
        {trace.steps.map((step, index) => (
          <li key={step.id}>
            <button
              type="button"
              aria-current={index === current ? "step" : undefined}
              data-done={index < current || undefined}
              onClick={() => onStep(index, true)}
            >
              {labelOf(step)}
            </button>
          </li>
        ))}
      </ol>
      <Arrow label="Langkah berikutnya" path="m7 3 6 6-6 6" off={current === last} onClick={() => onStep(current + 1, true)} />
    </div>
  );
}

/** aria-disabled, bukan disabled: fokus keyboard tidak hilang saat sampai di ujung. */
const Arrow = ({ label, path, off, onClick }: { label: string; path: string; off: boolean; onClick: () => void }) => (
  <button type="button" aria-label={label} aria-disabled={off} className={styles.arrow} onClick={off ? undefined : onClick}>
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path d={path} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </button>
);
