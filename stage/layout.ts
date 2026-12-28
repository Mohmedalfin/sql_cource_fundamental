/** Posisi setiap benda di panggung untuk satu langkah. Fungsi murni: Trace masuk, koordinat keluar. */
import type { Trace } from "../engine/trace/types";
import { groupScene } from "./scenes/group";
import { joinScene } from "./scenes/join";
import { listScene } from "./scenes/list";
import { scanScene } from "./scenes/scan";
import { metricsFor, type Metrics } from "./metrics";
import { mentions, tablesOf, visibleColumns, type Table } from "./read";

export type Tone = "normal" | "source" | "dropped" | "problem";
export type Cell = { key: string; text: string; empty: boolean; w: number; numeric: boolean; active: boolean; problem: boolean };

/** Bagian baris dari satu tabel. Bagian yang menempel membentuk satu baris gabungan. */
export type Seg = {
  id: string;
  /** Bagian di langkah sebelumnya yang menjadi asalnya. */
  from?: string;
  /** Titik muncul kalau tidak berasal dari bagian lain. */
  enter?: { x: number; y: number };
  x: number; y: number; w: number; h: number;
  cells: Cell[];
  tone: Tone;
  first: boolean;
  last: boolean;
  delay: number;
};
export type Header = {
  id: string; from?: string; x: number; w: number; title: string; alias?: string;
  columns: { key: string; label: string; w: number; numeric: boolean; active: boolean }[];
  dim: boolean;
};
export type Line = { id: string; d: string; tone: "match" | "problem"; delay: number };
export type Tray = { id: string; x: number; y: number; w: number; h: number; label: string };
export type Chip = { id: string; x: number; y: number; text: string; tone: Tone };

export type Scene = {
  segs: Seg[]; headers: Header[]; lines: Line[]; trays: Tray[]; chips: Chip[];
  width: number; height: number;
};

export type SceneOptions = {
  width: number;
  keep?: string[];
  /** Kolom yang nilainya diikuti. Pada baris hasil bermasalah, hanya kolom ini yang ditandai. */
  watch?: string[];
};

export type SceneContext = {
  trace: Trace;
  index: number;
  metrics: Metrics;
  tables: Table[];
  columns: (alias: string) => string[];
  active: (alias: string, column: string) => boolean;
  problems: Set<string>;
  watch: string[];
};

export function layoutScene(trace: Trace, index: number, options: SceneOptions): Scene {
  const step = trace.steps[index]!;
  const tables = tablesOf(trace);
  const range = trace.sql.slice(...step.sqlRange);
  const context: SceneContext = {
    trace,
    index,
    metrics: metricsFor(options.width),
    tables,
    columns: (alias) => visibleColumns(trace, index, tables.find((t) => t.alias === alias)!, options.keep ?? []),
    active: (alias, column) =>
      ["join", "filter", "group"].includes(step.kind) && mentions(range, alias, column),
    problems: new Set(step.issues.flatMap((issue) => issue.rows)),
    watch: options.watch ?? [],
  };

  if (step.kind === "scan") return centered(scanScene(context), options.width);
  if (step.kind === "join") return centered(joinScene(context), options.width);
  if (step.kind === "group") return centered(groupScene(context), options.width);
  return centered(listScene(context), options.width);
}

/** Geser isi ke tengah; kalau lebih lebar dari panggung, panggung yang digeser user. */
function centered(scene: Scene, width: number): Scene {
  const shift = Math.max(0, (width - scene.width) / 2);
  const move = <T extends { x: number }>(items: T[]) => items.map((item) => ({ ...item, x: item.x + shift }));
  return {
    ...scene,
    segs: move(scene.segs).map((seg) =>
      seg.enter ? { ...seg, enter: { ...seg.enter, x: seg.enter.x + shift } } : seg,
    ),
    headers: move(scene.headers),
    trays: move(scene.trays),
    chips: move(scene.chips),
    lines: scene.lines.map((line) => ({
      ...line,
      d: line.d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${Number(x) + shift},${y}`),
    })),
    width: Math.max(width, scene.width),
  };
}
