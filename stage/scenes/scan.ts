import type { Scene, SceneContext } from "../layout";
import { workingRows } from "../read";
import { gapFor, headersOf, heightFor, rowSegs, rowY, tableBlock } from "./block";

/** Tabel baru muncul. Baris yang sudah dipegang query tetap di kiri. */
export function scanScene(context: SceneContext): Scene {
  const { trace, index, metrics, tables } = context;
  const added = tables[trace.steps.slice(0, index + 1).filter((step) => step.kind === "scan").length - 1]!;
  const known = tables.slice(0, tables.indexOf(added)).map((table) => table.alias);
  const held = known.length ? workingRows(trace, index) : [];
  const rows = trace.steps[index]!.rowsOut;

  const right = tableBlock(context, [added.alias], rows);
  const left = known.length ? tableBlock(context, known, held) : null;
  const gap = left ? gapFor(metrics, left.w + right.w) : 0;
  const rightX = metrics.edge + (left ? left.w + gap : 0);

  return {
    segs: [
      ...(left ? held.flatMap((row, n) => rowSegs(metrics, left, row, { x: metrics.edge, y: rowY(metrics, n) })) : []),
      ...rows.flatMap((row, n) =>
        rowSegs(metrics, right, row, { x: rightX, y: rowY(metrics, n), delay: () => Math.min(n * 0.05, 0.4) }),
      ),
    ],
    headers: [...(left ? headersOf(left, metrics.edge) : []), ...headersOf(right, rightX)],
    lines: [], trays: [], chips: [],
    width: rightX + right.w + metrics.edge,
    height: heightFor(metrics, Math.max(rows.length, held.length)),
  };
}
