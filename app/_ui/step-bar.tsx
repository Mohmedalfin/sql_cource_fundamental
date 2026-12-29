/** Titik langkah sesuai urutan database mengerjakan query, dengan tombol maju dan mundur. */
import type { CSSProperties } from "react";
import type { StepKind, Trace } from "../../engine/trace/types";
import styles from "./step-bar.module.css";

const labels: Partial<Record<StepKind, string>> = { scan: "FROM", filter: "WHERE", project: "SELECT", sort: "ORDER BY", limit: "LIMIT" };

export function StepBar({ trace, current, onStep }: { trace: Trace; current: number; onStep: (step: number, replay: boolean) => void }) {
  const last = trace.steps.length - 1;
  return (
    <div role="group" aria-label="Langkah query" className={styles.bar} style={{ "--count": trace.steps.length } as CSSProperties}>
      <Arrow label="Langkah sebelumnya" path="M11 3 5 9l6 6" off={current === 0} onClick={() => onStep(current - 1, false)} />
      <ol className={styles.steps} style={{ "--done": last ? current / last : 1 } as CSSProperties}>
        {trace.steps.map((step, index) => (
          <li key={step.id}>
            <button
              type="button"
              aria-current={index === current ? "step" : undefined}
              data-done={index < current || undefined}
              onClick={() => onStep(index, true)}
            >
              {labels[step.kind] ?? step.kind}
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
