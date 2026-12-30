"use client";

/** Pulau tabel, gerbang WHERE, kolam, dan pulau hasil, dengan baris yang berjalan di antaranya. */
import type { ReactNode } from "react";
import { formatValue } from "@/stage/read";
import { ROW_WIDTH, RowCharacter, rowStyles } from "@/components/iso/row-character";
import { INK, lampColors, land, WHITE } from "@/components/iso/colors";
import { Box, Cloud, Island, Pool, Slot, Tree } from "@/components/iso/shapes";
import { COS, SIN, type Point } from "@/components/iso/space";
import type { MenuRow } from "./data";
import { rowPosition, type ParadeFrame, type Place, type World } from "./filter";
import { sceneryStyles } from "@/components/scenery";
import styles from "./landing.module.css";

const order: Record<Place, number> = { table: 10, gate: 16, result: 40, pool: 50 };

type Props = { world: World; menu: MenuRow[]; frame: ParadeFrame; rest: Place[]; condition: string; className?: string };

export function FilterWorld({ world, menu, frame, rest, condition, className = "" }: Props) {
  const { unit: u, space, length: L, labels } = world;
  const count = (place: Place) => frame.places.slice(0, world.rows).filter((item) => item === place).length;

  return (
    <div className={`${styles.scene} ${className}`} style={{ width: world.width, height: world.height }} aria-hidden="true">
      <Layer world={world} level={1}><Ground world={world} /></Layer>
      <Layer world={world} level={8}><Post world={world} y={-0.75} /></Layer>
      <Layer world={world} level={30}>
        <Post world={world} y={L + 0.15} />
        <Box space={space} at={[world.gate - 0.08, -0.85, 2.95]} size={[0.71, L + 1.7, 0.85]} colors={land.gateTop} radius={u * 0.12} />
        <text
          transform={space.onFront([world.gate + 0.63, L + 0.85, 3.8])}
          x={((L + 1.7) * u) / 2}
          y={0.58 * u}
          textAnchor="middle"
          className={styles.code}
          fontSize={(labels ? 0.44 : 0.5) * u}
          fill={WHITE}
        >
          {labels ? condition : "WHERE"}
        </text>
        <g transform={`translate(${space.at([world.gate + 0.27, L / 2, 4.15]).join(" ")}) scale(${u})`}>
          <rect x={-0.42} y={-0.1} width={0.84} height={0.36} rx={0.1} fill={INK} />
          <circle cy={-0.3} r={0.36} fill={lampColors[frame.lamp]} stroke={INK} strokeWidth={0.1} />
          <circle cx={-0.12} cy={-0.42} r={0.09} fill={WHITE} opacity={0.8} />
        </g>
      </Layer>

      {menu.slice(0, world.rows).map((item, row) => {
        const place = frame.places[row] ?? "table";
        const [x, y] = rowPosition(world, row, frame.places, rest);
        const moving = frame.walking === row || place === "gate";
        return (
          <div
            key={item.name}
            data-row={item.name}
            data-place={place}
            className={`${styles.walker} ${moving ? rowStyles.walking : ""}`}
            style={{ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`, zIndex: order[place] + row }}
          >
            <Sprite unit={u} length={L} swimming={place === "pool"}>
              <RowCharacter
                unit={u}
                length={L}
                color={item.color}
                name={labels ? item.name : undefined}
                price={formatValue("harga", item.price)}
                legs
                glasses="ready"
              />
            </Sprite>
          </div>
        );
      })}

      <Pill world={world} at={[1.2, -0.6, labels ? 1.5 : 2.1]} dx={labels ? 0 : 4} dy={-4}>
        <span className={styles.code}>menu</span>
      </Pill>
      <Pill world={world} at={[world.end, L, -1.6]} dx={-u * 0.6} dy={u * 0.55}>hasil: {count("result")} baris</Pill>
      <Pill world={world} at={[world.pool.x + world.pool.width / 2, world.pool.y + L, -1.5]} dx={u * 0.4} dy={u * (labels ? 1.1 : 1.35)}>
        terbuang: {count("pool")}
      </Pill>
    </div>
  );
}

const Layer = ({ world, level, children }: { world: World; level: number; children: ReactNode }) => (
  <svg className={styles.layer} width={world.width} height={world.height} style={{ zIndex: level }}>
    {children}
  </svg>
);

/** Bingkai SVG untuk satu baris, dengan titik nol baris di titik nol pembungkusnya. */
function Sprite({ unit: u, length, swimming, children }: { unit: number; length: number; swimming: boolean; children: ReactNode }) {
  const pad = 0.2 * u;
  const left = pad + length * COS * u;
  const top = pad + 1.47 * u;
  const width = (length + ROW_WIDTH) * COS * u + 2 * pad;
  const height = (length + ROW_WIDTH) * SIN * u + 1.47 * u + 2 * pad;
  return (
    <svg
      className={`${styles.sprite} ${swimming ? rowStyles.swimming : ""}`}
      viewBox={[-left, -top, width, height].map((value) => value.toFixed(1)).join(" ")}
      style={{ left: -left, top: -top, width, height }}
    >
      {children}
    </svg>
  );
}

const Post = ({ world, y }: { world: World; y: number }) => (
  <Box space={world.space} at={[world.gate, y, -0.1]} size={[0.55, 0.6, 3.1]} colors={land.gate} radius={world.unit * 0.1} />
);

function Ground({ world }: { world: World }) {
  const { unit: u, space, length: L, tableEnd, result, end, rows, gap, pool } = world;
  const [x0, y0] = world.origin;
  const bridge = { from: tableEnd + 0.15, width: result - tableEnd - 0.2 };
  return (
    <>
      <Cloud className={`${sceneryStyles.cloud} ${styles.cloud}`} x={x0 - (L + 2) * COS * u} y={y0 + (L + 1) * SIN * u + u * 0.5} scale={u / 30} />
      <Cloud className={`${sceneryStyles.cloud} ${styles.cloud}`} x={x0 + end * COS * u - u * 3.2} y={y0 + (end + L) * SIN * u + u * 0.6} scale={u / 26} />
      <Island space={space} at={[-0.25, -0.45]} size={[tableEnd + 0.3, L + 0.9]} />
      <Box space={space} at={[bridge.from, 0.3, -0.6]} size={[bridge.width, L - 0.6, 0.5]} colors={land.bridge} radius={u * 0.2} />
      {[1, 2, 3, 4, 5, 6].map((plank) => {
        const x = bridge.from + (bridge.width * plank) / 7;
        const ends: Point[] = [[x, 0.35, -0.1], [x, L - 0.35, -0.1]];
        return <polyline key={plank} points={space.points(ends)} stroke={land.bridge[1]} strokeWidth={u * 0.06} />;
      })}
      <Island space={space} at={[result, -0.45]} size={[end - result - 0.05, L + 0.9]} />
      {[0.3, result + 0.35].flatMap((start) =>
        Array.from({ length: rows }, (_, row) => (
          <Slot key={`${start}:${row}`} space={space} x={start + row * gap} y={0.05} length={L - 0.1} />
        )),
      )}
      <Pool space={space} at={[pool.x, pool.y]} size={[pool.width, L + 0.55]} />
      {world.labels && (
        <>
          <Tree space={space} x={end - 0.25} y={-0.3} />
          <Tree space={space} x={end - 1.1} y={-0.42} scale={0.7} />
        </>
      )}
    </>
  );
}

function Pill({ world, at, dx, dy, children }: { world: World; at: Point; dx: number; dy: number; children: ReactNode }) {
  const [x, y] = world.space.at(at);
  return <div className={styles.pill} style={{ left: Math.round(x + dx), top: Math.round(y + dy) }}>{children}</div>;
}
