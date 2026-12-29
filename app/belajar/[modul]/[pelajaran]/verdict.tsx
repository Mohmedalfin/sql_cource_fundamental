/** Hasil penilaian, diucapkan oleh baris yang bermasalah. */
import { Fragment } from "react";
import type { SavedTable } from "../../../../content/saved";
import type { QueryResult } from "../../../../engine/database";
import type { AnswerCheck } from "../../../../engine/grade";
import { RowCharacter, rowStyles } from "../../../_iso/row-character";
import { paletteColor } from "../../../_ui/living-table";
import type { Message } from "../../../_ui/messages";
import { resultRows } from "../../../_ui/table-rows";
import styles from "./lesson.module.css";

const moods = { pass: "happy", problem: "sad", note: "asleep" } as const;

/** Warna tokoh saat tidak ada satu baris pun yang bermasalah. */
const NARRATOR = 3;

export function SpokenVerdict({ message, check, source }: { message: Message; check: AnswerCheck | null; source: SavedTable }) {
  return (
    <div className={styles.spoken}>
      <Verdict message={message} speaking />
      <svg className={styles.speaker} viewBox="-87 -52 119 120" aria-hidden="true">
        <g className={message.tone === "pass" ? rowStyles.cheering : undefined}>
          <RowCharacter unit={31} length={3} color={paletteColor(speakerColor(check, source))} legs mood={moods[message.tone]} />
        </g>
      </svg>
    </div>
  );
}

function speakerColor(check: AnswerCheck | null, source: SavedTable): number {
  if (check?.verdict.status !== "wrong" || !check.trace) return NARRATOR;
  const cells = { columns: source.columns.map((column) => column.name), rows: source.rows };
  const rows = resultRows(check.trace.result as QueryResult, check.expected, check.verdict.difference, cells);
  const problem = rows.find((row) => row.state === "missing") ?? rows.find((row) => row.state === "extra");
  return problem?.color ?? NARRATOR;
}

export function Verdict({ message, speaking = false }: { message: Message; speaking?: boolean }) {
  return (
    <div className={styles.verdict} data-tone={message.tone}>
      <h2>{message.title}</h2>
      <p><Highlighted text={message.detail} names={message.names ?? []} /></p>
      {message.original && <p className={styles.original}>{message.original}</p>}
      {speaking && (
        <svg className={styles.tail} viewBox="0 0 22 28" aria-hidden="true">
          <path d="M0 0 20 20 0 28" stroke="var(--brand-ink)" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Nama baris yang bermasalah dan tanda pembanding ditonjolkan di dalam kalimatnya. */
function Highlighted({ text, names }: { text: string; names: string[] }) {
  const pattern = new RegExp(`(${[...[...names].sort((a, b) => b.length - a.length).map(escape), "(?<= )(?:>=|<=|<>|>|<)(?=[ .,])"].join("|")})`);
  return text.split(pattern).map((part, index) => {
    if (index % 2 === 0) return <Fragment key={index}>{part}</Fragment>;
    return names.includes(part) ? <mark key={index}>{part}</mark> : <code key={index}>{part}</code>;
  });
}
