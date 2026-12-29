/** Soal, editor, tombol, dan petunjuk dalam satu kartu. */
import { useState } from "react";
import type { Clue, Exercise } from "../../../../../content/schema";
import { SqlEditor } from "../../../../_ui/sql-editor";
import frame from "../lesson-frame.module.css";
import { ClueNote } from "./clue-note";
import styles from "./exercise.module.css";

type Props = {
  exercise: Exercise;
  /** Catatan kata, hanya di tantangan akhir. */
  clues?: Clue[];
  columns: string[];
  sql: string;
  busy: "loading" | "running" | null;
  solved: boolean;
  /** Bagian query yang sedang dikerjakan di panggung. */
  lit: readonly [number, number] | null;
  onPick: (position: number) => void;
  onChange: (sql: string) => void;
  onRun: () => void;
  onReset: () => void;
  onFocus: () => void;
};

const kinds: Record<Exercise["kind"], string> = { complete: "Lengkapi", write: "Tulis sendiri", fix: "Perbaiki", challenge: "Tantangan" };

const list = new Intl.ListFormat("id");

export function TaskCard({ exercise, clues, columns, sql, busy, solved, lit, onPick, onChange, onRun, onReset, onFocus }: Props) {
  return (
    <div className={styles.task}>
      <div className={styles.question}>
        <p className={styles.kind} data-kind={exercise.kind}>{kinds[exercise.kind]}</p>
        <h1>{exercise.title}</h1>
        <p className={styles.prompt}>{exercise.prompt}</p>
        <p className={styles.columns}>Tampilkan kolom {list.format(columns)}.</p>
      </div>
      <div className={styles.answer}>
        <div className={styles.editorLabel}>
          <p aria-hidden="true">Query-mu</p>
          {clues && <ClueNote clues={clues} />}
        </div>
        <SqlEditor value={sql} onChange={onChange} onRun={onRun} onFocus={onFocus} lit={lit} onPick={onPick} />
        <div className={styles.actions}>
          <button type="button" onClick={onRun} aria-disabled={busy !== null} className={frame.primary}>
            {busy === "loading" ? "Memuat…" : busy ? "Menjalankan…" : "Jalankan"}
          </button>
          <button type="button" onClick={onReset} className={frame.secondary}>Ulang dari awal</button>
          <span className={styles.shortcut}>Ctrl + Enter</span>
        </div>
        {!solved && <Hints hints={exercise.hints} />}
      </div>
    </div>
  );
}

/** Petunjuk dibuka satu per satu. */
function Hints({ hints }: { hints: string[] }) {
  const [shown, setShown] = useState(0);
  return (
    <div className={styles.hints}>
      {shown > 0 && (
        <ol aria-live="polite">{hints.slice(0, shown).map((hint) => <li key={hint}>{hint}</li>)}</ol>
      )}
      {shown < hints.length && (
        <button type="button" onClick={() => setShown(shown + 1)}>
          {shown === 0 ? "Butuh petunjuk?" : "Petunjuk berikutnya"}
        </button>
      )}
    </div>
  );
}
