import type { Chip, Scene, SceneContext } from "../layout";
import { partsOf } from "../read";
import { headersOf, heightFor, resultBlock, resultProblem, rowSegs, rowY, tableBlock } from "./block";

/** Satu tabel saja: dipakai SELECT, WHERE, ORDER BY, dan LIMIT. Baris terbuang turun ke bawah. */
export function listScene(context: SceneContext): Scene {
  const { trace, index, metrics, tables } = context;
  const step = trace.steps[index]!;
  const lostKeys = new Set(step.dropped.map((item) => item.key));
  const lost = step.rowsIn.filter((row) => lostKeys.has(row.key));
  const rows = [...step.rowsOut, ...lost];
  const scans = trace.steps.slice(0, index).filter((item) => item.kind === "scan").length;

  const fromTables = step.kind === "filter";
  const grouped = trace.steps.some((item) => item.kind === "group");
  const block = fromTables
    ? tableBlock(context, tables.slice(0, scans).map((table) => table.alias), rows)
    : resultBlock(context, "hasil query", rows, grouped ? "g" : "out");

  const chips: Chip[] = [];
  const segs = rows.flatMap((row, n) => {
    const dropped = step.dropped.find((item) => item.key === row.key);
    const y = rowY(metrics, n);
    if (dropped) {
      const text = { false: "salah", unknown: "tak diketahui", no_match: "tidak cocok", cut: "terpotong" }[dropped.reason];
      chips.push({ id: `chip:${row.key}`, x: metrics.edge + block.w + 8, y, text, tone: "dropped" });
    }
    const { tone, problemCells } = resultProblem(context, row);
    return rowSegs(metrics, block, row, {
      x: metrics.edge, y,
      from: (alias) => (alias === "out" ? `${row.key}#${partsOf(row.key)[0]!.alias}` : undefined),
      tone: () => (dropped ? "dropped" : tone),
      problemCells: dropped ? [] : problemCells,
    });
  });

  return {
    segs, chips, lines: [], trays: [],
    headers: headersOf(block, metrics.edge),
    width: metrics.edge * 2 + block.w + (chips.length ? metrics.chip + 8 : 0),
    height: heightFor(metrics, rows.length),
  };
}
