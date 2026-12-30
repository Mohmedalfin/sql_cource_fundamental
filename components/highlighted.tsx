import { Fragment } from "react";
import styles from "./highlighted.module.css";

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Kalimat yang menonjolkan nama baris bermasalah, tanda pembandingnya, dan tulisan di antara `kutip balik`. */
export function Highlighted({ text, names = [] }: { text: string; names?: string[] }) {
  // Nama terpanjang dulu: "Kopi Susu" ada di dalam "Kopi Susu Gula Aren".
  const longestFirst = [...names].sort((a, b) => b.length - a.length).map(escape);
  const pattern = new RegExp(`(${[...longestFirst, "`[^`]+`", "(?<= )(?:>=|<=|<>|!=|>|<|=)(?=[ .,])"].join("|")})`);
  return text.split(pattern).map((part, index) => {
    if (index % 2 === 0) return <Fragment key={index}>{part}</Fragment>;
    return names.includes(part)
      ? <mark key={index} className={styles.name}>{part}</mark>
      : <code key={index} className={styles.sign}>{part.replaceAll("`", "")}</code>;
  });
}
