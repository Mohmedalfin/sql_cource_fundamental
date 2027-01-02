/** Titik langkah sesuai urutan database mengerjakan query, dengan tombol maju dan mundur. */
import { useEffect, type CSSProperties } from "react";
import type { StepKind, Trace, TraceRow } from "@/engine/trace/types";
import { nounOfTable } from "@/stage/join";
import { isSole, stopsOf } from "@/stage/process";
import styles from "./step-bar.module.css";

const stepLabels: Partial<Record<StepKind, string>> = { scan: "FROM", filter: "WHERE", group: "GROUP BY", having: "HAVING", project: "SELECT", sort: "ORDER BY", limit: "LIMIT" };

/** Nama perintahnya. Tanpa GROUP BY, menghitung tidak punya perintah sendiri. Kalau JOIN-nya beberapa, disebut juga tabelnya. */
export function labelOf({ steps }: Trace, index: number): string {
  const step = steps[index]!;
  if (isSole(step)) return "Hitung";
  if (step.kind !== "join") return stepLabels[step.kind] ?? step.kind;
  const name = step.join!.kind === "inner" ? "JOIN" : `${step.join!.kind.toUpperCase()} JOIN`;
  const arriving = steps.filter(({ kind }) => kind === "join").length > 1 ? steps[index - 1]!.rowsOut[0] : undefined;
  return arriving ? `${name} ${shortNameOf(arriving)}` : name;
}

/** Nama pendek tabelnya di query, atau sebutan barisnya kalau tidak diberi nama pendek. */
function shortNameOf({ key, sources }: TraceRow): string {
  const [alias, table] = [key.slice(0, key.lastIndexOf(":")), sources[0]!.table];
  return alias === table ? nounOfTable(table) : alias;
}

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
  const stops = stopsOf(trace);
  const at = stops.indexOf(current);
  const last = stops.length - 1;
  const [before, after] = [stops[at - 1], stops[at + 1]];

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const typing = event.target instanceof Element && event.target.closest("input, textarea, [contenteditable]");
      if (typing || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      if (event.key === "ArrowLeft" && before !== undefined) onStep(before, false);
      if (event.key === "ArrowRight" && after !== undefined) onStep(after, true);
      if (event.key === "r") onReplay();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [before, after, onStep, onReplay]);

  return (
    <div role="group" aria-label="Langkah query" className={styles.bar} style={{ "--count": stops.length } as CSSProperties}>
      <Arrow label="Langkah sebelumnya" path="M11 3 5 9l6 6" off={before === undefined} onClick={() => onStep(before!, false)} />
      <ol className={styles.steps} data-many={stops.length > 3 || undefined} data-crowded={stops.length > 4 || undefined} style={{ "--done": last ? at / last : 1 } as CSSProperties}>
        {stops.map((index) => (
          <li key={index}>
            <button
              type="button"
              aria-current={index === current ? "step" : undefined}
              data-done={index < current || undefined}
              onClick={() => onStep(index, true)}
            >
              {labelOf(trace, index)}
            </button>
          </li>
        ))}
      </ol>
      <Arrow label="Langkah berikutnya" path="m7 3 6 6-6 6" off={after === undefined} onClick={() => onStep(after!, true)} />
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
