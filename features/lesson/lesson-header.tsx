"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { lessonPath, type LessonStep } from "@/content/paths";
import { Logo } from "@/components/logo";
import { solvedOf, useLessonProgress } from "@/features/progress/progress";
import { SettingsMenu } from "@/features/settings/settings-menu";
import styles from "./lesson-frame.module.css";
import type { LessonInfo } from "./lesson-info";

/** `current` 0 adalah Materi atau halaman pembuka. Di ponsel nomornya tidak muat, jadi langkahnya dibuka lewat satu tombol. */
export function LessonHeader({ lesson: { address, title, chapter, opening, exercises }, current }: { lesson: LessonInfo; current: LessonStep }) {
  const solved = solvedOf(useLessonProgress(address));
  const finished = exercises.every((_, index) => solved.includes(index + 1));
  const marker = (step: LessonStep) => (step === current ? "page" : undefined);
  const { open, setOpen, menu } = useMenu();
  const here = current === "selesai" ? "Ringkasan" : current === 0 ? opening : `Soal ${current} dari ${exercises.length}`;
  return (
    <header className={styles.header}>
      <Logo className={styles.logo} />
      <p><Link href={chapter.href}>{chapter.title}</Link> <span aria-hidden="true">/</span> {title}</p>
      <nav aria-label="Langkah pelajaran" ref={menu}>
        <button type="button" className={styles.opener} aria-expanded={open} aria-controls="langkah-pelajaran" onClick={() => setOpen(!open)}>
          {here}
          <svg width="14" height="9" viewBox="0 0 14 9" aria-hidden="true">
            <path d="m2 2 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <div id="langkah-pelajaran" className={styles.links} data-open={open || undefined}>
          <Link href={chapter.href} className={styles.up}>Peta {chapter.title}</Link>
          <Link href={lessonPath(address)} aria-current={marker(0)}>{opening}</Link>
          {exercises.map((name, index) => {
            const number = index + 1;
            const done = solved.includes(number);
            return (
              <Link
                key={number}
                href={lessonPath(address, number)}
                title={name}
                aria-current={marker(number)}
                data-done={done || undefined}
              >
                <small>Soal {number}{done && ", sudah benar"} </small>
                <i aria-hidden="true">{number}</i>
                <span>{name}</span>
                {done && <Check />}
              </Link>
            );
          })}
          {(finished || current === "selesai") && (
            <Link href={lessonPath(address, "selesai")} aria-label="Ringkasan pelajaran" aria-current={marker("selesai")}>
              <svg width="16" height="18" viewBox="0 0 16 18" aria-hidden="true">
                <path d="M2 1.500v15" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
                <path d="M3.5 2.500q3-1.5 5.5 0t5.5 0v7.500q-3 1.5-5.5 0t-5.5 0z" fill="currentColor" />
              </svg>
              <span>Ringkasan</span>
            </Link>
          )}
        </div>
      </nav>
      <SettingsMenu />
    </header>
  );
}

/** Menunya menutup dengan Escape, atau dengan menekan tempat lain. */
function useMenu() {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      menu.current?.querySelector("button")?.focus();
    };
    const onPress = (event: PointerEvent) => {
      if (!menu.current?.contains(event.target as Node)) setOpen(false);
    };
    addEventListener("keydown", onKey);
    addEventListener("pointerdown", onPress);
    return () => {
      removeEventListener("keydown", onKey);
      removeEventListener("pointerdown", onPress);
    };
  }, [open]);
  return { open, setOpen, menu };
}

const Check = () => (
  <svg className={styles.check} viewBox="0 0 18 18" aria-hidden="true">
    <circle cx="9" cy="9" r="8" />
    <path d="m5.5 9.3 2.4 2.4 4.6-5" />
  </svg>
);
