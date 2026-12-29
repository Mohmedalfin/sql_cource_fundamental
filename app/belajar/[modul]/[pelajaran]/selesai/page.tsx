import type { Metadata } from "next";
import Link from "next/link";
import { lessons } from "../../../../../content/modules";
import { outline } from "../../../../../content/outline";
import { lessonPath } from "../../../../../content/paths";
import { artBackground, LessonArt } from "../../../../_landing/lesson-art";
import { CafeCat } from "../../../../_ui/scenery";
import frame from "../lesson-frame.module.css";
import { LessonHeader } from "../lesson-header";
import { infoOf } from "../lesson-info";
import { LessonSky } from "../lesson-sky";
import { Achievement } from "./achievement";
import styles from "./finish.module.css";

type Props = { params: Promise<{ modul: string; pelajaran: string }> };

export const dynamicParams = false;
export const generateStaticParams = () =>
  lessons.map((lesson) => {
    const [modul, pelajaran] = lesson.id.split(".");
    return { modul: modul!, pelajaran: pelajaran! };
  });

async function lessonOf({ params }: Props) {
  const { modul, pelajaran } = await params;
  return lessons.find((lesson) => lesson.id === `${modul}.${pelajaran}`)!;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: `Ringkasan: ${(await lessonOf(props)).title} | BarisSQL` };
}

/** Selesai: apa yang sudah dikuasai, catatan untuk diingat, dan pelajaran berikutnya. */
export default async function Page(props: Props) {
  const lesson = await lessonOf(props);
  const next = outline[outline.findIndex((item) => item.id === lesson.id) + 1];
  return (
    <div className={`${frame.base} ${styles.page}`}>
      <div className={`${frame.sky} ${styles.top}`}>
        <LessonSky peak={false} />
        <LessonHeader lesson={infoOf(lesson)} current="selesai" />
        <Achievement lesson={infoOf(lesson)} heading={lesson.achievement} recap={lesson.recap} />
      </div>
      <div className={styles.after}>
        {next && (
          <section className={styles.next} style={{ background: artBackground(next.id) }} aria-label="Pelajaran berikutnya">
            <div className={styles.art}><LessonArt id={next.id} /></div>
            <div className={styles.words}>
              <p className={styles.command}>{next.command}{!next.href && <span>Segera</span>}</p>
              <h2>{next.title}</h2>
              <p>{next.summary}</p>
              {next.href
                ? <Link href={next.href} className={frame.primary}>Lanjut ke pelajaran ini</Link>
                : <Link href="/" className={frame.primary}>Kembali ke beranda</Link>}
            </div>
          </section>
        )}
        <section className={styles.again} aria-label="Mengulang">
          <div className={styles.words}>
            <h2>Mau mengulang?</h2>
            <p>Semua soal tetap terbuka, dan query terakhirmu tersimpan di browser ini.</p>
            <Link href={lessonPath(lesson.id, 1)} className={frame.secondary}>Buka lagi Soal 1</Link>
          </div>
          <CafeCat className={styles.cat} viewBox="20 24 340 164" />
        </section>
      </div>
    </div>
  );
}
