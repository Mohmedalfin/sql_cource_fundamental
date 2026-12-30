/** Enam bab di beranda, berurutan. Pelajaran yang isinya sudah ada di modules/ bisa dibuka. */
import { lessons as made } from "./modules";

export type OutlineLesson = {
  id: string;
  title: string;
  summary: string;
  /** Banyaknya soal. 0 berarti pelajarannya belum jadi. */
  exercises: number;
};
export type Chapter = { id: string; title: string; command: string; summary: string; /** Kalimat di atas petanya. */ goal: string; lessons: OutlineLesson[]; open: boolean };

const chapter = (id: string, title: string, command: string, summary: string, goal = "", lessons: [id: string, title: string, summary: string][] = []): Chapter => ({
  id, title, command, summary, goal,
  lessons: lessons.map(([lesson, name, idea]) => ({
    id: lesson, title: name, summary: idea,
    exercises: made.find((item) => item.id === lesson)?.exercises.length ?? 0,
  })),
  open: lessons.some(([lesson]) => made.some((item) => item.id === lesson)),
});

export const outline: Chapter[] = [
  chapter("1.2", "Menyiapkan tabel", "CREATE TABLE", "Bikin tabel kosong yang menolak data berantakan."),
  chapter("3", "Menyaring baris", "WHERE", "Pilih baris yang cocok, sisanya terbuang.", "Belajar memilih baris dari satu tabel.", [
    ["3.1", "SELECT dan FROM", "Pilih tabelnya, lalu kolomnya."],
    ["3.2", "WHERE dan pembanding", "Uji tiap baris dengan satu syarat."],
    ["3.3", "AND, OR, dan NOT", "Gabungkan beberapa syarat."],
    ["3.4", "BETWEEN dan IN", "Saring dengan rentang dan daftar."],
    ["3.5", "LIKE", "Cari teks yang mirip."],
    ["3.6", "NULL", "Temukan nilai yang belum diisi."],
    ["3.7", "Tantangan akhir", "Jawab pertanyaan pemilik kedai."],
  ]),
  chapter("5", "Meringkas penjualan", "GROUP BY", "Kumpulkan baris sejenis, lalu hitung isinya.", "Belajar meringkas banyak baris menjadi laporan.", [
    ["5.1", "COUNT, SUM, AVG, MIN, dan MAX", "Hitung semua baris sekaligus."],
    ["5.2", "GROUP BY", "Satu nampan untuk tiap nilai."],
    ["5.3", "WHERE sebelum GROUP BY", "Pilih baris yang ikut dihitung."],
    ["5.4", "HAVING, dan bedanya dengan WHERE", "Saring nampannya, bukan barisnya."],
    ["5.5", "ORDER BY dan LIMIT", "Urutkan, lalu ambil yang teratas."],
    ["5.6", "Tantangan akhir", "Susun laporan untuk pemilik kedai."],
  ]),
  chapter("6.2", "Menggabungkan tabel", "INNER JOIN", "Pasangkan baris yang kuncinya sama."),
  chapter("6.5", "Kenapa totalnya dobel?", "JOIN dan SUM", "Temukan baris yang diam-diam terhitung berkali-kali."),
  chapter("8.3", "Ringkas dulu, baru gabungkan", "CTE", "Perbaiki laporannya dengan dua langkah yang rapi."),
];

export const chapterOf = (lessonId: string) => outline.find((item) => item.lessons.some((lesson) => lesson.id === lessonId))!;

/** Peta belajar sebuah bab. */
export const chapterPath = (id: string) => `/belajar/${id}`;

/** Tujuan tombol Mulai Belajar. */
export const startPath = chapterPath(outline.find((item) => item.open)!.id);
