/** Garis antar kunci yang sama, di celah antara dua tabel. Satu satuan ke bawah sama dengan satu baris. */
import type { CSSProperties } from "react";
import type { Line } from "@/stage/join";
import styles from "./join-lines.module.css";

type Props = { lines: Line[]; /** Banyaknya baris yang terlihat. */ visible: number; /** Tempat baris di tabel kiri (0) atau kanan (1). */ placeOf: (side: 0 | 1, row: number) => number };

/** Labelnya di dekat ujung kanan, tempat garisnya sudah terpisah. */
const LABEL_AT = 0.72;
/** Dua label yang lebih dekat dari ini saling menutupi, dalam satuan baris. */
const CLOSEST_LABELS = 0.82;

/** Baris yang tidak terlihat ada di luar tepi, jadi garisnya berhenti di sana dan dibuat putus-putus. */
const clamped = (place: number, visible: number) => Math.max(-0.4, Math.min(visible - 0.6, place));

export function JoinLines({ lines, visible, placeOf }: Props) {
  const drawn = lines.flatMap((line) => {
    const ends = [placeOf(0, line.left), placeOf(1, line.right)] as const;
    const [hiddenLeft, hiddenRight] = ends.map((place) => place < 0 || place >= visible) as [boolean, boolean];
    if (hiddenLeft && hiddenRight) return [];
    return [{ ...line, y: ends.map((place) => clamped(place, visible)) as [number, number], hiddenLeft, hiddenRight }];
  });
  const labels = spread(drawn.filter((line) => line.label !== null || line.kind === "wanted").map((line) => ({
    key: line.key, kind: line.kind, text: line.label ?? "seharusnya", at: line.y[0] + (line.y[1] - line.y[0]) * LABEL_AT,
  })));
  return (
    <div className={styles.gap} aria-hidden="true" style={{ "--visible": visible } as CSSProperties}>
      <svg viewBox={`0 0 100 ${visible}`} preserveAspectRatio="none">
        {[...drawn].sort((a, b) => Number(b.faded) - Number(a.faded)).map(({ key, kind, faded, y: [from, to], hiddenLeft, hiddenRight }) => (
          <g key={key} data-line={kind} data-faded={faded || undefined} data-cut={hiddenLeft || hiddenRight || undefined}>
            <path d={`M0 ${from}C50 ${from} 50 ${to} 100 ${to}`} />
            {/* Garis tanpa panjang dengan ujung bulat menjadi titik, dan tetap bulat walau gambarnya diregangkan. */}
            {!hiddenLeft && <path className={styles.dot} d={`M0 ${from}h0`} />}
            {!hiddenRight && <path className={styles.dot} d={`M100 ${to}h0`} />}
          </g>
        ))}
      </svg>
      {labels.map(({ key, kind, text, at }) => <b key={key} data-line={kind} style={{ "--at": at } as CSSProperties}>{text}</b>)}
    </div>
  );
}

/** Label yang terlalu rapat digeser ke bawah. */
function spread<Label extends { at: number }>(labels: Label[]): Label[] {
  let last = -Infinity;
  return [...labels].sort((a, b) => a.at - b.at).map((label) => {
    last = Math.max(label.at, last + CLOSEST_LABELS);
    return { ...label, at: last };
  });
}
