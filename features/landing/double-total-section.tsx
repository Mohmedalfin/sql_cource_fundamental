"use client";

/** “Kenapa totalnya dobel?”: tiga langkah yang diputar saat bagiannya mulai terlihat. */
import { useCallback, useEffect, useRef } from "react";
import { formatValue } from "@/stage/read";
import type { DoubleTotalData } from "./data";
import { doubleTotalFrames } from "./double-total";
import { DoubleTotalScene } from "./double-total-scene";
import styles from "./landing.module.css";
import { usePlayback } from "@/features/animation/use-playback";

const steps = ["FROM", "JOIN", "SUM"];
const money = (value: number) => formatValue("total", value);

export function DoubleTotalSection({ data }: { data: DoubleTotalData }) {
  const { rows, actual, reported } = data;
  const { frame, play } = usePlayback(doubleTotalFrames(rows.length)[0]!);
  const scene = useRef<HTMLDivElement>(null);
  const replay = useCallback(() => play(doubleTotalFrames(rows.length)), [play, rows.length]);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      play(doubleTotalFrames(rows.length), 500);
    }, { threshold: 0.35 });
    observer.observe(scene.current!);
    return () => observer.disconnect();
  }, [play, rows.length]);

  const orders = rows.filter((row) => !row.copy);
  const repeated = rows.find((row) => row.copy)!;
  const times = rows.filter((row) => row.customer === repeated.customer).length;
  const stories = [
    <>Ada dua pesanan dari Sleman: {orders.map((row) => money(row.total)).join(" dan ")}. Totalnya {money(actual)}.</>,
    <>JOIN menyambung tiap pesanan ke isinya. {repeated.customer} memesan {times} menu, jadi pesanannya muncul <mark>{times} kali</mark>.</>,
    <>SUM menjumlahkan semua baris. Angka {money(repeated.total)} ikut terhitung <mark>{times} kali</mark>, bukan sekali.</>,
  ];

  return (
    <section className={styles.double} aria-labelledby="dobel">
      <Hills />
      <div className={styles.doubleInner}>
        <div className={styles.doubleText}>
          <h2 id="dobel" className={styles.heading}>Kenapa totalnya dobel?</h2>
          <p className={styles.lead}>
            Kasir mencatat {money(actual)}, laporannya bilang {money(reported)}. Query-nya jalan tanpa error, jadi
            kesalahannya tidak kelihatan. Di sini kelihatan.
          </p>
          <div className={styles.storyCard}>
            <div className={styles.track}>
              <div className={styles.rail} aria-hidden="true"><div style={{ width: `${frame.step * 50}%` }} /></div>
              <ol>
                {steps.map((name, index) => (
                  <li key={name}>
                    <button
                      type="button"
                      aria-current={frame.step === index ? "step" : undefined}
                      data-past={index < frame.step || undefined}
                      onClick={() => play(doubleTotalFrames(rows.length, index, index))}
                    >
                      <span aria-hidden="true" />
                      {name}
                    </button>
                  </li>
                ))}
              </ol>
            </div>
            <p className={styles.story} aria-live="polite">{stories[frame.step]}</p>
            <button type="button" className={styles.replay} onClick={replay}>Putar lagi</button>
          </div>
        </div>
        <div ref={scene} className={styles.doubleScene}><DoubleTotalScene data={data} frame={frame} /></div>
      </div>
    </section>
  );
}

const Hills = () => (
  <svg className={styles.hills} viewBox="0 0 1440 300" width="1440" height="300" aria-hidden="true">
    <path d="M-900 300V150C-500 90-200 60 60 92S420 190 700 128s560-60 800-10 600 30 900 60v122z" fill="var(--sky-mountain)" />
    <path d="M-900 300V210C-500 180-200 200 60 206S420 180 700 210s560-30 800-10 600 10 900 10v90z" fill="var(--sky-hill)" />
    <rect x="-900" y="236" width="3300" height="64" fill="var(--sky-ground)" />
  </svg>
);
