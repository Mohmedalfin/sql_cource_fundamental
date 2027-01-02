# Bab "Menggabungkan tabel"

Disetujui pemilik proyek pada 1 Januari 2027. Isinya sudah disetujui juga, di
`isi-menggabungkan-tabel.md`. Gambar contohnya juga, di halaman "Menggabungkan tabel" pada
[kanvas desain](https://claude.ai/artifact/1HtrrFv9NE2SvsXxPBTPj6#page-menggabungkan).

Tiap bagian dijelaskan dulu, dan dimulai setelah pemilik proyek setuju. Mulai bagian 2, tiap
bagian menghasilkan sesuatu yang bisa dicoba di browser. Bentuk yang belum digambar diperlihatkan
dulu sebagai gambar, sebelum pelajarannya dibuat.

- [x] **1. Data dan mesin.** Data awal baru beserta data tersembunyinya, kunci jawaban 36 soal, dan RIGHT,
  FULL, dan CROSS JOIN di mesin. Belum ada layar yang berubah. Hasilnya: jawaban semua soal bisa
  dibaca langkah demi langkah. Selesai dibuat 1 Januari 2027. 36 solusinya bisa dianimasikan, dan semua
  jawaban kebetulan di `tests/content/join-answers.ts` ditolak data tersembunyi.
- [x] **2. Panggung dua tabel dan pelajaran 6.1.** Dua tabel berdampingan, garis antar kunci, baris yang
  menyatu, dan kolam "tanpa pasangan". Kartu JOIN di beranda bisa dibuka, dan peta enam pulaunya jadi.
  Pulau yang pelajarannya belum ada bertanda Segera. Pelajaran ini menjadi contoh, jadi tampilannya
  disetujui dulu sebelum lanjut. Selesai dibuat 1 Januari 2027, menunggu tampilannya disetujui.
- [x] **3. Pelajaran 6.2.** Tiga dan empat tabel, dan nama pendek (alias). Selesai dibuat 2 Januari 2027.
  Gambarnya disetujui dulu. Kunci yang sudah selesai tugasnya tidak ditulis lagi di barisnya, dan labelnya tinggal
  nama pendek kalau tempatnya kurang. "Lihat penyebabnya" menunjuk JOIN yang salah walau JOIN-nya lebih dari satu.
- [ ] **4. Pelajaran 6.3.** LEFT dan RIGHT JOIN, separuh baris yang kosong, dan WHERE setelah JOIN.
- [ ] **5. Pelajaran 6.4.** Baris yang sudah menyatu naik ke nampan GROUP BY.
- [ ] **6. Pelajaran 6.5 dan 6.6.** FULL, CROSS, dan SELF JOIN, lalu tantangan akhir.

Pemeriksaan akhir digabung dengan bagian 8 di `bab-menyaring-baris.md`, di akhir proyek. Ukuran
layar, ponsel, keyboard, dan mode malam tetap diperiksa di tiap bagian.

## Yang belum ada di gambar

| Bagian | Yang digambar dulu |
|---|---|
| 2 | Coba sendiri 6.1, peta bab, dan "Lihat penyebabnya" saat pasangannya salah |
| 3 | Coba sendiri 6.2, dan deretan langkah untuk query terpanjang |
| 4 | Coba sendiri 6.3, dan baris dua warna di gerbang WHERE |
| 5 | Coba sendiri 6.4, dan baris dua warna yang naik ke nampan |
| 6 | SELF JOIN dan CROSS JOIN di panggung |

## Yang diukur sebelum bagian 1

Semua contoh, solusi, dan jawaban salah di `isi-menggabungkan-tabel.md` dijalankan di mesin sebelum diubah:

- 32 dari 36 solusi sudah bisa dibaca langkah demi langkah. Sisanya 6.3 Soal 5 (RIGHT), dan 6.5
  Soal 2, 3, dan 4 (CROSS dan FULL). Contoh Materi 6.5 juga belum.
- **Penyebab jawaban salah hampir belum ada untuk JOIN.** Dari 60 jawaban salah yang bisa dijalankan, baru 7 yang
  langkah penyebabnya ditemukan. Yang dibandingkan sekarang hanya baris yang hilang, sedangkan kesalahan JOIN
  lebih sering berupa pasangan yang salah dengan jumlah baris yang sama. Setelah bagian 1 menjadi 11.
- Query terpanjang, 6.4 Soal 6 dan 6.6 Soal 6, butuh delapan titik langkah.

## Cara membuatnya

**Data.** Data awal baru `kedai-senja-buku-baru`, berisi lima tabel. Data lama tidak disentuh, jadi beranda dan dua
bab sebelumnya tidak berubah. Kunci jawabannya di `tests/content/join-answers.ts`, sebentuk dengan
`sales-answers.ts`, dan diuji sebelum pelajarannya dibuat. Data tersembunyinya menolak jawaban yang hanya
cocok karena kebetulan, misalnya `id` yang disambungkan dengan `id`.

**Mesin.** Pasangan baris tetap ditentukan PostgreSQL, bukan dihitung ulang. RIGHT dan FULL menambah baris yang
sisi kirinya kosong. CROSS JOIN dan `FROM a, b` dibaca sebagai JOIN tanpa syarat. Langkah JOIN juga mencatat
jenisnya dan kolom kunci di ON, karena panggung hanya boleh membaca Trace. `NATURAL`, `USING`, dan hasil di
atas 50 baris tetap hanya menampilkan hasil.

**Panggung.** Letak dua tabel, garis, dan baris yang menyatu dihitung fungsi murni baru di `stage/join.ts`,
terpisah dari panggung satu tabel dan panggung nampan. Gerbang WHERE, kolam, dan nampan yang sudah ada
dipakai lagi untuk baris yang menyatu, tidak dibuat dua kali. Query satu tabel tetap memakai panggung sekarang.

**Warna tabel.** Satu peran warna untuk tiap tabel di `brand.css`, lengkap dengan nilai malamnya. Warnanya
mengikuti nama tabel, bukan urutannya di query, jadi pelanggan selalu biru. Pilihan warna baris di
Pengaturan tetap berlaku di panggung satu tabel.

**Langkah.** Tabel yang datang dan JOIN-nya menjadi satu titik, jadi deretannya terbaca FROM, JOIN, JOIN, WHERE,
dan seterusnya. Di ponsel hanya nama langkah yang sedang dibuka yang ditulis, seperti sekarang.

**Penyebab.** Bagian 2 membandingkan pasangannya: baris ini disambungkan ke siapa, dan seharusnya ke siapa.
Bagian 4 menambah baris yang seharusnya dijaga, dan bagian 5 menambah kelompok dan hitungan setelah JOIN.
"Lihat penyebabnya" berhenti di langkah JOIN yang salah dan menunjuk garisnya. Kalau penyebabnya tidak bisa
dipastikan, tombolnya tidak muncul.

**Pesan error.** Empat penjelasan baru: tabelnya belum disambungkan, kolom yang ada di dua tabel, nama asli
yang dipakai setelah diberi alias, dan CROSS JOIN yang diberi ON.

**Coba sendiri.** Lima jenis baru, satu untuk tiap pelajaran. Jenis yang lama membaca satu tabel, jadi
kerangkanya disiapkan dulu untuk beberapa tabel. Hitungannya fungsi murni, dan tesnya mencocokkan semua
pilihannya dengan PostgreSQL.

**Nomor bab.** Hanya untuk pengembang. Bab ini menjadi 6, dan "Kenapa totalnya dobel?" pindah dari 6.5 ke 6.7
karena 6.5 sekarang nomor pelajaran. Alamat halamannya tidak berubah. Nomor di PRD ikut disesuaikan
di bagian 2.

## Tes di tiap bagian

- Semua tes lama tetap lulus. Tes baru ditulis lebih dulu untuk mesin dan fungsi murni.
- Langkah terakhir tiap query sama dengan hasil aslinya. Semua jenis JOIN ditambahkan ke `tests/engine/corpus.ts`,
  termasuk kunci NULL, kunci kembar, dan tabel kosong.
- Untuk tiap soal: solusi dinilai benar, isi awal belum benar, semua kesalahan yang dipancing
  ditolak, dan paling tidak dua jawaban kebetulan ditolak data tersembunyi.
- Mulai bagian 2, tiap jawaban salah yang sudah disiapkan diperiksa: penyebabnya menunjuk langkah yang benar,
  atau tidak ditunjuk sama sekali.
- Panggung dicoba di 1366 × 650, 1280 × 600, dan 390 px, siang dan malam. Tidak ada yang terpotong.
