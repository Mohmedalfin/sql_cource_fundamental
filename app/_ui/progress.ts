"use client";

/** Kemajuan user, disimpan di browser: query terakhir dan soal yang sudah benar. */
import { useCallback, useSyncExternalStore } from "react";
import type { LessonStep } from "../../content/paths";

const KEY = "barissql:kemajuan";

export type ExerciseProgress = { sql?: string; solved?: true };
/** Kuncinya nomor soal. */
export type LessonProgress = Record<number, ExerciseProgress>;
/** Kuncinya alamat pelajaran, misalnya "menyaring-baris/where". */
export type Progress = Record<string, LessonProgress>;
type Storage = { getItem(key: string): string | null; setItem(key: string, value: string): void };

const nothing: LessonProgress = {};
const nowhere: Progress = {};
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Dulu kuncinya nomor pelajaran. Daftar ini tidak perlu ditambah. */
const oldKeys: Record<string, string> = {
  "3.1": "menyaring-baris/select-from",
  "3.2": "menyaring-baris/where",
  "3.3": "menyaring-baris/and-or-not",
  "3.4": "menyaring-baris/between-in",
  "3.5": "menyaring-baris/like",
  "3.6": "menyaring-baris/null",
  "3.7": "menyaring-baris/tantangan-akhir",
  "5.1": "meringkas-penjualan/count-sum-avg",
  "5.2": "meringkas-penjualan/group-by",
  "5.3": "meringkas-penjualan/where-sebelum-group-by",
  "5.4": "meringkas-penjualan/having",
  "5.5": "meringkas-penjualan/order-by-limit",
  "5.6": "meringkas-penjualan/tantangan-akhir",
};

/** Isi penyimpanan bisa diubah siapa saja, jadi yang tidak dikenal dibuang. */
export function readProgress(text: string | null): Progress {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text ?? "{}");
  } catch {
    return {};
  }
  const progress: Progress = {};
  // Yang kuncinya masih nomor dibaca dulu, supaya yang lebih baru menimpanya.
  const entries = Object.entries(isRecord(parsed) ? parsed : {}).sort(([a], [b]) => Number(b in oldKeys) - Number(a in oldKeys));
  for (const [key, lesson] of entries) {
    if (!isRecord(lesson)) continue;
    const address = oldKeys[key] ?? key;
    const known: LessonProgress = { ...progress[address] };
    for (const [number, exercise] of Object.entries(lesson)) {
      if (!/^\d+$/.test(number) || !isRecord(exercise)) continue;
      const { sql, solved } = exercise;
      known[Number(number)] = { ...known[Number(number)], ...(typeof sql === "string" && { sql }), ...(solved === true && { solved }) };
    }
    progress[address] = known;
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

  const update = (address: string, number: number, change: (now: ExerciseProgress) => ExerciseProgress) => {
    load();
    const now = progress[address]?.[number] ?? {};
    const next = change(now);
    if (next.sql === now.sql && next.solved === now.solved) return;
    progress = { ...progress, [address]: { ...progress[address], [number]: next } };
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
    lesson(address: string): LessonProgress {
      return this.all()[address] ?? nothing;
    },
    /** `null` kembali ke isi awal soal. */
    saveQuery: (address: string, number: number, sql: string | null) =>
      update(address, number, ({ solved }) => ({ ...(sql !== null && { sql }), ...(solved && { solved }) })),
    markSolved: (address: string, number: number) => update(address, number, (now) => ({ ...now, solved: true })),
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
export const useLessonProgress = (address: string) =>
  useSyncExternalStore(subscribe, useCallback(() => progress.lesson(address), [address]), () => nothing);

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
