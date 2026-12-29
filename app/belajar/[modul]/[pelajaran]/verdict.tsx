/** Hasil penilaian, diucapkan oleh baris yang bermasalah. */
import type { SavedTable } from "../../../../content/saved";
import type { QueryResult } from "../../../../engine/database";
import type { AnswerCheck } from "../../../../engine/grade";
import { RowCharacter, rowStyles } from "../../../_iso/row-character";
import { Highlighted } from "../../../_ui/highlighted";
import { paletteColor } from "../../../_ui/living-table";
import type { Message } from "../../../_ui/messages";
import { resultRows } from "../../../_ui/table-rows";
import styles from "./lesson.module.css";

const moods = { pass: "happy", problem: "sad", note: "asleep" } as const;

/** Warna tokoh saat tidak ada satu baris pun yang bermasalah. */
const NARRATOR = 3;

type Props = {
  message: Message;
  /** Membawa panggung ke langkah yang salah. */
  onCause?: () => void;
};

export function SpokenVerdict({ message, onCause, check, source }: Props & { check: AnswerCheck | null; source: SavedTable }) {
  return (
    <div className={styles.spoken}>
      <Verdict message={message} onCause={onCause} speaking />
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

export function Verdict({ message, onCause, speaking = false }: Props & { speaking?: boolean }) {
  return (
    <div className={styles.verdict} data-tone={message.tone}>
      <div className={styles.verdictHead}>
        <h2>{message.title}</h2>
        {onCause && <button type="button" onClick={onCause} className={styles.cause}>Lihat penyebabnya</button>}
      </div>
      <p><Highlighted text={message.detail} names={message.names} /></p>
      {message.original && <p className={styles.original}>{message.original}</p>}
      {speaking && (
        <svg className={styles.tail} viewBox="0 0 22 28" aria-hidden="true">
          <path d="M0 0 20 20 0 28" stroke="var(--brand-ink)" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
}
