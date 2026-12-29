/** Enam pelajaran versi pertama, berurutan. Yang isinya sudah ada di modules/ bisa dibuka. */
import { lessons } from "./modules";
import { lessonPath } from "./paths";

export type OutlineItem = { id: string; title: string; command: string; summary: string; href: string | null };

const items = [
  { id: "1.2", title: "Menyiapkan tabel", command: "CREATE TABLE", summary: "Bikin tabel kosong yang menolak data berantakan." },
  { id: "3.2", title: "Menyaring baris", command: "WHERE", summary: "Pilih baris yang cocok, sisanya terbuang." },
  { id: "5.2", title: "Meringkas penjualan", command: "GROUP BY", summary: "Kumpulkan baris sejenis, lalu hitung isinya." },
  { id: "6.2", title: "Menggabungkan tabel", command: "INNER JOIN", summary: "Pasangkan baris yang kuncinya sama." },
  { id: "6.5", title: "Kenapa totalnya dobel?", command: "JOIN dan SUM", summary: "Temukan baris yang diam-diam terhitung berkali-kali." },
  { id: "8.3", title: "Ringkas dulu, baru gabungkan", command: "CTE", summary: "Perbaiki laporannya dengan dua langkah yang rapi." },
];

export const outline: OutlineItem[] = items.map((item) => ({
  ...item,
  href: lessons.some((lesson) => lesson.id === item.id) ? lessonPath(item.id) : null,
}));

/** Tujuan tombol Mulai Belajar. */
export const firstLesson = outline.find((item) => item.href)!.href!;
