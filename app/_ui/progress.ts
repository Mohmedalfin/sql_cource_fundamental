"use client";

/** Kemajuan user, disimpan di browser: query terakhir dan soal yang sudah benar. */
import { useCallback, useSyncExternalStore } from "react";
import type { LessonStep } from "../../content/paths";

const KEY = "barissql:kemajuan";

export type ExerciseProgress = { sql?: string; solved?: true };
/** Kuncinya nomor soal. */
export type LessonProgress = Record<number, ExerciseProgress>;
/** Kuncinya nomor pelajaran. */
export type Progress = Record<string, LessonProgress>;
type Storage = { getItem(key: string): string | null; setItem(key: string, value: string): void };

const nothing: LessonProgress = {};
const nowhere: Progress = {};
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Isi penyimpanan bisa diubah siapa saja, jadi yang tidak dikenal dibuang. */
export function readProgress(text: string | null): Progress {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text ?? "{}");
  } catch {
    return {};
  }
  const progress: Progress = {};
  for (const [id, lesson] of Object.entries(isRecord(parsed) ? parsed : {})) {
    if (!isRecord(lesson)) continue;
    const known: LessonProgress = {};
    for (const [number, exercise] of Object.entries(lesson)) {
      if (!/^\d+$/.test(number) || !isRecord(exercise)) continue;
      const { sql, solved } = exercise;
      known[Number(number)] = { ...(typeof sql === "string" && { sql }), ...(solved === true && { solved }) };
    }
    progress[id] = known;
  }
  return progress;
}

export function createProgress(storage: () => Storage) {
  let progress: Progress = {};
  let text: string | null | undefined;
  const listeners = new Set<() => void>();

  /** Isinya hanya dibaca ulang kalau teksnya berubah, supaya objeknya tetap sama. */
  const load = () => {
    try {
      const saved = storage().getItem(KEY);
      if (saved === text) return;
      text = saved;
      progress = readProgress(saved);
    } catch {
      // Browser menolak menyimpan. Kemajuannya bertahan sampai halaman ditutup.
    }
  };

  const update = (id: string, number: number, change: (now: ExerciseProgress) => ExerciseProgress) => {
    load();
    const now = progress[id]?.[number] ?? {};
    const next = change(now);
    if (next.sql === now.sql && next.solved === now.solved) return;
    progress = { ...progress, [id]: { ...progress[id], [number]: next } };
    try {
      const saved = JSON.stringify(progress);
      storage().setItem(KEY, saved);
      text = saved;
    } catch {
      // Lihat load().
    }
    listeners.forEach((listener) => listener());
  };

  let loaded = false;
  return {
    all(): Progress {
      if (!loaded) load();
      loaded = true;
      return progress;
    },
    lesson(id: string): LessonProgress {
      return this.all()[id] ?? nothing;
    },
    /** `null` kembali ke isi awal soal. */
    saveQuery: (id: string, number: number, sql: string | null) =>
      update(id, number, ({ solved }) => ({ ...(sql !== null && { sql }), ...(solved && { solved }) })),
    markSolved: (id: string, number: number) => update(id, number, (now) => ({ ...now, solved: true })),
    /** Dipanggil saat tab lain menyimpan. */
    refresh() {
      load();
      listeners.forEach((listener) => listener());
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
  };
}

export const progress = createProgress(() => localStorage);

function subscribe(listener: () => void) {
  const onStorage = (event: StorageEvent) => { if (event.key === KEY || event.key === null) progress.refresh(); };
  addEventListener("storage", onStorage);
  const stop = progress.subscribe(listener);
  return () => {
    removeEventListener("storage", onStorage);
    stop();
  };
}

/** Di server dan saat halaman baru hidup, kemajuannya belum diketahui dan dianggap kosong. */
export const useLessonProgress = (id: string) =>
  useSyncExternalStore(subscribe, useCallback(() => progress.lesson(id), [id]), () => nothing);

/** Kemajuan semua pelajaran. */
export const useProgress = () => useSyncExternalStore(subscribe, () => progress.all(), () => nowhere);

export const solvedOf = (lesson: LessonProgress) =>
  Object.keys(lesson).map(Number).filter((number) => lesson[number]!.solved);

/** Soal setelahnya. Setelah soal terakhir, kembali ke yang belum benar, atau selesai. */
export function nextStep(current: number, solved: number[], total: number): LessonStep {
  if (current < total) return current + 1;
  for (let number = 1; number <= total; number++) if (!solved.includes(number)) return number;
  return "selesai";
}

/** Tempat melanjutkan pelajaran. 0 berarti belum pernah dibuka soalnya, jadi mulai dari Materi. */
export const resumeStep = (lesson: LessonProgress | undefined, total: number): LessonStep =>
  !lesson || Object.keys(lesson).length === 0 ? 0 : nextStep(total, solvedOf(lesson), total);
