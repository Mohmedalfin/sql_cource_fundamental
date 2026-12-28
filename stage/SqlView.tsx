"use client";

/** Query dengan sorotan dua arah: langkah menyalakan teksnya, klik teks membuka langkahnya. */
import type { Trace } from "../engine/trace/types";

type Piece = { text: string; step: number | null; lit: boolean };

function piecesOf(trace: Trace, index: number): Piece[] {
  const { sql, steps } = trace;
  const cuts = [...new Set([0, sql.length, ...steps.flatMap((step) => step.sqlRange)])].sort((a, b) => a - b);
  const covers = (step: number, from: number, to: number) =>
    steps[step]!.sqlRange[0] <= from && steps[step]!.sqlRange[1] >= to;

  return cuts.slice(0, -1).map((from, i) => {
    const to = cuts[i + 1]!;
    // Potongan yang dipakai beberapa langkah membuka yang rentangnya paling sempit.
    const owner = steps
      .map((step, n) => ({ n, size: step.sqlRange[1] - step.sqlRange[0] }))
      .filter(({ n }) => covers(n, from, to))
      .sort((a, b) => a.size - b.size)[0];
    return { text: sql.slice(from, to), step: owner?.n ?? null, lit: covers(index, from, to) };
  });
}

export function SqlView({ trace, index, onSelect }: { trace: Trace; index: number; onSelect: (step: number) => void }) {
  return (
    <pre className="overflow-x-auto rounded-lg border border-line bg-paper p-4 font-mono text-[13px] leading-7">
      <code>
        {piecesOf(trace, index).map((piece, i) =>
          piece.step === null ? (
            piece.text
          ) : (
            <button
              key={i}
              type="button"
              onClick={() => onSelect(piece.step!)}
              className={`cursor-pointer rounded-xs text-left whitespace-pre transition-colors duration-200 ${
                piece.lit ? "bg-look-soft font-semibold text-look" : "text-muted hover:text-ink"
              }`}
            >
              {piece.text}
            </button>
          ),
        )}
      </code>
    </pre>
  );
}
