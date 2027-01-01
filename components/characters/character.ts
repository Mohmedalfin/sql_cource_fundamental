/** Bentuk satu tokoh baris. Tokoh baru: satu berkas di folder ini, lalu sambungkan di sprites.tsx. */
import type { ReactNode } from "react";

export const moods = ["awake", "sad", "asleep", "pool"] as const;
/** pool: sedang bersantai di kolam, tempat baris yang terbuang. */
export type Mood = (typeof moods)[number];
export type Face = (mood: Mood) => ReactNode;

/**
 * Badannya selalu balok panjang, supaya isi barisnya terbaca. Yang berbeda hanya bagian di bawah ini.
 * Warnanya dari `--row` (sisi atas), `--row-front`, dan `--row-side` milik barisnya, atau `--row` dan `--row-shade` di tabel.
 */
export type Character = {
  /** Balok miring, digambar untuk SIZE piksel per satuan. Titik nolnya di tepi atas balok. */
  iso: {
    /** Di belakang badan, dari sudut belakang: ekor. */
    back?: ReactNode;
    /** Di atas badan, dari sudut belakang. Tidak tampil kalau baloknya bertulisan. */
    top?: ReactNode;
    /** Di sisi depan badan, dalam satuan balok. Dibuat sepanjang MOST_LENGTH, lalu dipotong sepanjang baloknya. */
    front?: ReactNode;
    /**
     * Satu kaki dari tempatnya menginjak, dipasang dua di sisi yang terlihat. Tanpa ini tokohnya berkaki empat.
     * Atasnya masuk ke balik badan, supaya tidak terlepas saat badannya melompat.
     */
    leg?: ReactNode;
    /** Dari sudut depan, di bawah mata. */
    head: Face;
    eyes: Face;
    /** Jatuh ke tempatnya saat baris masuk kolam. */
    gear?: ReactNode;
  };
  /** Baris tabel. Kepalanya di kotak 44 × 24, dan sisi atas badannya di y = 8. */
  flat: {
    head?: Face;
    eyes: Face;
    /** Kotak 26 × 26 di belakang ujung kanan badan. */
    tail?: ReactNode;
    /** Kotak 17 × 44 yang melingkari badan saat di kolam, ditarik setinggi badannya. */
    around?: ReactNode;
  };
};
