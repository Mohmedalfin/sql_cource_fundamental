"use client";

/**
 * Panggung "Hasilmu" untuk GROUP BY: baris naik ke nampan kelompoknya, notanya terisi, lalu tiap nampan
 * menjadi satu baris hasil. Letaknya dari stage/trays.ts, ukurannya dihitung CSS.
 */
import type { CSSProperties, ReactNode } from "react";
import type { SqlValue } from "../../engine/database";
import type { TrayView } from "../../stage/trays";
import { More } from "./living-stage";
import stage from "./living-stage.module.css";
import { Eyes, rowColor } from "./living-table";
import table from "./living-table.module.css";
import { columnTracks, formatCell } from "./table-rows";
import styles from "./tray-stage.module.css";
import { useRowWindow } from "./use-row-window";

type Props = {
  label: string;
  /** Langkah yang sedang tampil. Kalau berganti, tampilannya kembali ke atas. */
  step: number;
  view: TrayView;
  /** Baris yang diminta tetapi tidak ada di hasil, dengan tempatnya. */
  ghosts?: { slot: number; name: string }[];
  /** Jawabannya benar, jadi tempat perayaan disiapkan di bawah hasilnya. */
  celebrates?: boolean;
  finish?: ReactNode;
};

const isNumber = (value: unknown) => typeof value === "string" && /^-?\d+(\.\d+)?$/.test(value);
const written = (value: unknown) => formatCell(value as SqlValue, isNumber(value));
const longest = (texts: string[]) => Math.max(0, ...texts.map((text) => text.length));
/** COUNT(*) menjadi COUNT, untuk judul di ponsel. */
const short = (title: string) => title.replace(/\(.*$/, "");

export function TrayStage({ label, step, view, ghosts = [], celebrates = false, finish }: Props) {
  const { phase, by, counts, rows, trays, results, wide, narrow } = view;
  const gathered = phase === "gathered" || phase === "counted";
  const filled = phase === "rows" ? rows.length : gathered ? trays.length : view.filled;
  const troubled = gathered
    ? trays.flatMap((tray, slot) => (tray.problem ? [slot] : []))
    : [...results.filter((row) => row.problem), ...ghosts].map((row) => row.slot);
  const { port, ruler, from, until, onScroll, hold, page } = useRowWindow({
    step, focus: phase !== "rows" && troubled.length > 0 ? Math.min(...troubled) : null, asked: null, filled,
  });
  const [above, below] = [from, Math.max(0, filled - until)];
  const seen = (slot: number) => slot >= from && slot < until;

  const source = tracksOf(view.columns, rows.map((row) => row.cells as SqlValue[]));
  const summary = tracksOf(view.resultColumns, results.map((row) => row.cells as SqlValue[]));
  const labels = trays.map((tray) => (by.length > 0 ? tray.values.map(written).join(" · ") : "semua baris"));
  const notes = counts.map((title, index) => ({ title: title.length, name: short(title).length, value: longest(trays.map((tray) => written(tray.counts[index]))) }));
  const alone = notes.length === 1;
  // Satu hitungan tidak perlu selebar judulnya, karena tidak ada kolom di sebelahnya.
  const columns = notes.map(({ title, value }) => Math.round(alone ? Math.max(84, value * 12 + 26) : Math.max(Math.min(title, 14) * 8.4, value * 11.4) + 15));
  const slim = notes.map(({ name, value }) => Math.round(alone ? Math.max(70, value * 10.2 + 22) : Math.max(name * 7.8, value * 9) + 13));
  const total = (widths: number[]) => widths.reduce((sum, width) => sum + width, 0);
  const letters = longest(labels);
  // Di ponsel, nota yang tidak muat di sebelah label pindah ke sebelah barisnya, atau ke baris sendiri kalau isinya banyak.
  const crowded = letters * 8.4 + total(slim) > 310;
  const beside = crowded && Math.max(...trays.map((tray) => tray.size)) <= 2;

  const size = {
    "--rows": rows.length,
    "--trays": trays.length,
    "--results": Math.max(1, view.filled),
    "--filled": filled,
    "--from": from,
    "--across": wide.across,
    "--lines": wide.lines,
    "--slim-across": narrow.across,
    "--slim-lines": narrow.lines,
    "--label": `${Math.round(letters * (letters > 14 ? 9.6 : 10.2)) + 34}px`,
    "--note": columns.length > 0 ? `${total(columns) + 28}px` : "14px",
    "--stacked": crowded && !beside ? 1 : 0,
    "--slim-note": `${total(slim)}px`,
    "--note-tracks": columns.map((width) => `${width}px`).join(" ") || "none",
    "--slim-note-tracks": slim.map((width) => `${width}px`).join(" ") || "none",
  } as CSSProperties;

  return (
    <div className={stage.frame}>
      <div className={`${styles.body} ${celebrates ? styles.celebrating : ""}`} data-phase={phase} data-snug={trays.length > 5 || undefined} data-beside={beside || undefined} style={size}>
        <div
          ref={port}
          className={`${table.scroller} ${stage.port} ${styles.port}`}
          onScroll={onScroll}
          onWheel={hold}
          onTouchMove={hold}
          onKeyDown={hold}
          {...(above + below > 0 && { tabIndex: 0, role: "group", "aria-label": `${label}, bisa digulir` })}
        >
          <div role="table" aria-label={label} className={`${table.table} ${stage.stage} ${styles.stage}`}>
            <div className={styles.headers} role="rowgroup">
              <Header shown={phase === "rows"} tracks={source} names={view.columns} />
              <div role="row" aria-hidden={!gathered} data-shown={gathered || undefined} className={`${styles.header} ${styles.trayHeader}`}>
                <span role="columnheader">{by.join(", ")}</span>
                <span className={styles.noteTitles}>
                  {counts.map((title) => (
                    <span key={title} role="columnheader" title={title}>{short(title)}<em>{title.slice(short(title).length)}</em></span>
                  ))}
                </span>
              </div>
              <Header shown={phase === "result"} tracks={summary} names={view.resultColumns} />
            </div>
            <div className={`${stage.floor} ${styles.floor}`} role="rowgroup">
              <div ref={ruler} className={stage.ruler} aria-hidden="true"><div /></div>
              {trays.map((tray, slot) => {
                const place = results.find((row) => row.key === tray.key)?.slot ?? slot;
                return (
                  <div
                    key={slot}
                    role="row"
                    data-tray={labels[slot]}
                    data-problem={tray.problem || undefined}
                    aria-hidden={!gathered || !seen(slot)}
                    data-long={letters > 14 || undefined}
                    className={styles.tray}
                    style={{ "--slot": slot, "--result": place } as CSSProperties}
                  >
                    <span role="rowheader" className={styles.label}>
                      {by.length === 0 && "semua baris"}
                      {tray.values.map((value, i) => <span key={i}>{i > 0 && <i aria-hidden="true"> · </i>}{written(value)}</span>)}
                    </span>
                    <span role="cell" className={styles.spoken}>{tray.size} baris</span>
                    {counts.length > 0 && (
                      <span className={styles.note}>
                        {tray.counts.map((value, i) => <b key={i} role="cell">{phase === "gathered" ? "" : written(value)}</b>)}
                      </span>
                    )}
                  </div>
                );
              })}
              {rows.map((row, slot) => {
                const { size: guests } = trays[row.group]!;
                return (
                  <div
                    key={row.key}
                    role="row"
                    aria-hidden={phase !== "rows" || !seen(slot)}
                    data-seated={gathered || undefined}
                    className={`${table.row} ${styles.actor}`}
                    style={{
                      ...rowColor(row.color),
                      "--slot": slot,
                      "--group": row.group,
                      "--result": results.find((item) => item.key === trays[row.group]!.key)?.slot ?? row.group,
                      "--column": row.seat % wide.across,
                      "--line": Math.floor(row.seat / wide.across),
                      "--used": Math.ceil(guests / wide.across),
                      "--slim-column": row.seat % narrow.across,
                      "--slim-line": Math.floor(row.seat / narrow.across),
                    } as CSSProperties}
                  >
                    <div className={table.block}>
                      <Eyes mood="awake" />
                      <Cells tracks={source} cells={row.cells as SqlValue[]} />
                      <span className={`${styles.chip} ${isNumber(row.shown) ? "" : styles.worded}`} aria-hidden="true">{written(row.shown)}</span>
                    </div>
                  </div>
                );
              })}
              {results.map((row) => {
                const slot = trays.findIndex((tray) => tray.key === row.key);
                return (
                  <div
                    key={row.key}
                    role="row"
                    aria-hidden={phase !== "result" || !seen(row.slot)}
                    data-state={row.problem ? "extra" : "normal"}
                    className={[table.row, styles.summary, row.problem && styles.problem, finish && table.cheering].filter(Boolean).join(" ")}
                    style={{ ...rowColor(row.color), "--group": slot, "--result": row.slot } as CSSProperties}
                  >
                    <div className={table.block}>
                      <Eyes mood={row.problem ? "sad" : "awake"} />
                      <Cells tracks={summary} cells={row.cells as SqlValue[]} />
                    </div>
                    {row.problem && <span role="cell" className={styles.tag}>tidak diminta</span>}
                  </div>
                );
              })}
              {ghosts.map(({ slot, name }) => (
                <div key={slot} role="row" data-state="missing" className={`${table.missing} ${styles.ghost}`} style={{ "--result": slot } as CSSProperties}>
                  <span role="cell">{name}</span>
                  <b role="cell">tidak ada di hasilmu</b>
                </div>
              ))}
              {finish && <div className={styles.finish}>{finish}</div>}
            </div>
          </div>
          <div className={stage.rest} />
        </div>
        {above > 0 && <More direction={-1} count={above} noun={gathered ? "nampan" : undefined} onPage={page} />}
        {below > 0 && <More direction={1} count={below} noun={gathered ? "nampan" : undefined} onPage={page} />}
      </div>
    </div>
  );
}

type Tracks = ReturnType<typeof tracksOf>;

/** Di ponsel, judul yang panjang dilipat di garis bawahnya, dan hurufnya mengecil kalau kolomnya banyak. */
function tracksOf(names: string[], rows: SqlValue[][]) {
  const { template, numeric } = columnTracks(names.map((name) => ({ name })), rows);
  const folded = columnTracks(names.map((name) => ({ name: name.split(/(?<=_)/).sort((a, b) => b.length - a.length)[0]! })), rows);
  const room = 334 - (names.length - 1) * 7;
  const font = Math.max(11, Math.min(14, Math.floor((room / folded.minimum / 0.6) * 2) / 2));
  return { numeric, style: { "--tracks": template, "--slim-tracks": folded.template, "--slim-font": `${font}px` } as CSSProperties };
}

const Header = ({ shown, tracks, names }: { shown: boolean; tracks: Tracks; names: string[] }) => (
  <div role="row" aria-hidden={!shown} data-shown={shown || undefined} className={`${table.cells} ${styles.header} ${styles.cells}`} style={tracks.style}>
    {names.map((name, i) => (
      <span key={i} role="columnheader" className={tracks.numeric[i] ? table.number : undefined}>
        {name.split(/(?<=_)/).map((part, at) => <span key={at}>{at > 0 && <wbr />}{part}</span>)}
      </span>
    ))}
  </div>
);

const Cells = ({ tracks: { numeric, style }, cells }: { tracks: Tracks; cells: SqlValue[] }) => (
  <div className={`${table.cells} ${styles.cells}`} style={style}>
    {cells.map((value, i) => (
      <span key={i} role="cell" className={numeric[i] ? table.number : undefined}>
        {value === null ? <i>NULL</i> : formatCell(value, numeric[i] ?? false)}
      </span>
    ))}
  </div>
);
