"use client";

/**
 * Panggung "Hasilmu": baris diuji gerbang WHERE, dan yang terbuang masuk kolam. Letaknya dari stage/process.ts.
 * Hitungan tanpa GROUP BY menaikkan sisanya ke satu nampan (summary-tray.tsx), lalu nampan itu menjadi satu baris hasil.
 * Kalau barisnya tidak muat, yang terlihat mengikuti baris yang diuji dan ukurannya tetap.
 */
import { useRef, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import type { SqlValue } from "../../engine/database";
import { POOL_SEATS, type Gate, type StagedRow, type StageView } from "../../stage/process";
import { Eyes, rowColor } from "./living-table";
import table from "./living-table.module.css";
import styles from "./living-stage.module.css";
import { gateText } from "./condition-text";
import { SeatCells, seated, SeatHeader, seatOf as trayStyle, served, SummaryTray, traySize, trayStage } from "./summary-tray";
import { columnTracks, formatCell } from "./table-rows";
import { useRowWindow } from "./use-row-window";

const PER_LINE = 3;

/** Trace dari mesin selalu berisi teks PostgreSQL atau NULL. */
const valuesOf = (row: StagedRow) => row.cells as SqlValue[];

type Props = {
  label: string;
  /** Langkah yang sedang tampil. Kalau berganti, tabelnya kembali ke baris pertama. */
  step: number;
  view: StageView;
  /** Kolamnya sudah dipakai, jadi yang terbuang bisa dihitung. */
  counting: boolean;
  /** Baris yang diminta tetapi tidak ada di hasil, dengan tempatnya. */
  ghosts: { slot: number; name: string; cells: SqlValue[] }[];
  /** Jawabannya benar, jadi tempat perayaan disiapkan sejak langkah pertama. */
  celebrates: boolean;
  /** Pengganti kolam di langkah terakhir. */
  finish?: ReactNode;
  /** Baris yang alasannya sedang dibaca, dan cara menanyakan baris lain selama WHERE. */
  asked?: string;
  onAsk?: (key: string) => void;
};

export function LivingStage({ label, step, view, counting, ghosts, celebrates, finish, asked, onAsk }: Props) {
  const { columns, rows, slots, pool, gate, tray } = view;
  const troubled = [...rows.filter((row) => row.place === "table" && row.problem).map((row) => row.slot), ...ghosts.map((ghost) => ghost.slot)];
  const focus = gate?.slot ?? (troubled.length > 0 ? Math.min(...troubled) : null);
  const { port, ruler, from, until, onScroll, hold, page } = useRowWindow({ step, focus, asked: asked ?? null, filled: view.filled });
  // Tempat kosong milik baris yang sudah di kolam tidak dihitung.
  const taken = [...rows.filter((row) => row.place === "table"), ...ghosts].map((item) => item.slot);
  const above = taken.filter((slot) => slot < from).length;
  const below = taken.filter((slot) => slot >= until).length;
  const askable = view.askable && onAsk !== undefined;
  const reachable = (row: StagedRow) => (row.place === "pool" ? !row.tucked : row.slot >= from && row.slot < until);
  // Satu perhentian Tab untuk semua baris. Setelah itu pindah dengan panah.
  const stop = asked ?? rows.find(reachable)?.key;
  const floor = useRef<HTMLDivElement>(null);
  const askNext = (event: KeyboardEvent, index: number) => {
    const next = index + (event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0);
    if (next === index || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    if (!rows[next]) return;
    floor.current!.querySelectorAll<HTMLElement>("[data-ask]")[next]!.focus({ preventScroll: true });
    onAsk!(rows[next].key);
  };
  const askTucked = () => {
    const tucked = rows.filter((row) => row.tucked);
    onAsk!(tucked[(tucked.findIndex((row) => row.key === asked) + 1) % tucked.length]!.key);
  };
  const inTable = rows.filter((row) => row.place === "table");
  const named = columns.map((name) => ({ name }));
  const { template, minimum, numeric, tail } = columnTracks(named, [...rows.map(valuesOf), ...ghosts.map((ghost) => ghost.cells)].filter((cells) => cells.length > 0));
  const used = Math.max(0, ...inTable.map((row) => row.slot + 1), ...ghosts.map((ghost) => ghost.slot + 1));
  const size = {
    "--tracks": template,
    "--minimum": `calc(${minimum}ch + ${columns.length - 1} * var(--gap))`,
    "--tail": tail,
    "--slots": Math.max(slots, used, 1),
    "--used": used,
    "--filled": view.filled,
    "--from": from,
    "--lines": pool ? Math.max(1, Math.ceil(pool.capacity / PER_LINE)) : 0,
    ...(tray && traySize(tray)),
  } as CSSProperties;

  return (
    <div className={styles.frame}>
      <div className={`${styles.body} ${pool ? styles.withPool : ""} ${celebrates ? styles.celebrating : ""} ${tray ? trayStage : ""}`} data-phase={tray?.phase} style={size}>
        <div
          ref={port}
          className={`${table.scroller} ${styles.port}`}
          onScroll={onScroll}
          onWheel={hold}
          onTouchMove={hold}
          onKeyDown={hold}
          {...(above + below > 0 && { tabIndex: 0, role: "group", "aria-label": `${label}, bisa digulir` })}
        >
          <div role="table" aria-label={label} className={`${table.table} ${styles.stage}`}>
            {tray?.phase === "seated" ? <SeatHeader tray={tray} /> : (
              <div role="row" className={`${table.cells} ${table.header} ${styles.header}`}>
                {columns.map((name, i) => <span key={i} role="columnheader" className={numeric[i] ? table.number : undefined}>{name}</span>)}
              </div>
            )}
            <div ref={floor} className={styles.floor} role="presentation">
              <div ref={ruler} className={styles.ruler} aria-hidden="true"><div /></div>
              {pool && (
                <div className={`${styles.pool} ${finish ? styles.gone : ""}`} aria-hidden="true">
                  <span>{counting ? `terbuang: ${pool.count}` : "kolam untuk yang tidak lolos"}</span>
                  {askable && <span className={styles.hint}>tekan baris untuk alasannya</span>}
                </div>
              )}
              {ghosts.map((ghost) => (
                <div key={ghost.slot} role="row" data-state="missing" className={`${table.missing} ${styles.ghost}`} style={{ "--slot": ghost.slot } as CSSProperties}>
                  <span role="cell">{ghost.name}</span>
                  <b role="cell">tidak ada di hasilmu</b>
                </div>
              ))}
              {tray && <SummaryTray tray={tray} />}
              {rows.map((row, index) => (
                <Actor key={row.key} row={row} numeric={numeric} tray={tray} done={finish !== undefined} asked={row.key === asked} pointed={row.key === gate?.key && !gate.asking}>
                  {askable && (
                    <span role="cell">
                      <button
                        type="button"
                        data-ask
                        aria-label={`Alasan ${row.name}`}
                        aria-pressed={row.key === asked}
                        tabIndex={row.key === stop ? 0 : -1}
                        className={`${styles.ask} ${reachable(row) ? "" : styles.away}`}
                        onClick={() => onAsk(row.key)}
                        onKeyDown={(event) => askNext(event, index)}
                      />
                    </span>
                  )}
                </Actor>
              ))}
              {pool && pool.more > 0 && !finish && (
                <div
                  className={`${styles.more} ${rows.some((row) => row.tucked && row.problem) ? styles.badMore : ""}`}
                  style={seatOf(POOL_SEATS - 1)}
                  {...(askable ? { role: "row" } : { "aria-hidden": true })}
                >
                  <span role="cell">+{pool.more} lainnya</span>
                  {askable && (
                    <span role="cell">
                      <button type="button" className={styles.ask} aria-label={`Alasan ${pool.more} baris lainnya di kolam, satu per satu`} onClick={askTucked} />
                    </span>
                  )}
                </div>
              )}
              {gate && <GateFrame gate={gate} asked={gate.key === asked} />}
              {finish && <div className={styles.finish}>{finish}</div>}
              {inTable.length === 0 && ghosts.length === 0 && !gate && tray?.phase !== "seated" && <p className={styles.empty}>Tidak ada baris yang tersisa.</p>}
            </div>
          </div>
          <div className={styles.rest} />
        </div>
        {above > 0 && <More direction={-1} count={above} onPage={page} />}
        {below > 0 && <More direction={1} count={below} onPage={page} />}
      </div>
    </div>
  );
}

type MoreProps = { direction: 1 | -1; count: number; noun?: string; onPage: (direction: 1 | -1) => void };

/** Tanda bahwa masih ada baris di atas atau di bawah yang terlihat. */
export const More = ({ direction, count, noun = "baris", onPage }: MoreProps) => (
  <button
    type="button"
    className={`${styles.hidden} ${direction < 0 ? styles.above : styles.below}`}
    onClick={() => onPage(direction)}
  >
    <span aria-hidden="true">{direction < 0 ? "↑" : "↓"}</span> {count} {noun} di {direction < 0 ? "atas" : "bawah"}
  </button>
);

const seatOf = (slot: number) => ({ "--line": Math.floor(slot / PER_LINE), "--seat": slot % PER_LINE }) as CSSProperties;

type ActorProps = { row: StagedRow; numeric: boolean[]; tray: StageView["tray"]; done: boolean; asked: boolean; pointed: boolean; children?: ReactNode };

function Actor({ row, numeric, tray, done, asked, pointed, children }: ActorProps) {
  const { place, state, problem, slot } = row;
  const pooled = place === "pool";
  const at = place === "tray" ? tray!.seats.findIndex((seat) => seat.key === row.key) : -1;
  const seat = tray?.seats[at];
  const gone = (done && pooled) || (seat && tray!.phase !== "seated");
  const tag = seat ? null : pooled
    ? problem && "padahal diminta"
    : problem ? "tidak diminta" : state === "passed" ? "lolos" : null;
  const position = seat ? trayStyle(at, seat, row.color, tray!.seating) : pooled ? seatOf(slot) : { "--slot": slot };
  return (
    <div
      role="row"
      aria-hidden={gone || undefined}
      data-place={place}
      data-state={problem ?? state}
      data-asleep={(seat && !seat.used) || undefined}
      className={[
        table.row, styles.actor,
        pooled && styles.swimming, asked && styles.asked, pointed && styles.pointed, row.tucked && styles.gone, seat && seated, tray?.phase === "served" && place === "table" && served, state === "testing" && styles.testing, problem && styles.problem, gone && styles.gone, done && !pooled && table.cheering,
      ].filter(Boolean).join(" ")}
      style={{ ...rowColor(row.color), ...position } as CSSProperties}
    >
      <div className={table.block}>
        <Eyes mood={seat && !seat.used ? "asleep" : problem ? "sad" : pooled ? "cool" : "awake"} />
        {seat ? <SeatCells seat={seat} labelled={tray!.labelled !== null} /> : pooled ? (
          <span role="cell" className={styles.swimmer}>{row.name}</span>
        ) : (
          <div className={table.cells}>
            {valuesOf(row).map((value, i) => (
              <span key={i} role="cell" className={numeric[i] ? table.number : undefined}>
                {value === null ? <i>NULL</i> : formatCell(value, numeric[i] ?? false)}
              </span>
            ))}
          </div>
        )}
      </div>
      {tag && <span role="cell" className={`${styles.tag} ${problem ? styles.badTag : ""}`}>{tag}</span>}
      {children}
    </div>
  );
}

const answers = { true: "ya", false: "tidak", unknown: "tidak diketahui" };

function GateFrame({ gate, asked }: { gate: Gate; asked: boolean }) {
  const question = gate.test ? gateText(gate.test) : "cocok";
  const emptied = !gate.asking && gate.verdict !== "true";
  return (
    <div className={`${styles.gate} ${emptied ? styles.emptied : ""}`} style={{ "--slot": gate.slot } as CSSProperties} aria-hidden="true">
      <b><span>{question}</span><em>?{gate.asking ? "" : ` ${answers[gate.verdict]}`}</em></b>
      {emptied && <span className={asked ? styles.known : undefined}>{gate.name}</span>}
    </div>
  );
}
