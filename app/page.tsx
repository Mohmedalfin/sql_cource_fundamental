import type { Metadata } from "next";
import Link from "next/link";
import { outline, startPath, type Chapter } from "@/content/outline";
import { ChapterBadge } from "@/features/landing/chapter-badge";
import { CreatorLink } from "@/features/landing/creator";
import { doubleTotal, landingMenu } from "@/features/landing/data";
import { DoubleTotalSection } from "@/features/landing/double-total-section";
import { FilterPlayground } from "@/features/landing/filter-playground";
import { Footer } from "@/features/landing/footer";
import styles from "@/features/landing/landing.module.css";
import { LessonArt } from "@/features/landing/lesson-art";
import { Sky, WaitingRows } from "@/features/landing/scenery";
import { SettingsMenu } from "@/features/settings/settings-menu";
import { Logo } from "@/components/logo";
import { CafeCompanion } from "@/components/scenery";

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
          <div className={styles.headerEnd}>
            <a href="#bab" className={styles.navLink}>
              <span className={styles.longLabel}>Lihat semua bab</span><span className={styles.shortLabel}>Semua bab</span>
            </a>
            <CreatorLink />
            <SettingsMenu />
          </div>
        </header>
        <main className={styles.heroInner}>
          <section className={styles.words}>
            <h1 className={styles.title}>Belajar SQL sambil melihat datanya bergerak</h1>
            <p>Tulis query, lalu ikuti tiap barisnya sampai kamu tahu dari mana angka itu datang. Gratis dan tanpa akun.</p>
            <Link href={startPath} className={styles.primary}>Mulai Belajar</Link>
          </section>
          <FilterPlayground menu={landingMenu} />
        </main>
        <CafeCompanion className={styles.companion} />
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
      <Footer />
    </div>
  );
}

function ChapterCard({ chapter: { id, path, title, command, summary, lessons, open } }: { chapter: Chapter }) {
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
    <Link href={path} className={styles.card}>
      <LessonArt id={id}><ChapterBadge lessons={lessons.map((lesson) => ({ address: lesson.address, exercises: lesson.exercises }))} first={path === startPath} /></LessonArt>
      {text}
    </Link>
  );
}
