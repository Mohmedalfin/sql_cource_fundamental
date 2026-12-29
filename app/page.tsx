import type { Metadata } from "next";
import Link from "next/link";
import { firstLesson, outline, type OutlineItem } from "../content/outline";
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
          <a href="#pelajaran" className={styles.navLink}>Lihat semua pelajaran</a>
        </header>
        <main className={styles.heroInner}>
          <section className={styles.words}>
            <h1 className={styles.title}>Belajar SQL sambil melihat datanya bergerak</h1>
            <p>Tulis query, lalu ikuti tiap barisnya sampai kamu tahu dari mana angka itu datang. Gratis dan tanpa akun.</p>
            <Link href={firstLesson} className={styles.primary}>Mulai Belajar</Link>
          </section>
          <FilterPlayground menu={landingMenu} />
        </main>
        <CafeCat className={styles.cat} />
      </div>

      <section className={styles.lessons} aria-labelledby="pelajaran">
        <h2 id="pelajaran" className={styles.heading}>Enam pelajaran, dari tabel kosong sampai laporan yang benar</h2>
        <ul className={styles.grid}>
          {outline.map((item) => <li key={item.id}><LessonCard item={item} /></li>)}
        </ul>
      </section>

      <DoubleTotalSection data={doubleTotal} />

      <section className={styles.closing} aria-labelledby="ajakan">
        <h2 id="ajakan" className={styles.heading}>Barisnya sudah siap. Tinggal kamu.</h2>
        <Link href={firstLesson} className={`${styles.primary} ${styles.sunny}`}>Mulai Belajar</Link>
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

function LessonCard({ item }: { item: OutlineItem }) {
  const text = (
    <span className={styles.cardText}>
      <span className={styles.command}>{item.command}</span>
      <span className={styles.cardTitle}>{item.title}</span>
      <span className={styles.summary}>{item.summary}</span>
    </span>
  );
  if (!item.href) {
    return <div className={styles.card}><LessonArt id={item.id}><span className={styles.soon}>Segera</span></LessonArt>{text}</div>;
  }
  return (
    <Link href={item.href} className={styles.card}>
      <LessonArt id={item.id}>{item.href === firstLesson && <span className={styles.start}>Mulai dari sini</span>}</LessonArt>
      {text}
    </Link>
  );
}
