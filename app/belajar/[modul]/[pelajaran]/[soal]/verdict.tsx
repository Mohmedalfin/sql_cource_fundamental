/** Hasil penilaian, diucapkan oleh baris yang bermasalah. */
import Link from "next/link";
import type { SavedTable } from "../../../../../content/saved";
import type { QueryResult } from "../../../../../engine/database";
import type { AnswerCheck } from "../../../../../engine/grade";
import { colorByGroup } from "../../../../_ui/grouped";
import { Highlighted } from "../../../../_ui/highlighted";
import { paletteColor } from "../../../../_ui/living-table";
import type { Message } from "../../../../_ui/messages";
import { resultRows } from "../../../../_ui/table-rows";
import { Bubble, Speech } from "../speech";
import frame from "../lesson-frame.module.css";
import styles from "./exercise.module.css";

const moods = { pass: "happy", problem: "sad", note: "asleep" } as const;

/** Warna tokoh saat tidak ada satu baris pun yang bermasalah. */
const NARRATOR = 3;

type Props = {
  message: Message;
  /** Membawa panggung ke langkah yang salah. */
  onCause?: () => void;
  /** Tujuan setelah jawabannya benar. */
  onward?: { href: string; label: string };
};

export const SpokenVerdict = ({ message, onCause, onward, check, source }: Props & { check: AnswerCheck | null; source: SavedTable }) => (
  <Speech tone={message.tone} color={paletteColor(speakerColor(check, source))} mood={moods[message.tone]} cheering={message.tone === "pass"}>
    <Content message={message} onCause={onCause} onward={onward} />
  </Speech>
);

function speakerColor(check: AnswerCheck | null, source: SavedTable): number {
  if (check?.verdict.status !== "wrong" || !check.trace) return NARRATOR;
  const cells = { columns: source.columns.map((column) => column.name), rows: source.rows };
  const rows = resultRows(check.trace.result as QueryResult, check.expected, check.verdict.difference, cells, colorByGroup(check.trace.sql, cells));
  const problem = rows.find((row) => row.state === "missing") ?? rows.find((row) => row.state === "extra");
  return problem?.color ?? NARRATOR;
}

/** Tanpa tokohnya, untuk tab Data di ponsel. */
export const Verdict = ({ message, onCause, onward }: Props) => (
  <Bubble tone={message.tone}><Content message={message} onCause={onCause} onward={onward} /></Bubble>
);

const Content = ({ message, onCause, onward }: Props) => (
  <>
    <div className={styles.verdictHead}>
      <h2>{message.title}</h2>
      {onCause && <button type="button" onClick={onCause} className={styles.cause}>Lihat penyebabnya</button>}
    </div>
    <p><Highlighted text={message.detail} names={message.names} /></p>
    {message.original && <p className={styles.original}>{message.original}</p>}
    {onward && <Link href={onward.href} className={`${frame.primary} ${styles.onward}`}>{onward.label}</Link>}
  </>
);
