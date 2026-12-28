"use client";

/** Memutar Trace: posisi tiap benda dari layout.ts, perpindahannya oleh Motion. */
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Trace } from "../engine/trace/types";
import { layoutScene, type Chip, type Header, type Scene, type Seg } from "./layout";
import { metricsFor } from "./metrics";

const EASE = [0.3, 0, 0.15, 1] as const;

type Props = {
  trace: Trace;
  index: number;
  /** Langkah sebelumnya, tempat benda-benda berangkat. Null saat pertama dibuka. */
  origin: number | null;
  /** Naik setiap kali langkah diulang. */
  replay: number;
  keep?: string[];
  watch?: string[];
  label: string;
};

export function Stage({ trace, index, origin, replay, keep, watch, label }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(760);
  const still = useReducedMotion();

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry!.contentRect.width)));
    observer.observe(frame.current!);
    return () => observer.disconnect();
  }, []);

  const scenes = useMemo(
    () => trace.steps.map((_, i) => layoutScene(trace, i, { width, keep, watch })),
    [trace, width, keep, watch],
  );
  const scene = scenes[index]!;
  const height = Math.max(...scenes.map((item) => item.height));
  const start = useMemo(() => (origin === null ? null : startPoints(scene, scenes[origin]!)), [scene, scenes, origin]);
  const metrics = metricsFor(width);

  const timing = (delay: number, duration = 0.5) =>
    still ? { duration: 0 } : { duration, delay, ease: EASE };

  return (
    <>
      <div
        ref={frame}
        role="group"
        aria-label={label}
        tabIndex={0}
        className="overflow-x-auto overscroll-x-contain rounded-xl bg-night"
      >
        <div key={replay} className="relative font-mono" style={{ width: scene.width, height }}>
          <svg aria-hidden className="absolute inset-0" width={scene.width} height={height}>
            <AnimatePresence initial={origin !== null}>
              {scene.lines.map((line) => (
                <motion.path
                  key={`${index}:${line.id}`}
                  d={line.d}
                  fill="none"
                  strokeWidth={line.tone === "problem" ? 2.25 : 1.75}
                  className={line.tone === "problem" ? "stroke-bad-night" : "stroke-look-night"}
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: still ? 0 : 0.15 } }}
                  transition={timing(line.delay, 0.4)}
                />
              ))}
            </AnimatePresence>
          </svg>

          <AnimatePresence initial={origin !== null}>
            {scene.trays.map((tray) => (
              <motion.div
                key={tray.id}
                className="absolute left-0 top-0 rounded-lg border border-haze/40 bg-tray"
                style={{ x: tray.x, y: tray.y, width: tray.w, height: tray.h }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: still ? 0 : 0.15 } }}
                transition={timing(0, 0.3)}
              >
                <span className="block truncate px-2.5 pt-1 font-sans font-semibold text-paper" style={{ fontSize: metrics.font }}>
                  {tray.label}
                </span>
              </motion.div>
            ))}
            {scene.headers.map((header) => (
              <HeaderView
                key={header.id}
                header={header}
                start={start?.headers.get(header.id)}
                size={metrics}
                transition={timing(0)}
                still={Boolean(still)}
              />
            ))}
            {scene.segs.map((seg) => (
              <SegView
                key={seg.id}
                seg={seg}
                start={start?.segs.get(seg.id)}
                size={metrics}
                transition={timing(seg.delay)}
                still={Boolean(still)}
              />
            ))}
            {scene.chips.map((chip) => (
              <ChipView key={`${index}:${chip.id}`} chip={chip} height={metrics.rowH} size={metrics.label} transition={timing(0.8, 0.25)} />
            ))}
          </AnimatePresence>
        </div>
      </div>
      {scene.width > width && (
        <p className="mt-2 text-xs text-muted">Geser panggung ke samping untuk melihat sisanya.</p>
      )}
    </>
  );
}

type Point = { x: number; y: number; w: number };

/** Cari tempat berangkat: bagian yang sama, asalnya, atau (saat mundur) hasilnya. */
function startPoints(scene: Scene, before: Scene) {
  const find = <T extends { id: string; from?: string; x: number; w: number }>(items: T[], item: T) =>
    items.find((other) => other.id === item.id) ??
    items.find((other) => other.id === item.from) ??
    items.find((other) => other.from === item.id);

  const segs = new Map<string, Point>();
  for (const seg of scene.segs) {
    const from = find(before.segs, seg);
    if (from) segs.set(seg.id, { x: from.x, y: from.y, w: from.w });
  }
  const headers = new Map<string, Point>();
  for (const header of scene.headers) {
    const from = find(before.headers, header);
    if (from) headers.set(header.id, { x: from.x, y: 0, w: from.w });
  }
  return { segs, headers };
}

type Size = ReturnType<typeof metricsFor>;
type Timing = { duration: number; delay?: number; ease?: typeof EASE };

const segTone = {
  normal: "bg-paper text-ink",
  source: "bg-tray text-haze",
  dropped: "bg-night text-drop line-through decoration-drop/70",
  problem: "bg-bad-soft text-bad",
};

function SegView({ seg, start, size, transition, still }: { seg: Seg; start?: Point; size: Size; transition: Timing; still: boolean }) {
  const outlined = seg.tone === "source" || seg.tone === "dropped";
  const appear = seg.enter ?? { x: seg.x, y: seg.y - 14 };
  return (
    <motion.div
      data-seg={seg.id}
      data-tone={seg.tone}
      className={[
        "absolute left-0 top-0 flex items-center overflow-hidden whitespace-nowrap",
        segTone[seg.tone],
        seg.first ? "rounded-l-md" : "border-l [border-left-style:dashed]",
        seg.last ? "rounded-r-md" : "",
        outlined ? `border-y ${seg.first ? "border-l" : ""} ${seg.last ? "border-r" : ""}` : "",
        seg.tone === "problem" ? "border-bad/50 font-semibold" : outlined ? "border-drop/60" : "border-ink/30",
      ].join(" ")}
      style={{ height: seg.h, fontSize: size.font, zIndex: seg.tone === "source" ? 0 : 1 }}
      initial={start ? { x: start.x, y: start.y, width: start.w, opacity: 1 } : { ...appear, width: seg.w, opacity: 0 }}
      animate={{ x: seg.x, y: seg.y, width: seg.w, opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: still ? 0 : 0.12 } }}
      transition={transition}
    >
      {seg.cells.map((cell) => (
        <span
          key={cell.key}
          className={[
            "flex h-full shrink-0 items-center",
            cell.numeric ? "justify-end" : "",
            cell.empty ? "italic opacity-70" : "",
            cell.problem ? "bg-bad-soft font-semibold text-bad" : "",
            cell.active && seg.tone === "normal" ? "bg-look-soft font-semibold text-look" : "",
            cell.active && seg.tone === "source" ? "text-look-night" : "",
          ].join(" ")}
          style={{ width: cell.w, paddingInline: size.pad }}
        >
          {cell.text}
        </span>
      ))}
    </motion.div>
  );
}

function HeaderView({ header, start, size, transition, still }: { header: Header; start?: Point; size: Size; transition: Timing; still: boolean }) {
  const y = size.top - (size.compact ? 36 : 42);
  return (
    <motion.div
      className="absolute left-0 top-0 overflow-hidden whitespace-nowrap"
      style={{ y }}
      initial={start ? { x: start.x, width: start.w, opacity: 1 } : { x: header.x, width: header.w, opacity: 0 }}
      animate={{ x: header.x, width: header.w, opacity: header.dim ? 0.75 : 1 }}
      exit={{ opacity: 0, transition: { duration: still ? 0 : 0.12 } }}
      transition={transition}
    >
      <div className="font-semibold text-paper" style={{ fontSize: size.title }}>
        {header.title}
        {header.alias && <span className="font-normal text-haze"> {header.alias}</span>}
      </div>
      <div className="flex text-haze" style={{ fontSize: size.label }}>
        {header.columns.map((column) => (
          <span
            key={column.key}
            className={`shrink-0 ${column.numeric ? "text-right" : ""} ${column.active ? "text-look-night" : ""}`}
            style={{ width: column.w, paddingInline: size.pad }}
          >
            {column.label}
          </span>
        ))}
      </div>
    </motion.div>
  );
}

const chipTone = { normal: "text-haze", source: "text-haze", dropped: "text-drop", problem: "text-bad-night font-semibold" };

function ChipView({ chip, height, size, transition }: { chip: Chip; height: number; size: number; transition: Timing }) {
  return (
    <motion.div
      className={`absolute left-0 top-0 flex items-center gap-1 whitespace-nowrap font-sans ${chipTone[chip.tone]}`}
      style={{ x: chip.x, y: chip.y, height, fontSize: size }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0 } }}
      transition={transition}
    >
      <svg aria-hidden width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5">
        {chip.tone === "dropped" ? <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" /> : <path d="M4.5 4.5h6v6h-6zM7.5 1.5h-6v6" />}
      </svg>
      {chip.text}
    </motion.div>
  );
}
