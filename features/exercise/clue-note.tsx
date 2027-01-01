/** Catatan kata yang dibuka dari soal. Di laptop letaknya di atas panel data, supaya soal dan query tetap terbaca. */
import { useRef } from "react";
import type { Clue } from "@/content/schema";
import { ClueList } from "@/features/lesson/clue-list";
import frame from "@/features/lesson/lesson-frame.module.css";
import styles from "./clue-note.module.css";

export function ClueNote({ clues }: { clues: Clue[] }) {
  const note = useRef<HTMLDialogElement>(null);
  const close = () => note.current!.close();
  return (
    <>
      <button type="button" className={styles.opener} aria-haspopup="dialog" onClick={() => note.current!.showModal()}>Catatan kata</button>
      {/* Isinya memenuhi dialog, jadi tekanan yang sampai ke dialog berasal dari luar kotaknya. */}
      <dialog ref={note} aria-labelledby="judul-catatan" className={styles.note} onClick={(event) => { if (event.target === note.current) close(); }}>
        <div className={styles.inside}>
          <div className={styles.head}>
            <h2 id="judul-catatan">Catatan kata</h2>
            <button type="button" className={frame.secondary} onClick={close}>Tutup</button>
          </div>
          <ClueList clues={clues} />
        </div>
      </dialog>
    </>
  );
}
