/** Panggung "Hasilmu": baris diuji gerbang WHERE, dan yang terbuang masuk kolam. Letaknya dari stage/process.ts. */
import type { CSSProperties, ReactNode } from "react";
import type { SqlValue } from "../../engine/database";
import type { Gate, StagedRow, StageView } from "../../stage/process";
import { Eyes, rowColor } from "./living-table";
import table from "./living-table.module.css";
import styles from "./living-stage.module.css";
import { prettyTest } from "./process-text";
import { columnTracks, formatCell } from "./table-rows";

const PER_LINE = 3;

/** Trace dari mesin selalu berisi teks PostgreSQL atau NULL. */
const valuesOf = (row: StagedRow) => row.cells as SqlValue[];

type Props = {
  label: string;
  view: StageView;
  /** Kolamnya sudah dipakai, jadi yang terbuang bisa dihitung. */
  counting: boolean;
  /** Baris yang diminta tetapi tidak ada di hasil, dengan tempatnya. */
  ghosts: { slot: number; name: string; cells: SqlValue[] }[];
  /** Jawabannya benar, jadi tempat perayaan disiapkan sejak langkah pertama. */
  celebrates: boolean;
  /** Pengganti kolam di langkah terakhir. */
  finish?: ReactNode;
};

export function LivingStage({ label, view, counting, ghosts, celebrates, finish }: Props) {
  const { columns, rows, slots, pool, gate } = view;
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
    "--lines": pool ? Math.max(1, Math.ceil(pool.capacity / PER_LINE)) : 0,
  } as CSSProperties;

  return (
    <div className={`${table.scroller} ${styles.frame}`}>
      <div role="table" aria-label={label} className={`${table.table} ${styles.stage} ${pool ? styles.withPool : ""} ${celebrates ? styles.celebrating : ""}`} style={size}>
        <div role="row" className={`${table.cells} ${table.header} ${styles.header}`}>
          {columns.map((name, i) => <span key={i} role="columnheader" className={numeric[i] ? table.number : undefined}>{name}</span>)}
        </div>
        <div className={styles.floor} role="presentation">
          {pool && (
            <div className={`${styles.pool} ${finish ? styles.gone : ""}`} aria-hidden="true">
              <span>{counting ? `terbuang: ${pool.count}` : "kolam untuk yang tidak lolos"}</span>
            </div>
          )}
          {ghosts.map((ghost) => (
            <div key={ghost.slot} role="row" data-state="missing" className={`${table.missing} ${styles.ghost}`} style={{ "--slot": ghost.slot } as CSSProperties}>
              <span role="cell">{ghost.name}</span>
              <b role="cell">tidak ada di hasilmu</b>
            </div>
          ))}
          {rows.map((row) => <Actor key={row.key} row={row} numeric={numeric} done={finish !== undefined} />)}
          {gate && <GateFrame gate={gate} />}
          {finish && <div className={styles.finish}>{finish}</div>}
          {inTable.length === 0 && ghosts.length === 0 && !gate && <p className={styles.empty}>Tidak ada baris yang tersisa.</p>}
        </div>
      </div>
    </div>
  );
}

function Actor({ row, numeric, done }: { row: StagedRow; numeric: boolean[]; done: boolean }) {
  const { place, state, problem, slot } = row;
  const pooled = place === "pool";
  const gone = done && pooled;
  const tag = pooled
    ? problem && "padahal diminta"
    : problem ? "tidak diminta" : state === "passed" ? "lolos" : null;
  const position = pooled
    ? { "--line": Math.floor(slot / PER_LINE), "--seat": slot % PER_LINE }
    : { "--slot": slot };
  return (
    <div
      role="row"
      aria-hidden={gone || undefined}
      data-place={place}
      data-state={problem ?? state}
      className={[
        table.row, styles.actor,
        pooled && styles.swimming, state === "testing" && styles.testing, problem && styles.problem, gone && styles.gone, done && !pooled && table.cheering,
      ].filter(Boolean).join(" ")}
      style={{ ...rowColor(row.color), ...position } as CSSProperties}
    >
      <div className={table.block}>
        <Eyes mood={problem ? "sad" : pooled ? "cool" : "awake"} />
        {pooled ? (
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
    </div>
  );
}

const answers = { true: "ya", false: "tidak", unknown: "tidak diketahui" };

function GateFrame({ gate }: { gate: Gate }) {
  const question = gate.test ? `${prettyTest(gate.test.text)} ?` : "cocok ?";
  const emptied = !gate.asking && gate.verdict !== "true";
  return (
    <div className={`${styles.gate} ${emptied ? styles.emptied : ""}`} style={{ "--slot": gate.slot } as CSSProperties} aria-hidden="true">
      <b>{question}{gate.asking ? "" : ` ${answers[gate.verdict]}`}</b>
      {emptied && <span>{gate.name}</span>}
    </div>
  );
}
