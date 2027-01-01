/** Halaman pembuka tantangan akhir: pertanyaannya bercampur, jadi yang dibawa hanya catatan. */
import Link from "next/link";
import { addressOf } from "@/content/outline";
import { lessonPath } from "@/content/paths";
import type { Challenge } from "@/content/schema";
import { RowCharacter } from "@/components/iso/row-character";
import { summarizes } from "@/features/animation/grouped";
import { paletteColor } from "@/features/animation/living-table";
import { ClueList } from "./clue-list";
import frame from "./lesson-frame.module.css";
import { LessonHeader } from "./lesson-header";
import { infoOf } from "./lesson-info";
import { LessonSky } from "./lesson-sky";
import styles from "./opening.module.css";
import { RecapList } from "./recap-list";
import { RequestSpeech } from "./speech";

export const Opening = ({ lesson }: { lesson: Challenge }) => (
  <div className={`${frame.base} ${frame.sky}`}>
    <LessonSky peak={false} />
    <LessonHeader lesson={infoOf(lesson)} current={0} />
    <main className={styles.main}>
      <div className={styles.left}>
        <RequestSpeech><p>{lesson.request}</p></RequestSpeech>
        <div className={styles.told}>
          <h1>{lesson.heading}</h1>
          <RecapList notes={lesson.recap} />
          <Link href={lessonPath(addressOf(lesson.id), 1)} className={frame.primary}>Kerjakan Soal 1</Link>
        </div>
        {/* Kalau semua pertanyaannya diringkas, barisnya menunggu di nampan yang notanya belum diisi. */}
        <div className={styles.crowd} data-tray={lesson.exercises.every(({ solution }) => summarizes(solution)) || undefined} aria-hidden="true">
          {lesson.exercises.map(({ title }, index) => (
            <svg key={title} viewBox="-87 -52 119 120"><RowCharacter unit={31} length={3} color={paletteColor(index)} legs /></svg>
          ))}
          <b>?</b>
        </div>
      </div>
      <section className={styles.notes} aria-labelledby="catatan-kata">
        <h2 id="catatan-kata">Catatan kata</h2>
        <p>Bisa dibuka lagi dari setiap soal.</p>
        <ClueList clues={lesson.clues} />
      </section>
    </main>
  </div>
);
