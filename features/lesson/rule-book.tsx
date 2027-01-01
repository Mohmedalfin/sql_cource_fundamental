"use client";

/** "Aturan menulisnya": tiap aturan dibuka bersama contohnya. Di laptop contohnya di kanan, di ponsel di bawah tombolnya. */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Rule } from "@/content/schema";
import { Highlighted } from "@/components/highlighted";
import { RowHead } from "@/components/characters/row-head";
import { LivingTable, MOST, rowColor, SHOWN } from "@/features/animation/living-table";
import { SqlText } from "@/components/sql-text";
import type { TableRow } from "@/features/animation/table-rows";
import styles from "./rule-book.module.css";

/** `total`: banyaknya baris di tabel yang dibaca contohnya. `grouped`: barisnya diringkas, bukan disaring. `joined`: dibaca dari beberapa tabel. */
export type RuleExample = { columns: string[]; rows: TableRow[]; total: number; grouped: boolean; joined: boolean };

export function RuleBook({ rules, examples }: { rules: Rule[]; examples: RuleExample[] }) {
  const [open, setOpen] = useState(0);
  const pressed = useRef<HTMLButtonElement>(null);

  // Di ponsel, contoh yang menutup di atasnya bisa membawa tombol ini keluar layar.
  useEffect(() => {
    if (pressed.current && pressed.current.getBoundingClientRect().top < 0) pressed.current.scrollIntoView({ block: "start" });
  }, [open]);

  return (
    <section className={styles.section} data-many={rules.length > 4 || undefined} aria-labelledby="aturan" style={{ "--rules": rules.length } as CSSProperties}>
      <h2 id="aturan">Aturan menulisnya</h2>
      <ol className={styles.rules} role="list">
        {rules.map(({ title, detail, sql, values }, index) => {
          const { columns, rows } = examples[index]!;
          const active = index === open;
          return (
            <li key={title}>
              <button
                type="button"
                aria-expanded={active}
                aria-controls={`aturan-${index + 1}`}
                onClick={(event) => {
                  pressed.current = event.currentTarget;
                  setOpen(index);
                }}
              >
                <b>{title}</b>
                <span><Highlighted text={detail} /></span>
              </button>
              <div id={`aturan-${index + 1}`} role="group" aria-label={`Contoh: ${title}`} data-closed={!active || undefined} className={styles.example}>
                <div className={styles.query}><SqlText sql={sql} /></div>
                <p className={styles.count}>{countOf(sql, examples[index]!)}</p>
                <LivingTable label={`Hasil: ${title}`} columns={columns.map((name) => ({ name }))} rows={rows} most={rows.length > MOST ? SHOWN : undefined} />
                {values.length > 0 && (
                  <ul className={styles.values}>
                    {values.map(({ kind, value, quoted }, color) => (
                      <li key={kind}>
                        <span>{kind}</span>
                        <span className={styles.written} data-quoted={quoted}>
                          <span className={styles.token} style={rowColor(color + 2)}><RowHead mood="awake" />{value}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** Kalimat di atas hasil contohnya. */
function countOf(sql: string, { rows, total, grouped, joined }: RuleExample): string {
  if (/\bLIMIT\b/.test(sql)) return `Hanya ${rows.length} baris teratas yang diambil.`;
  if (joined || (grouped && /\bWHERE\b/.test(sql))) return `Hasilnya ${rows.length} baris.`;
  if (grouped) return `${total} baris diringkas menjadi ${rows.length}.`;
  return rows.length === total ? `Semua ${total} baris muncul.` : `${rows.length} dari ${total} baris lolos.`;
}
