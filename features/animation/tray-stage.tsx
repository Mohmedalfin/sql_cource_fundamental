"use client";

/**
 * Panggung "Hasilmu" untuk GROUP BY: baris naik ke nampan kelompoknya, notanya terisi, lalu tiap nampan
 * menjadi satu baris hasil. WHERE menguji barisnya dan HAVING menguji nampannya; yang tidak lolos masuk kolam.
 * Letaknya dari stage/trays.ts dan stage/pool.ts, ukurannya dihitung CSS.
 */
import type { CSSProperties, ReactNode } from "react";
import type { SqlValue } from "@/engine/database";
import type { Place } from "@/stage/pool";
import type { Pool, TrayView } from "@/stage/trays";
import { GateFrame, More } from "./living-stage";
import stage from "./living-stage.module.css";
import { RowHead } from "@/components/characters/row-head";
import { rowColor } from "./living-table";
import table from "./living-table.module.css";
import { ariaSort, SortedName } from "./sorted-name";
import { columnTracks, formatCell } from "./table-rows";
import styles from "./tray-stage.module.css";
import { useAsking } from "./use-asking";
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
  /** Keterangan di tempat nampan yang sudah tidak ada, urut nampannya. Null berarti nampannya masih ada. */
  vacant?: (string | null)[];
  /** Baris atau nampan yang alasannya sedang dibaca, dan cara menanyakan yang lain selama WHERE dan HAVING. */
  asked?: string;
  onAsk?: (key: string) => void;
};

const isNumber = (value: unknown) => typeof value === "string" && /^-?\d+(\.\d+)?$/.test(value);
const written = (value: unknown) => formatCell(value as SqlValue, isNumber(value));
const longest = (texts: string[]) => Math.max(0, ...texts.map((text) => text.length));
/** COUNT(*) menjadi COUNT, untuk judul di ponsel. */
const short = (title: string) => title.replace(/\(.*$/, "");

export function TrayStage({ label, step, view, ghosts = [], celebrates = false, finish, vacant = [], asked, onAsk }: Props) {
  const { phase, by, counts, rows, trays, results, sorted, limit, wide, narrow, pool, gate, askable } = view;
  const gathered = phase === "gathered" || phase === "counted";
  const filled = phase === "rows" ? rows.length : gathered ? trays.length : view.filled;
  const troubled = gathered
    ? trays.flatMap((tray, slot) => (tray.problem && tray.state !== "dropped" ? [slot] : []))
    : [...results.filter((row) => row.problem), ...ghosts].map((row) => row.slot);
  // Setelah semuanya diuji, kembali ke yang lolos paling atas, supaya yang terlihat bukan tempat yang sudah kosong.
  const firstPassed = askable ? (askable === "trays" ? trays : rows).findIndex((item) => item.state === "passed") : -1;
  const focus = gate?.slot ?? (phase !== "rows" && troubled.length > 0 ? Math.min(...troubled) : firstPassed >= 0 ? firstPassed : null);
  const { port, ruler, from, until, onScroll, hold, page } = useRowWindow({
    step, focus, asked: asked ?? null, filled,
  });
  const seen = (slot: number) => slot >= from && slot < until;
  // Tempat kosong milik yang sudah di kolam tidak dihitung. Yang terpotong LIMIT dihitung, karena tempatnya masih berisi keterangan.
  const taken = (phase === "rows" ? rows : gathered ? trays : null)?.flatMap((item, slot) => (item.state === "dropped" ? [] : [slot]))
    ?? [...results, ...ghosts].map((row) => row.slot);
  const [above, below] = [taken.filter((slot) => slot < from).length, taken.filter((slot) => slot >= until).length];

  const tested = askable === "trays" ? trays : rows;
  const tuckedIn = (key: string) => pool?.wide.places[key]?.tucked ?? false;
  const crowdedOut = (key: string) => tuckedIn(key) || (pool?.narrow.places[key]?.tucked ?? false);
  const { floor, button, rest } = useAsking(
    tested.map((item, slot) => ({ key: item.key, name: item.name, tucked: item.state === "dropped" && crowdedOut(item.key), reachable: item.state === "dropped" ? !tuckedIn(item.key) : seen(slot) })),
    asked, askable ? onAsk : undefined,
  );
  const lost = pool ? pool.rows + pool.trays : 0;

  // Tanda di sebelah label nampan: "lolos", atau "tidak diminta" yang lebih panjang.
  const tagged = trays.filter((tray) => tray.state !== "waiting" && tray.size > 0);
  const trial = tagged.some((tray) => tray.state === "passed" && tray.problem) ? "long" : tagged.length > 0 || undefined;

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
    // Di Coba sendiri nampannya selalu tampil, jadi barisnya tidak perlu tempat.
    "--rows": vacant.length > 0 ? 1 : Math.max(1, rows.length),
    "--trays": Math.max(1, trays.length),
    "--tail": source.tail,
    "--wide-pool": `${pool?.wide.height ?? 0}px`,
    "--slim-pool": `${pool?.narrow.height ?? 0}px`,
    "--results": vacant.length > 0 ? 1 : Math.max(1, view.filled),
    // Garis LIMIT butuh tempat di antara dua baris.
    "--rip": limit ? "22px" : "0px",
    // Garis LIMIT mendorong tempat di bawahnya turun.
    "--lower": limit && limit.at !== null ? "var(--rip)" : "0px",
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
      <div className={`${styles.body} ${celebrates ? styles.celebrating : ""}`} data-phase={phase} data-pool={pool?.open || undefined} data-dry={!pool || undefined} data-trial={trial} data-snug={trays.length > 5 || (trial && letters > 8) || undefined} data-beside={beside || undefined} style={size}>
        <div
          ref={port}
          className={`${table.scroller} ${stage.port}`}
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
              <Header shown={phase === "result"} tracks={summary} names={view.resultColumns} sorted={sorted} />
            </div>
            <div ref={floor} className={`${stage.floor} ${styles.floor}`} role="rowgroup">
              <div ref={ruler} className={stage.ruler} aria-hidden="true"><div /></div>
              {pool && (
                <div className={`${stage.pool} ${pool.open ? "" : styles.closed} ${finish ? stage.gone : ""}`} aria-hidden="true">
                  <span>{lost > 0 ? `terbuang: ${lostText(pool)}` : "kolam untuk yang tidak lolos"}</span>
                  {askable && onAsk && <span className={stage.hint} data-spare={lost === 0 || (pool.rows > 0 && pool.trays > 0) || undefined}>tekan <i className={styles.noun}>{askable === "trays" ? "nampan" : "baris"} </i>untuk alasannya</span>}
                </div>
              )}
              {vacant.map((note, slot) => note && (
                <div key={slot} data-vacant className={styles.vacant} style={{ "--slot": slot } as CSSProperties}>
                  <b>{labels[slot]}</b> <span>{note}</span>
                </div>
              ))}
              {trays.map((tray, slot) => {
                const place = results.find((row) => row.key === tray.key)?.slot ?? slot;
                const pooled = tray.state === "dropped";
                return (
                  <div
                    key={slot}
                    role="row"
                    data-tray={labels[slot]}
                    data-problem={tray.problem ?? undefined}
                    data-state={tray.state}
                    data-pooled={pooled ? placedIn(pool, tray.key) : undefined}
                    aria-hidden={!gathered || (pooled ? tuckedIn(tray.key) || pool?.wide.places[tray.key] === undefined : !seen(slot))}
                    data-long={letters > 14 || undefined}
                    data-asked={tray.key === asked || undefined}
                    className={styles.tray}
                    style={{ "--slot": slot, "--result": place, ...(pooled && spotStyle(pool, tray.key, finish !== undefined)) } as CSSProperties}
                  >
                    <span role="rowheader" className={styles.label}>
                      {by.length === 0 && "semua baris"}
                      {tray.values.map((value, i) => <span key={i}>{i > 0 && <i aria-hidden="true"> · </i>}{written(value)}</span>)}
                      {gathered && tray.state === "passed" && <em className={tray.problem ? styles.wrongly : undefined}>{tray.problem ? "tidak diminta" : "lolos"}</em>}
                    </span>
                    {pooled && (["wide", "narrow"] as const).map((size) => pool?.[size].places[tray.key]?.folded && (
                      <span key={size} data-size={size} aria-hidden="true" className={styles.folded}>{tray.size} baris</span>
                    ))}
                    {pooled && tray.problem && <span role="cell" className={`${stage.tag} ${stage.badTag} ${styles.wanted}`}>padahal diminta</span>}
                    <span role="cell" className={styles.spoken}>{tray.size} baris</span>
                    {counts.length > 0 && (
                      <span className={styles.note}>
                        {tray.counts.map((value, i) => <b key={i} role="cell">{phase === "gathered" ? "" : written(value)}</b>)}
                      </span>
                    )}
                    {askable === "trays" && button(tray.key)}
                  </div>
                );
              })}
              {rows.map((row, slot) => {
                const tray = trays[row.group ?? -1];
                const guests = tray?.size ?? 1;
                const pooled = row.state === "dropped" ? placedIn(pool, row.key) : tray?.state === "dropped" ? "tray" : undefined;
                const floats = row.state === "dropped";
                const tag = phase !== "rows" || row.state === "waiting" || row.state === "testing" ? null : row.problem === "extra" ? "tidak diminta" : floats ? null : "lolos";
                return (
                  <div
                    key={row.key}
                    role="row"
                    aria-hidden={phase !== "rows" || (floats ? tuckedIn(row.key) : !seen(slot))}
                    data-row={row.name || undefined}
                    data-state={row.problem ?? row.state}
                    data-seated={(gathered && !pooled) || undefined}
                    data-pooled={pooled}
                    className={[
                      table.row, styles.actor, row.state === "testing" && phase === "rows" && stage.testing, row.problem && stage.problem,
                      row.key === asked && stage.asked, row.key === gate?.key && !gate.asking && stage.pointed, floats && stage.swimming,
                    ].filter(Boolean).join(" ")}
                    style={{
                      ...rowColor(row.color),
                      ...(floats ? spotStyle(pool, row.key, finish !== undefined) : pooled && spotStyle(pool, tray!.key, finish !== undefined, row.seat)),
                      "--slot": slot,
                      "--group": row.group ?? 0,
                      "--result": results.find((item) => item.key === tray?.key)?.slot ?? row.group ?? 0,
                      "--column": row.seat % wide.across,
                      "--line": Math.floor(row.seat / wide.across),
                      "--used": Math.ceil(guests / wide.across),
                      "--slim-column": row.seat % narrow.across,
                      "--slim-line": Math.floor(row.seat / narrow.across),
                    } as CSSProperties}
                  >
                    <div className={table.block}>
                      <RowHead tail mood={row.problem ? "sad" : pooled ? "pool" : "awake"} />
                      <Cells tracks={source} cells={row.cells as SqlValue[]} />
                      <span className={`${styles.chip} ${floats ? styles.floats : isNumber(row.shown) ? "" : styles.worded}`} aria-hidden="true">
                        {floats ? [row.floats.name, ...(row.floats.value === undefined ? [] : [written(row.floats.value)])].join(" · ") : written(row.shown)}
                      </span>
                    </div>
                    {tag && <span role="cell" className={`${stage.tag} ${row.problem ? stage.badTag : ""}`}>{tag}</span>}
                    {floats && row.problem && <span role="cell" className={`${stage.tag} ${stage.badTag} ${styles.wanted}`}>padahal diminta</span>}
                    {askable === "rows" && button(row.key)}
                  </div>
                );
              })}
              {results.map((row) => {
                const slot = trays.findIndex((tray) => tray.key === row.key);
                return (
                  <div
                    key={row.key}
                    role="row"
                    aria-hidden={phase !== "result" || row.cut || !seen(row.slot)}
                    data-state={row.problem ? "extra" : "normal"}
                    data-cut={row.cut || undefined}
                    className={[table.row, styles.summary, row.problem && styles.problem, finish && !row.cut && table.cheering].filter(Boolean).join(" ")}
                    style={{ ...rowColor(row.color), "--group": slot, "--result": row.slot } as CSSProperties}
                  >
                    <div className={table.block}>
                      <RowHead tail mood={row.problem ? "sad" : "awake"} />
                      <Cells tracks={summary} cells={row.cells as SqlValue[]} sorted={sorted} />
                    </div>
                    {row.problem && !row.cut && <span role="cell" className={styles.tag}>tidak diminta</span>}
                  </div>
                );
              })}
              {results.filter((row) => row.cut).map((row) => (
                <div key={`terpotong ${row.key}`} role="row" aria-hidden={!seen(row.slot)} data-state={row.problem ? "missing" : "cut"} className={styles.cut} style={{ "--result": row.slot } as CSSProperties}>
                  <b role="cell">{labels[trays.findIndex((tray) => tray.key === row.key)]}</b>
                  <span role="cell">{row.problem ? "terpotong, padahal diminta" : "terpotong"}</span>
                </div>
              ))}
              {limit && <CutLine text={limit.text} at={limit.at} />}
              {ghosts.map(({ slot, name }) => (
                <div key={slot} role="row" data-state="missing" className={`${table.missing} ${styles.ghost}`} style={{ "--result": slot } as CSSProperties}>
                  <span role="cell">{name}</span>
                  <b role="cell">tidak ada di hasilmu</b>
                </div>
              ))}
              {pool && (["wide", "narrow"] as const).map((size) => pool[size].more && lost > 0 && !finish && (
                <div
                  key={size}
                  className={`${stage.more} ${styles.more}`}
                  data-size={size}
                  style={{ "--x": pool[size].more.x, "--w": pool[size].more.w, "--y": `${pool[size].more.y}px`, "--h": `${pool[size].more.h}px` } as CSSProperties}
                  {...(askable && onAsk ? { role: "row" } : { "aria-hidden": true })}
                >
                  <span role="cell">+{pool[size].more.count} lainnya</span>
                  {rest(askable === "trays" ? "nampan" : "baris")}
                </div>
              ))}
              {gate && <GateFrame gate={gate} asked={gate.key === asked} />}
              {((gathered && trays.length === 0) || (phase === "result" && results.length + ghosts.length === 0)) && (
                <p className={stage.empty}>{gathered ? "Tidak ada baris yang lolos, jadi tidak ada nampan." : trays.length > 0 ? "Tidak ada nampan yang tersisa." : "Tidak ada baris yang tersisa."}</p>
              )}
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

/** "5 baris, 1 nampan". */
const lostText = ({ rows, trays }: Pool) => [rows > 0 && `${rows} baris`, trays > 0 && `${trays} nampan`].filter(Boolean).join(", ");

/** Nampan yang isinya habis di WHERE tidak ikut masuk kolam. */
const placedIn = (pool: Pool | null, key: string) => (pool?.wide.places[key] ? "pool" : "none");

/** Tempat di kolam untuk laptop dan ponsel. `gone`: kolamnya diganti perayaan. `seat`: nomor barisnya di atas nampan kecil. */
function spotStyle(pool: Pool | null, key: string, gone: boolean, seat?: number): CSSProperties {
  const spot = (size: "wide" | "slim", place: Place | undefined) => place && {
    [`--${size}-x`]: seat === undefined ? place.x : place.x + place.first + seat * place.seat,
    [`--${size}-w`]: seat === undefined ? place.w : place.seat * 0.93,
    [`--${size}-y`]: `${place.y}px`,
    [`--${size}-h`]: `${place.h}px`,
    [`--${size}-seen`]: gone || place.tucked || (seat !== undefined && place.folded) ? 0 : 1,
  };
  return { ...spot("wide", pool?.wide.places[key]), ...spot("slim", pool?.narrow.places[key]) } as CSSProperties;
}

type Tracks = ReturnType<typeof tracksOf>;

/** Di ponsel, judul yang panjang dilipat di garis bawahnya, dan hurufnya mengecil kalau kolomnya banyak. */
function tracksOf(names: string[], rows: SqlValue[][]) {
  const { template, numeric, tail } = columnTracks(names.map((name) => ({ name })), rows);
  const folded = columnTracks(names.map((name) => ({ name: name.split(/(?<=_)/).sort((a, b) => b.length - a.length)[0]! })), rows);
  const room = 334 - (names.length - 1) * 7;
  const font = Math.max(11, Math.min(14, Math.floor((room / folded.minimum / 0.6) * 2) / 2));
  return { numeric, tail, style: { "--tracks": template, "--slim-tracks": folded.template, "--slim-font": `${font}px` } as CSSProperties };
}

type Sorted = TrayView["sorted"];

const Header = ({ shown, tracks, names, sorted = [] }: { shown: boolean; tracks: Tracks; names: string[]; sorted?: Sorted }) => (
  <div role="row" aria-hidden={!shown} data-shown={shown || undefined} className={`${table.cells} ${styles.header} ${styles.cells}`} style={tracks.style}>
    {names.map((name, i) => {
      const mark = sorted.find((item) => item.column === i);
      return (
        <span key={i} role="columnheader" aria-sort={ariaSort(mark)} data-sorted={mark !== undefined || undefined} className={tracks.numeric[i] ? table.number : undefined}>
          <SortedName name={name} mark={mark} />
        </span>
      );
    })}
  </div>
);

/** Garis gunting di bawah baris terakhir yang diambil LIMIT. Sebelum memotong, ia menunggu tanpa terlihat. */
const CutLine = ({ text, at }: { text: string; at: number | null }) => (
  <div aria-hidden="true" className={styles.rip} data-on={at !== null || undefined} style={{ "--result": at ?? 0 } as CSSProperties}>
    <svg viewBox="0 0 30 26" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
      <path d="M10.5 9 28 19M10.5 17 28 7" /><circle cx="6.5" cy="6.5" r="4.3" /><circle cx="6.5" cy="19.5" r="4.3" />
    </svg>
    <b>{text}</b>
  </div>
);

const Cells = ({ tracks: { numeric, style }, cells, sorted = [] }: { tracks: Tracks; cells: SqlValue[]; sorted?: Sorted }) => (
  <div className={`${table.cells} ${styles.cells}`} style={style}>
    {cells.map((value, i) => (
      <span key={i} role="cell" data-sorted={sorted.some((item) => item.column === i) || undefined} className={numeric[i] ? table.number : undefined}>
        {value === null ? <i>NULL</i> : formatCell(value, numeric[i] ?? false)}
      </span>
    ))}
  </div>
);
