import type { Line, Scene, SceneContext, Seg, Tray } from "../layout";
import { partsOf } from "../read";
import { curve, gapFor, headersOf, heightFor, repeatedParts, resultBlock, resultProblem, rowSegs, tableBlock } from "./block";

/** Baris masuk ke wadah kelompoknya, lalu tiap wadah menghasilkan satu baris ringkasan. */
export function groupScene(context: SceneContext): Scene {
  const { trace, index, metrics, tables, problems } = context;
  const step = trace.steps[index]!;
  const present = new Set(step.rowsIn.flatMap((row) => partsOf(row.key).map(({ alias }) => alias)));
  const scans = trace.steps.slice(0, index).filter((item) => item.kind === "scan").length;
  const aliases = tables.slice(0, scans).map((table) => table.alias);

  const pad = metrics.pad;
  const labelH = metrics.compact ? 22 : 28;
  const members = tableBlock(context, aliases, step.rowsIn);
  const summary = resultBlock(context, "satu baris per kelompok", step.rowsOut, "g");
  const trayW = members.w + pad * 2;
  const gap = gapFor(metrics, trayW + summary.w);
  const summaryX = metrics.edge + trayW + gap;

  const byKey = new Map(step.rowsIn.map((row) => [row.key, row]));
  const segs: Seg[] = [];
  const trays: Tray[] = [];
  const lines: Line[] = [];
  let y = metrics.top;

  step.groups!.forEach((group, g) => {
    const copies = repeatedParts(group.members.map((key) => ({ key })));
    const inner = Math.max(1, group.members.length) * (metrics.rowH + metrics.rowGap) - metrics.rowGap;
    const h = labelH + inner + pad;
    trays.push({ id: `tray:${group.key}`, x: metrics.edge, y, w: trayW, h, label: group.label });

    group.members.forEach((key, n) => {
      segs.push(
        ...rowSegs(metrics, members, byKey.get(key)!, {
          x: metrics.edge + pad,
          y: y + labelH + n * (metrics.rowH + metrics.rowGap),
          tone: (alias) => (problems.has(key) && copies.get(key)!.has(alias) ? "problem" : "normal"),
          delay: () => Math.min(n * 0.04, 0.2),
        }),
      );
    });

    const summaryY = y + h / 2 - metrics.rowH / 2;
    const result = step.rowsOut[g]!;
    const { tone, problemCells } = resultProblem(context, result);
    segs.push(
      ...rowSegs(metrics, summary, result, {
        tone: () => tone, problemCells,
        x: summaryX, y: summaryY,
        enter: { x: metrics.edge + trayW - summary.w / 2, y: summaryY },
        delay: () => 0.6,
      }),
    );
    lines.push({
      id: `line:${group.key}`,
      d: curve(metrics.edge + trayW, y + h / 2, summaryX, y + h / 2),
      tone: "match",
      delay: 0.5,
    });
    y += h + metrics.rowGap * 2;
  });

  return {
    segs, trays, lines, chips: [],
    headers: [
      ...(present.size ? headersOf(members, metrics.edge + pad) : []),
      ...headersOf(summary, summaryX),
    ],
    width: summaryX + summary.w + metrics.edge,
    height: Math.max(heightFor(metrics, 1), y + metrics.bottom),
  };
}
