# Pelajaran 3.2, WHERE

Desain disetujui 29 Des 2026. Bagian 3 dan seterusnya disusun ulang mengikuti desain
itu. Tiap bagian dimulai setelah pemilik proyek setuju.

- [x] **1. Penilai dan isi Soal 1.** Format pelajaran (Zod), data tersembunyi,
  `engine/grade.ts`, dan pesan `check` di worker.
- [x] **2. Layar kerja, tampilan lama.** Soal, tabel data, editor CodeMirror,
  perbandingan hasil. Alurnya dipakai terus, tampilannya diganti di bagian 3.
- [x] **3. Tampilan baru layar soal.** Huruf, warna, dan tokoh baris sebagai komponen.
  Soal dan query di kiri, data di kanan, dua tab di ponsel, kotak penilaian
  dengan tokoh yang berbicara. Hasilmu masih menampilkan hasil akhirnya saja.
- [x] **4. Hasilmu dan Lihat penyebabnya.** Gerbang WHERE, kolam, dan baris yang
  salah ditandai, semuanya dibaca dari Trace query user. Bagian query yang sedang
  dikerjakan disorot di editor, dan mengkliknya membawa panggung ke langkahnya.
- [x] **5. Materi.** Penjelasan dengan tabel yang bergerak, dan bagian
  “Ganti tandanya”. Pelajaran sekarang dibuka di Materi, `/belajar/3/2`, dan Soal 1
  di `/belajar/3/2/1`.
- [x] **6. Soal 2 sampai 4 dan layar Selesai.** Pindah antarsoal. Soal yang
  sudah benar dan query terakhir disimpan di browser. Selesai di `/belajar/3/2/selesai`.
  Alamatnya sekarang memakai nama, lihat `rapikan-struktur.md`.
- [x] **7. Pemeriksaan.** 390 px, laptop 1280 × 720 sampai 1920 × 1080, keyboard,
  internet pelan dan putus, build produksi, semua tes. Hasilnya di bawah.
- **Dicoba orang lain** menunggu bab lengkapnya, lihat `bab-menyaring-baris.md` bagian 8.

Peta belajar dibuat saat pelajaran kedua ada. Landing page sudah dibuat lebih dulu atas
permintaan pemilik proyek; tokoh barisnya di `components/iso/` dipakai lagi di sini. Sampai
Peta ada, tombol Mulai Belajar langsung membuka pelajaran 3.2. Tombol “Traktir kopi”
dipasang setelah alamat donasinya ada.

## Hasil pemeriksaan, 29 Des 2026

- axe-core di enam halaman dan lima ukuran layar (390, 768, 1280, 1366, 1920), termasuk
  jawaban salah, benar, kosong, dan error: tidak ada temuan tersisa.
- Satu soal bisa diselesaikan hanya dengan keyboard, dan fokusnya selalu terlihat.
- `pglite.data` 6,3 MB tidak dikompresi oleh `next start`, dan mungkin juga oleh hosting.
  Sekarang dikompresi `scripts/copy-wasm.mjs` menjadi 2,1 MB dan dibuka di worker.
- Unduhan yang lebih dari 1,5 detik dijelaskan di kotak penilaian. Batas memuat database
  menjadi 3 menit, supaya cukup untuk internet pelan.
- Yang dites hanya Chromium. Safari dan Firefox belum dicoba.

## Cara membuat panggungnya

- Posisi baris untuk FROM, WHERE, dan SELECT dihitung fungsi murni di `stage/`
  dari Trace, dan dites tanpa browser. Tidak ada hasil WHERE yang dihitung
  ulang di tampilan.
- `stage/process.ts` hanya untuk query satu tabel tanpa JOIN dan GROUP BY. Query lain
  menampilkan tabel hasilnya, sampai adegannya dibuat di pelajaran 5.2 dan 6.2.
- Kalimat ujian di gerbang, misalnya `15.000 > 15.000 ?`, dari `tests` di langkah
  WHERE. Syarat yang digabung AND diuji satu per satu. Hasil ujiannya dari PostgreSQL.
- Penyebab jawaban salah dicari `engine/diagnose/cause.ts` dengan membandingkan baris
  asal yang tersisa di query user dan di solusi. Kalau tidak ada langkah yang membuang
  atau meloloskan baris yang salah, misalnya WHERE belum ditulis, tombol Lihat
  penyebabnya tidak muncul.
- Contoh di Materi diputar dari Trace tersimpan (`savedDemo`), jadi database tidak
  dimuat. Temponya lebih pelan dari Hasilmu, dan baru mulai saat panggungnya terlihat.
  Dengan gerak dikurangi, contohnya diam sampai user memilih langkah.
- Panah kiri dan kanan mengganti langkah, R mengulang, di Materi dan di Hasilmu.
- Siapa yang ikut di “Ganti tandanya” dihitung `features/playground/signs.ts`, dan tesnya
  mencocokkan keenam tanda dengan PostgreSQL.
- Kemajuan disimpan `features/progress/progress.ts` di `localStorage`, kunci `barissql:kemajuan`:
  query terakhir dan tanda benar per nomor soal. Kalau browser menolak menyimpan,
  kemajuannya bertahan sampai halaman ditutup.
- Semua soal terbuka. Setelah soal terakhir, tombolnya menuju soal yang belum benar,
  atau ke Selesai. Tombol ke Selesai di kepala halaman muncul setelah semuanya benar.
- Satu database dipakai seluruh pelajaran (`engine-provider.tsx` di `layout.tsx`), jadi
  tidak dimuat ulang di tiap soal.
- Selama pelajaran berikutnya belum ada, kartunya di Selesai bertanda Segera dan
  tombolnya kembali ke beranda. Kartu “Mau mengulang?” menempati tempat “Traktir kopi”
  sampai alamat donasinya ada.
- Penilaian muncul setelah prosesnya selesai diputar. Dengan gerak dikurangi, atau
  tabel lebih dari 12 baris, baris tidak diuji satu per satu.
- `Stage.tsx` yang lama tetap dipakai `/contoh/total-dobel` sampai adegan JOIN dan
  GROUP BY digambar ulang untuk pelajaran 5.2 dan 6.2.
- Query dengan coverage `"result_only"` hanya menampilkan tabel hasilnya.

## Keputusan penilaian

- Nama dan urutan kolom ikut dinilai. Kolom yang hanya terbalik dilaporkan
  sebagai terbalik, bukan salah.
- Baris kembar dihitung satu per satu. 20 dan 20.00 dianggap sama.
- Urutan baris hanya dinilai kalau `ordered: true`.
- Data tersembunyi dipasang di dalam transaksi yang selalu dibatalkan, jadi tidak
  perlu database kedua.
- Soal SELECT hanya menjalankan satu SELECT dan tidak bisa mengubah data.
  Penilaian CREATE TABLE menyusul bersama pelajaran 1.2.
- `IS NULL` tidak dipakai di 3.2, karena baru diajarkan di 4.1.
- Baris yang hanya punya nomor disebut dengan nama tabelnya, misalnya “pesanan 2”.
