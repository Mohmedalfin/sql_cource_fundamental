"use client";

/**
 * Panggung JOIN: baris yang sudah ada di kiri, tabel yang baru datang di kanan, garis antar kunci yang sama, lalu
 * barisnya menyatu. Yang tidak punya pasangan masuk kolam. Baris yang sudah menyatu terdiri dari satu bagian per tabel.
 * Letaknya dari stage/join.ts, kolomnya dari join-columns.ts, ukurannya dihitung CSS.
 */
import { useState, type CSSProperties, type ReactNode } from "react";
import { RowHead } from "@/components/characters/row-head";
import type { SqlValue } from "@/engine/database";
import { nounOf, type Half, type JoinView } from "@/stage/join";
import { CutLine, CutRow } from "./cut-line";
import { joinColumns, type TableColumns } from "./join-columns";
import { JoinLines } from "./join-lines";
import parts from "./join-parts.module.css";
import styles from "./join-stage.module.css";
import { JoinTranscript } from "./join-transcript";
import { More } from "./living-stage";
import stage from "./living-stage.module.css";
import { rowColor } from "./living-table";
import table from "./living-table.module.css";
import { spotStyle } from "./pool-spot";
import { ResultCells, ResultHeader, tracksOf } from "./result-row";
import { formatCell } from "./table-rows";
import { useAsking } from "./use-asking";
import { useRowWindow } from "./use-row-window";

type Props = {
  label: string;
  /** Langkah yang sedang tampil. Kalau berganti, tampilannya kembali ke atas. */
  step: number;
  view: JoinView;
  /** Baris yang diminta tetapi tidak ada di hasil, dengan tempatnya. */
  ghosts?: { slot: number; name: string }[];
  /** Jawabannya benar, jadi tempat perayaan disiapkan di bawah hasilnya. */
  celebrates?: boolean;
  finish?: ReactNode;
  /** User menekan satu baris untuk melihat garisnya. */
  onAsk?: (key: string) => void;
};

/** Tabel yang lebih pendek direnggangkan sampai sebanyak ini, supaya garisnya tidak terlalu miring. */
const MOST_SPREAD = 1.38;

const isRelated = (line: JoinView["lines"][number], side: 0 | 1, row: number) => (side === 0 ? line.left : line.right) === row;

export function JoinStage({ label, step, view, ghosts = [], celebrates = false, finish, onAsk }: Props) {
  const { phase, sides, halves, lines, merged, asked, results, sorted, limit, pool, most } = view;
  const [hovered, setHovered] = useState<string | null>(null);
  const apart = phase === "first" || phase === "lines";
  const together = phase === "merged" || phase === "result";
  const counts = sides.map((side) => side.rows.length) as [number, number];
  const longest = Math.max(...counts);
  const filled = phase === "from" ? counts[0] : apart ? longest : phase === "merged" ? merged : view.filled;

  const troubled = [...results.filter((row) => row.problem), ...ghosts].map((row) => row.slot);
  const focus = asked && counts[asked.side] === longest ? asked.row : phase === "result" && troubled.length > 0 ? Math.min(...troubled) : null;
  const askedKey = asked ? sides[asked.side].rows[asked.row]!.key : null;
  const { port, ruler, from, until, onScroll, hold, page } = useRowWindow({ step: apart ? step + 0.5 : step, focus, asked: askedKey, filled });
  const visible = Math.min(until - from, Math.max(1, filled));

  /** Tempat baris sebuah tabel selama berdampingan. Tabel yang lebih pendek digulir sampai ujungnya saja. */
  const placeOf = (side: 0 | 1, row: number) => {
    const count = counts[side];
    const spread = Math.max(1, Math.min(MOST_SPREAD, (visible - 1) / Math.max(1, count - 1)));
    return (row - Math.min(from, Math.max(0, count - visible))) * spread;
  };
  const isSeen = (place: number) => place >= 0 && place < visible;
  const placeOfHalf = (half: Half) => (half.row === null ? half.joined! - from : apart ? placeOf(half.side, half.row) : phase === "from" ? half.row - from : (half.joined ?? 0) - from);

  const askable = onAsk !== undefined && (phase === "lines" || phase === "merged");
  const pooled = (half: Half) => half.joined === null && together;
  const tucked = (half: Half) => pooled(half) && (pool!.wide.places[half.key]!.tucked || pool!.narrow.places[half.key]!.tucked);
  // Selama bertumpuk, hanya satu yang bisa ditekan.
  const asking = halves.filter((half) => half.row !== null && (half.lead || phase === "merged"));
  const nameOf = ({ side, row }: Half) => sides[side].rows[row!]!.name;
  const { floor, button, rest } = useAsking(
    asking.map((half) => ({ key: half.key, name: nameOf(half), tucked: tucked(half), reachable: pooled(half) ? !pool!.wide.places[half.key]!.tucked : isSeen(placeOfHalf(half)) })),
    asked ? halves.find((half) => half.lead && half.side === asked.side && half.row === asked.row)?.key : undefined,
    askable ? (key) => {
      const half = halves.find((item) => item.key === key)!;
      onAsk(sides[half.side].rows[half.row!]!.key);
    } : undefined,
  );

  const blanks = ([0, 1] as const).map((side) => halves.some((half) => half.side === side && half.row === null)) as [boolean, boolean];
  const divided = joinColumns(sides, "apart");
  const fitted = together ? joinColumns(sides, "merged", blanks) : divided;
  const columns = phase === "from" ? [joinColumns(sides, "alone")[0]!, ...divided.slice(1)] : fitted;
  const tables = sides.flatMap((side) => side.tables);
  const arriving = tables.length - 1;
  /** Letak tabel nomor `from` sampai sebelum `to` di dalam kelompoknya. Yang sudah menyatu satu kelompok, yang baru datang punya tempat sendiri. */
  const spanOf = (from: number, to = from + 1): CSSProperties => {
    const [start, end] = together ? [0, tables.length] : from === arriving ? [arriving, tables.length] : [0, arriving];
    const sum = (size: "wide" | "narrow", first: number, last: number) => fitted.slice(first, last).reduce((total, item) => total + item[size].width, 0);
    return {
      "--nth": from - start, "--cover": to - from, "--many": end - start,
      "--wide-span": sum("wide", from, to), "--wide-before": sum("wide", start, from), "--wide-base": sum("wide", start, end),
      "--slim-span": sum("narrow", from, to), "--slim-before": sum("narrow", start, from), "--slim-base": sum("narrow", start, end),
    } as CSSProperties;
  };
  const spans = tables.map((_, at) => spanOf(at));
  /** Ujung kiri dan kanan barisnya membulat, batas antar tabelnya dijahit. */
  const edgesOf = (at: number) => ({ "data-side": at === arriving ? 1 : 0, "data-first": at === 0 || (!together && at === arriving) || undefined, "data-last": at === arriving || (!together && at === arriving - 1) || undefined });
  const strips = (at: number) => (["wide", "narrow"] as const).filter((size) => columns[at]![size].shown.length === 0).join(" ") || undefined;
  const summary = tracksOf(view.resultColumns, results.map((row) => row.cells as SqlValue[]));

  const taken = phase === "result" ? [...results, ...ghosts].map((row) => row.slot) : Array.from({ length: filled }, (_, slot) => slot);
  const [above, below] = [taken.filter((slot) => slot < from).length, taken.filter((slot) => slot >= until).length];

  const size = {
    "--slots": Math.max(1, phase === "from" ? counts[0] : apart ? longest : phase === "merged" ? merged : view.filled),
    "--rows": most.rows,
    "--merged": most.merged,
    "--results": view.filled,
    "--filled": filled,
    "--from": from,
    ...sizeOf("l", divided.slice(0, -1)), ...sizeOf("r", divided.slice(-1)),
    "--wide-pool": `${pool?.wide.height ?? 0}px`, "--slim-pool": `${pool?.narrow.height ?? 0}px`, "--slim-pool-most": `${most.pool}px`,
    "--rip": limit ? "22px" : "0px",
    "--lower": limit && limit.at !== null ? "var(--rip)" : "0px",
  } as CSSProperties;

  /** Garis tepi baris yang sedang dibaca, atau pasangannya. */
  const markOf = ({ side, row, lead }: Half) => {
    if (!asked || row === null || !lead) return undefined;
    const own = lines.filter((line) => !line.faded && isRelated(line, side, row));
    if (own.some((line) => line.kind === "wrong")) return "wrong";
    if (side === asked.side && row === asked.row) return own.some((line) => line.kind === "wanted") ? "wrong" : "asked";
    return own.some((line) => line.kind === "wanted") ? "wanted" : own.length > 0 ? "asked" : undefined;
  };

  // Urutannya tidak berubah antarlangkah. Elemen yang dipindah di DOM kehilangan gerakannya.
  const pieces = halves.flatMap((half) => half.pieces.map((id, part) => ({ id, half, part, at: half.side === 0 ? part : arriving }))).sort((a, b) => (a.id < b.id ? -1 : 1));

  return (
    <div className={`${stage.frame} ${styles.frame}`}>
      <div className={`${styles.body} ${celebrates ? styles.celebrating : ""}`} data-phase={apart ? "apart" : phase} data-dry={!pool || undefined} data-hinting={asked !== null || undefined} data-below={below > 0 || undefined} style={size}>
        <div
          ref={port}
          className={`${table.scroller} ${stage.port}`}
          onScroll={onScroll}
          onWheel={hold}
          onTouchMove={hold}
          onKeyDown={hold}
          {...(above + below > 0 && { tabIndex: 0, role: "group", "aria-label": `${label}, bisa digulir` })}
        >
          <JoinTranscript label={label} view={view} ghosts={ghosts} />
          <div className={`${table.table} ${stage.stage} ${styles.stage}`}>
            <div className={styles.headers} aria-hidden="true">
              {tables.map(({ name, alias, columns: names, keys }, at) => (
                <div key={at} {...edgesOf(at)} data-strip={strips(at)} className={styles.title} style={{ ...rowColor(name), ...spans[at] }}>
                  <b className={parts.label} data-short={shortened(fitted[at]!)}><span>{name}{alias && " "}</span>{alias}</b>
                  <PartCells columns={columns[at]!} keys={apart ? keys : []} values={names} />
                </div>
              ))}
              <div className={styles.summaryTitle}><ResultHeader shown={phase === "result"} tracks={summary} names={view.resultColumns} sorted={sorted} /></div>
            </div>
            <div ref={floor} className={`${stage.floor} ${styles.floor}`}>
              <div ref={ruler} className={stage.ruler} aria-hidden="true"><div /></div>
              {pool && (
                <div className={`${stage.pool} ${together ? "" : styles.closed} ${finish ? stage.gone : ""}`} aria-hidden="true">
                  <span>tanpa pasangan: {pool.count}</span>
                  {askable && <span className={stage.hint}>tekan baris<i className={styles.longer}> untuk garisnya</i></span>}
                </div>
              )}
              {pieces.map(({ id, half, part, at }) => {
                const { side, row } = half;
                const own = tables[at]!;
                const swims = pooled(half);
                const cells = row === null ? null : sides[side].rows[row]!.cells[part] ?? null;
                // Di kolam, barisnya diwakili tabel yang memegang kuncinya.
                const folded = swims && part !== sides[side].holder;
                return (
                  <div
                    key={id}
                    {...edgesOf(at)}
                    className={styles.seat}
                    data-strip={strips(at)}
                    data-pooled={swims || undefined}
                    data-folded={folded || undefined}
                    data-blank={cells === null || undefined}
                    data-unborn={row === null && phase !== "merged" || undefined}
                    data-lifted={half.key === hovered || undefined}
                    style={{ ...spans[at], ...(swims && spotStyle(pool, half.key, finish !== undefined)), "--at": placeOfHalf(half) } as CSSProperties}
                  >
                    <div className={`${table.row} ${styles.half}`} aria-hidden="true" style={rowColor(own.name)}>
                      <div className={table.block}>
                        <RowHead mood={swims ? "pool" : side === asked?.side && markOf(half) === "wrong" ? "sad" : "awake"} />
                        <PartCells columns={columns[at]!} keys={apart ? own.keys : []} values={(cells as SqlValue[] | null) ?? own.columns.map(() => null)} formatted />
                        {half.joined === null && !folded && <span className={styles.swimmer}>{nameOf(half)}</span>}
                      </div>
                    </div>
                  </div>
                );
              })}
              {askable && asking.map((half) => (
                <div
                  key={half.key}
                  className={styles.press}
                  data-side={half.side}
                  data-pooled={pooled(half) || undefined}
                  data-mark={markOf(half)}
                  onPointerEnter={() => setHovered(half.key)}
                  onPointerLeave={() => setHovered(null)}
                  style={{ ...(half.side === 0 ? spanOf(0, arriving) : spanOf(arriving)), ...(pooled(half) && spotStyle(pool, half.key, finish !== undefined)), "--at": placeOfHalf(half) } as CSSProperties}
                >
                  {button(half.key, "presentation")}
                </div>
              ))}
              {lines.length > 0 && <JoinLines lines={lines} visible={visible} placeOf={placeOf} />}
              {results.map((row) => (
                <div
                  key={row.key}
                  aria-hidden="true"
                  data-cut={row.cut || undefined}
                  className={[table.row, styles.summary, row.problem === "extra" && styles.problem, finish && !row.cut && table.cheering].filter(Boolean).join(" ")}
                  style={{ ...rowColor(tables[0]!.name), "--at": (phase === "result" ? row.slot : row.joined) - from } as CSSProperties}
                >
                  <div className={table.block}>
                    <RowHead tail mood={row.problem ? "sad" : "awake"} />
                    <ResultCells tracks={summary} cells={row.cells as SqlValue[]} sorted={sorted} />
                  </div>
                  {row.problem === "extra" && <span className={styles.tag} data-beside-number={summary.numeric.at(-1) || undefined}>tidak diminta</span>}
                </div>
              ))}
              {results.filter((row) => row.cut).map((row) => (
                <CutRow key={`terpotong ${row.key}`} slot={row.slot} name={formatCell(row.cells[0] as SqlValue, summary.numeric[0]!)} wanted={row.problem === "missing"} seen={isSeen(row.slot - from)} />
              ))}
              {limit && <CutLine text={limit.text} at={limit.at} />}
              {ghosts.map(({ slot, name }) => (
                <div key={slot} aria-hidden="true" data-state="missing" className={`${table.missing} ${styles.ghost}`} style={{ "--at": slot - from } as CSSProperties}>
                  <span>{name}</span>
                  <b>tidak ada di hasilmu</b>
                </div>
              ))}
              {pool && (["wide", "narrow"] as const).map((size) => pool[size].more && together && !finish && (
                <div
                  key={size}
                  className={`${stage.more} ${styles.more}`}
                  data-size={size}
                  style={{ "--x": pool[size].more.x, "--w": pool[size].more.w, "--y": `${pool[size].more.y}px`, "--h": `${pool[size].more.h}px` } as CSSProperties}
                >
                  <span aria-hidden="true">+{pool[size].more.count} lainnya</span>
                  {rest("baris", "presentation")}
                </div>
              ))}
              {askable && asked && <span className={styles.hint} aria-hidden="true">tekan {nounOf(sides[asked.side])} lain</span>}
              {((phase === "merged" && merged === 0) || (phase === "result" && results.length + ghosts.length === 0)) && (
                <p className={stage.empty} aria-hidden="true">Tidak ada baris yang menyatu.</p>
              )}
              {finish && <div className={styles.finish}>{finish}</div>}
            </div>
          </div>
          <div className={stage.rest} />
        </div>
        {above > 0 && <More direction={-1} count={above} onPage={page} />}
        {below > 0 && <More direction={1} count={below} onPage={page} />}
      </div>
    </div>
  );
}

const sizeOf = (name: "l" | "r", columns: TableColumns[]) => ({
  [`--wide-${name}`]: columns.reduce((sum, { wide }) => sum + wide.width, 0), [`--slim-${name}`]: columns.reduce((sum, { narrow }) => sum + narrow.width, 0),
});

const shortened = ({ wide, narrow }: TableColumns) => [wide.short && "wide", narrow.short && "narrow"].filter(Boolean).join(" ") || undefined;

type PartCellsProps = { columns: TableColumns; keys: number[]; values: SqlValue[]; /** Isi baris, bukan judul kolomnya. */ formatted?: boolean };

/** Isi bagian satu tabel, atau judul kolomnya. Kolom yang tidak muat disembunyikan CSS, karena lebarnya baru diketahui di browser. */
const PartCells = ({ columns: { numeric, wide, narrow }, keys, values, formatted = false }: PartCellsProps) => (
  <div className={`${table.cells} ${styles.cells}`} style={{ "--wide-tracks": wide.tracks, "--slim-tracks": narrow.tracks } as CSSProperties}>
    {values.map((value, at) => (
      <span
        key={at}
        data-wide={wide.shown.includes(at) || undefined}
        data-narrow={narrow.shown.includes(at) || undefined}
        data-key={keys.includes(at) || undefined}
        className={`${formatted ? parts.value : parts.name} ${numeric[at] ? table.number : ""}`}
      >
        {value === null ? <i>NULL</i> : formatted ? formatCell(value, numeric[at]!) : value}
      </span>
    ))}
  </div>
);
