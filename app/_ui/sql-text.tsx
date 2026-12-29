/** Query untuk dibaca, dengan warna yang sama seperti di editor. */
import { Fragment } from "react";
import styles from "./sql-text.module.css";

type Props = {
  sql: string;
  /** Bagian yang ditandai, sebagai posisi di teksnya. */
  mark?: readonly [number, number];
  tone?: "bad" | "good";
};

export function SqlText({ sql, mark: [from, to] = [0, 0], tone = "bad" }: Props) {
  if (from === to) return <code className={styles.sql}>{colored(sql)}</code>;
  return (
    <code className={styles.sql}>
      {colored(sql.slice(0, from))}
      <mark data-tone={tone}>{colored(sql.slice(from, to))}</mark>
      {colored(sql.slice(to))}
    </code>
  );
}

/** Satu syarat beserta AND atau OR di depannya, dan batas kedua BETWEEN beserta AND-nya. Query panjang dilipat di antaranya. */
const condition = /((?:\b(?:AND|OR) )?\(*\w+ (?:!=|<>|<=|>=|=|<|>|(?:NOT )?I?LIKE) (?:'[^']*'|\w+)\)*|\bAND (?:'[^']*'|\d+)\)*)/;

const colored = (sql: string) =>
  sql.split(condition).map((part, index) => (
    index % 2 === 0 ? <Fragment key={index}>{words(part)}</Fragment> : <span key={index} className={styles.whole}>{words(part)}</span>
  ));

const words = (sql: string) =>
  sql.split(/('[^']*'|\b[A-Z]{2,}\b)/).map((part, index) => {
    if (index % 2 === 0) return <Fragment key={index}>{part}</Fragment>;
    return part.startsWith("'") ? <q key={index}>{part}</q> : <b key={index}>{part}</b>;
  });
