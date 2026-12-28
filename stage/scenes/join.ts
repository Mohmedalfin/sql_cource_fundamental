import type { Chip, Line, Scene, SceneContext, Seg } from "../layout";
import { joinSides } from "../read";
import { curve, gapFor, headersOf, heightFor, repeatedParts, rowSegs, rowY, tableBlock } from "./block";

/**
 * Baris kiri tinggal di tempat sebagai asal. Salinannya terbang dan menempel ke
 * tiap baris kanan yang cocok, jadi baris yang tergandakan terlihat keluar dari
 * satu tempat yang sama.
 */
export function joinScene(context: SceneContext): Scene {
  const { trace, index, metrics, tables, problems } = context;
  const step = trace.steps[index]!;
  const { left, right, leftOf } = joinSides(trace, index);
  const joins = trace.steps.slice(0, index + 1).filter((item) => item.kind === "join").length;
  const aliases = tables.slice(0, joins + 1).map((table) => table.alias);
  const known = aliases.slice(0, -1);
  const added = aliases.at(-1)!;

  const rows = step.rowsOut;
  const lostKeys = new Set(step.dropped.map((item) => item.key));
  const lostRight = right.filter((row) => lostKeys.has(row.key));

  const source = tableBlock(context, known, left);
  const result = tableBlock(context, aliases, [...rows, ...lostRight]);
  const copies = repeatedParts(rows);
  const copiedLeft = (key: string) => known.every((alias) => copies.get(key)!.has(alias) || !key.includes(`${alias}:`));
  const chipSpace = rows.some((row) => copiedLeft(row.key)) || lostRight.length ? metrics.chip : 0;

  const gap = gapFor(metrics, source.w + result.w + chipSpace);
  const resultX = metrics.edge + source.w + gap;
  const addedX = resultX + result.w - result.parts.at(-1)!.w;
  const middle = (y: number) => y + metrics.rowH / 2;
  const stagger = Math.min(0.08, 0.35 / Math.max(1, rows.length));

  const segs: Seg[] = [];
  const lines: Line[] = [];
  const chips: Chip[] = [];
  const leftY = new Map(left.map((row, n) => [row.key, rowY(metrics, n)]));

  for (const row of left) {
    segs.push(
      ...rowSegs(metrics, source, row, {
        x: metrics.edge, y: leftY.get(row.key)!, prefix: "src:",
        from: (alias) => `${row.key}#${alias}`,
        tone: () => (lostKeys.has(row.key) ? "dropped" : "source"),
      }),
    );
  }

  const timesUsed = new Map<string, number>();
  rows.forEach((row, n) => {
    const origin = leftOf(row);
    const y = rowY(metrics, n);
    const problem = problems.has(row.key);
    const rightKey = origin ? row.key.slice(origin.key.length + 1) : "";
    segs.push(
      ...rowSegs(metrics, result, row, {
        x: resultX, y,
        from: (alias) => (alias === added ? rightKey && `${rightKey}#${added}` : `${origin?.key}#${alias}`),
        tone: (alias) => (problem && copies.get(row.key)!.has(alias) ? "problem" : "normal"),
        delay: (alias) => (alias === added ? 0 : 0.3 + n * stagger),
      }),
    );
    if (!origin) return;
    lines.push({
      id: `line:${row.key}`,
      d: curve(metrics.edge + source.w, middle(leftY.get(origin.key)!), resultX, middle(y)),
      tone: problem ? "problem" : "match",
      delay: 0.1 + n * stagger,
    });
    const nth = (timesUsed.get(origin.key) ?? 0) + 1;
    timesUsed.set(origin.key, nth);
    if (nth > 1) {
      chips.push({ id: `chip:${row.key}`, x: resultX + result.w + 8, y, text: `salinan ke-${nth}`, tone: problem ? "problem" : "normal" });
    }
  });

  const addedBlock = { parts: result.parts.slice(-1), w: result.parts.at(-1)!.w };
  lostRight.forEach((row, n) => {
    const y = rowY(metrics, rows.length + n);
    segs.push(...rowSegs(metrics, addedBlock, row, { x: addedX, y, tone: () => "dropped", from: (alias) => `${row.key}#${alias}` }));
    chips.push({ id: `chip:${row.key}`, x: resultX + result.w + 8, y, text: metrics.compact ? "tak cocok" : "tidak cocok", tone: "dropped" });
  });

  return {
    segs, lines, chips, trays: [],
    headers: [...headersOf(source, metrics.edge, { prefix: "src:", dim: true }), ...headersOf(result, resultX)],
    width: resultX + result.w + (chipSpace ? chipSpace + 8 : 0) + metrics.edge,
    height: heightFor(metrics, Math.max(left.length, rows.length + lostRight.length)),
  };
}
