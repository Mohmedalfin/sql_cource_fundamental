"use client";

/** "Kelihatannya benar": user menebak dulu, lalu query dan etalasenya diperbaiki. */
import { useState } from "react";
import type { Trap } from "../../../../content/schema";
import { changedPart } from "../../../_ui/changed-part";
import { Highlighted } from "../../../_ui/highlighted";
import { LivingTable } from "../../../_ui/living-table";
import { SqlText } from "../../../_ui/sql-text";
import type { TableRow } from "../../../_ui/table-rows";
import { MOST, SHOWN } from "./rule-book";
import styles from "./trap-story.module.css";

type Shown = { columns: string[]; rows: TableRow[] };

export function TrapStory({ trap: { intro, wrong, why, right }, before, after }: { trap: Trap; before: Shown; after: Shown }) {
  const [solved, setSolved] = useState(false);
  const { columns, rows } = solved ? after : before;
  const count = rows.filter((row) => row.state !== "missing").length;
  return (
    <section className={styles.band} aria-labelledby="kelihatannya-benar">
      <div className={styles.inner}>
        <div className={styles.told}>
          <h2 id="kelihatannya-benar">Kelihatannya benar</h2>
          <p>{intro}</p>
          <div className={styles.query} data-solved={solved || undefined}>
            <SqlText sql={solved ? right : wrong} mark={solved ? changedPart(right, wrong) : undefined} tone="good" />
          </div>
          <div className={styles.answer} aria-live="polite">
            <p aria-hidden={solved}>Query ini jalan tanpa pesan error. Menurutmu, apa yang salah?</p>
            <p aria-hidden={!solved}><Highlighted text={why} /></p>
          </div>
          <button type="button" className={styles.turn} onClick={() => setSolved(!solved)}>
            {solved ? "Lihat lagi yang salah" : "Lihat yang salah"}
          </button>
        </div>
        <div className={styles.shop}>
          <Awning />
          <div className={styles.glass} data-solved={solved || undefined}>
            <LivingTable label="Isi etalase" columns={columns.map((name) => ({ name }))} rows={rows} cheering={solved} absent="tidak muncul" most={rows.length > MOST ? SHOWN : undefined} />
          </div>
          <p className={styles.counter}><span role="status">Hasilnya {count} baris</span></p>
        </div>
      </div>
    </section>
  );
}

const STRIPES = 9;

/** Atap kain bergaris. Tepi bawahnya bergelombang, satu lengkung untuk tiap garis. */
const Awning = () => (
  <svg className={styles.awning} viewBox={`0 0 ${STRIPES * 100} 76`} preserveAspectRatio="none" aria-hidden="true">
    {Array.from({ length: STRIPES }, (_, index) => (
      <path key={index} d={`M${index * 100} 0h100v52c0 30-100 30-100 0z`} fill={index % 2 ? "var(--world-rim-stripe)" : "var(--world-rim)"} />
    ))}
  </svg>
);
