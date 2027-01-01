/** Enam bab di beranda, berurutan. Pelajaran yang isinya sudah ada di modules/ bisa dibuka. */
import { lessons as made } from "./modules";

export type OutlineLesson = {
  /** Nomor untuk pengembang. User tidak melihatnya. */
  id: string;
  /** Nama bab dan pelajarannya di alamat halaman. Kemajuan user juga disimpan dengan ini, jadi jangan diganti setelah dipakai orang. */
  address: string;
  title: string;
  summary: string;
  /** Banyaknya soal. 0 berarti pelajarannya belum jadi. */
  exercises: number;
};
export type Chapter = { id: string; /** Alamat peta belajarnya. */ path: string; title: string; command: string; summary: string; /** Kalimat di atas petanya. */ goal: string; lessons: OutlineLesson[]; open: boolean };

const chapter = (id: string, slug: string, title: string, command: string, summary: string, goal = "", lessons: [id: string, slug: string, title: string, summary: string][] = []): Chapter => ({
  id, path: `/belajar/${slug}`, title, command, summary, goal,
  lessons: lessons.map(([lesson, place, name, idea]) => ({
    id: lesson, address: `${slug}/${place}`, title: name, summary: idea,
    exercises: made.find((item) => item.id === lesson)?.exercises.length ?? 0,
  })),
  open: lessons.some(([lesson]) => made.some((item) => item.id === lesson)),
});

export const outline: Chapter[] = [
  chapter("1.2", "menyiapkan-tabel", "Menyiapkan tabel", "CREATE TABLE", "Bikin tabel kosong yang menolak data berantakan."),
  chapter("3", "menyaring-baris", "Menyaring baris", "WHERE", "Pilih baris yang cocok, sisanya terbuang.", "Belajar memilih baris dari satu tabel.", [
    ["3.1", "select-from", "SELECT dan FROM", "Pilih tabelnya, lalu kolomnya."],
    ["3.2", "where", "WHERE dan pembanding", "Uji tiap baris dengan satu syarat."],
    ["3.3", "and-or-not", "AND, OR, dan NOT", "Gabungkan beberapa syarat."],
    ["3.4", "between-in", "BETWEEN dan IN", "Saring dengan rentang dan daftar."],
    ["3.5", "like", "LIKE", "Cari teks yang mirip."],
    ["3.6", "null", "NULL", "Temukan nilai yang belum diisi."],
    ["3.7", "tantangan-akhir", "Tantangan akhir", "Jawab pertanyaan pemilik kedai."],
  ]),
  chapter("5", "meringkas-penjualan", "Meringkas penjualan", "GROUP BY", "Kumpulkan baris sejenis, lalu hitung isinya.", "Belajar meringkas banyak baris menjadi laporan.", [
    ["5.1", "count-sum-avg", "COUNT, SUM, AVG, MIN, dan MAX", "Hitung semua baris sekaligus."],
    ["5.2", "group-by", "GROUP BY", "Satu nampan untuk tiap nilai."],
    ["5.3", "where-sebelum-group-by", "WHERE sebelum GROUP BY", "Pilih baris yang ikut dihitung."],
    ["5.4", "having", "HAVING, dan bedanya dengan WHERE", "Saring nampannya, bukan barisnya."],
    ["5.5", "order-by-limit", "ORDER BY dan LIMIT", "Urutkan, lalu ambil yang teratas."],
    ["5.6", "tantangan-akhir", "Tantangan akhir", "Susun laporan untuk pemilik kedai."],
  ]),
  chapter("6", "menggabungkan-tabel", "Menggabungkan tabel", "JOIN", "Pasangkan baris yang kuncinya sama.", "Belajar menjawab pertanyaan yang datanya ada di beberapa tabel.", [
    ["6.1", "inner-join", "INNER JOIN dan ON", "Pasangkan baris yang kuncinya sama."],
    ["6.2", "alias", "Alias dan JOIN banyak tabel", "Sambungkan tiga tabel dengan nama pendek."],
    ["6.3", "left-join", "LEFT JOIN dan RIGHT JOIN", "Jaga baris yang tidak punya pasangan."],
    ["6.4", "join-where-group-by", "JOIN dengan WHERE dan GROUP BY", "Saring dan ringkas baris yang sudah menyatu."],
    ["6.5", "full-cross-self", "FULL, CROSS, dan SELF JOIN", "Tiga JOIN untuk kebutuhan khusus."],
    ["6.6", "tantangan-akhir", "Tantangan akhir", "Pilih sendiri tabel dan JOIN-nya."],
  ]),
  chapter("6.7", "total-dobel", "Kenapa totalnya dobel?", "JOIN dan SUM", "Temukan baris yang diam-diam terhitung berkali-kali."),
  chapter("8.3", "ringkas-dulu", "Ringkas dulu, baru gabungkan", "CTE", "Perbaiki laporannya dengan dua langkah yang rapi."),
];

export const chapterOf = (lessonId: string) => outline.find((item) => item.lessons.some((lesson) => lesson.id === lessonId))!;

const listed = outline.flatMap((item) => item.lessons);
export const addressOf = (lessonId: string) => listed.find(({ id }) => id === lessonId)!.address;

/** Pelajaran di sebuah alamat, atau undefined kalau alamatnya tidak dikenal atau isinya belum ada. */
export function lessonAt(address: string) {
  const id = listed.find((lesson) => lesson.address === address)?.id;
  return made.find((lesson) => lesson.id === id);
}

/** Tujuan tombol Mulai Belajar. */
export const startPath = outline.find((item) => item.open)!.path;
