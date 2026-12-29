import type { Metadata } from "next";
import Link from "next/link";
import { chapterPath, outline, startPath, type Chapter } from "../content/outline";
import { ChapterBadge } from "./_landing/chapter-badge";
import { doubleTotal, landingMenu } from "./_landing/data";
import { DoubleTotalSection } from "./_landing/double-total-section";
import { FilterPlayground } from "./_landing/filter-playground";
import styles from "./_landing/landing.module.css";
import { LessonArt } from "./_landing/lesson-art";
import { Sky, WaitingRows } from "./_landing/scenery";
import { Logo } from "./_ui/logo";
import { CafeCat } from "./_ui/scenery";

export const metadata: Metadata = {
  title: "BarisSQL | Belajar SQL sambil melihat datanya bergerak",
  description: "Tulis query, lalu ikuti tiap barisnya sampai kamu tahu dari mana angka itu datang. Gratis dan tanpa akun.",
};

export default function Home() {
  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <Sky />
        <header className={styles.header}>
          <Logo className={styles.logo} />
          <a href="#bab" className={styles.navLink}>Lihat semua bab</a>
        </header>
        <main className={styles.heroInner}>
          <section className={styles.words}>
            <h1 className={styles.title}>Belajar SQL sambil melihat datanya bergerak</h1>
            <p>Tulis query, lalu ikuti tiap barisnya sampai kamu tahu dari mana angka itu datang. Gratis dan tanpa akun.</p>
            <Link href={startPath} className={styles.primary}>Mulai Belajar</Link>
          </section>
          <FilterPlayground menu={landingMenu} />
        </main>
        <CafeCat className={styles.cat} />
      </div>

      <section className={styles.lessons} aria-labelledby="bab">
        <h2 id="bab" className={styles.heading}>Enam bab, dari tabel kosong sampai laporan yang benar</h2>
        <ul className={styles.grid}>
          {outline.map((chapter) => <li key={chapter.id}><ChapterCard chapter={chapter} /></li>)}
        </ul>
      </section>

      <DoubleTotalSection data={doubleTotal} />

      <section className={styles.closing} aria-labelledby="ajakan">
        <h2 id="ajakan" className={styles.heading}>Barisnya sudah siap. Tinggal kamu.</h2>
        <Link href={startPath} className={`${styles.primary} ${styles.sunny}`}>Mulai Belajar</Link>
        <WaitingRows />
      </section>
      <footer className={styles.footer}>
        <div>
          <Logo className={styles.logo} />
          <span>Gratis untuk dipakai siapa saja.</span>
        </div>
      </footer>
    </div>
  );
}

function ChapterCard({ chapter: { id, title, command, summary, lessons, open } }: { chapter: Chapter }) {
  const text = (
    <span className={styles.cardText}>
      <span className={styles.command}>{command}</span>
      <span className={styles.cardTitle}>{title}</span>
      <span className={styles.summary}>{summary}</span>
    </span>
  );
  if (!open) {
    return <div className={styles.card}><LessonArt id={id}><span className={styles.soon}>Segera</span></LessonArt>{text}</div>;
  }
  return (
    <Link href={chapterPath(id)} className={styles.card}>
      <LessonArt id={id}><ChapterBadge lessons={lessons.map((lesson) => ({ id: lesson.id, exercises: lesson.exercises }))} /></LessonArt>
      {text}
    </Link>
  );
}
