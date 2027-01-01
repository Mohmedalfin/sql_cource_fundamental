# Bab "Meringkas penjualan"

Disetujui pemilik proyek pada 30 Desember 2026. Isinya sudah disetujui juga, di
`isi-meringkas-penjualan.md`. Bentuk nampannya juga, di halaman "Meringkas penjualan" pada
[kanvas desain](https://claude.ai/artifact/1HtrrFv9NE2SvsXxPBTPj6).

Tiap bagian dijelaskan dulu, dan dimulai setelah pemilik proyek setuju. Mulai bagian 2, tiap
bagian menghasilkan sesuatu yang bisa dicoba di browser.

- [x] **1. Data dan mesin.** Data awal baru, data tersembunyinya, dan animasi HAVING di mesin.
  Belum ada layar yang berubah. Hasilnya: jawaban semua soal bisa dibaca langkah demi langkah.
- [x] **2. Panggung nampan dan pelajaran 5.2.** GROUP BY dengan satu dan beberapa kolom: Materi,
  coba sendiri, dan enam soal. Pelajaran ini menjadi contoh, jadi tampilannya disetujui dulu
  sebelum lanjut. Dibuka dari peta bab, sekarang di `/belajar/meringkas-penjualan`.
  Selesai dibuat 30 Desember 2026, tampilannya menunggu persetujuan. WHERE, HAVING, dan LIMIT belum
  punya bentuk di panggung nampan, dan menyusul di bagian 4 dan 5.
- [x] **3. Pelajaran 5.1.** Satu nampan besar untuk lima fungsi. Peta enam pulaunya sudah dibuat
  lebih dulu bersama bagian 2, supaya kartu GROUP BY di beranda bisa dibuka. Pulau yang
  pelajarannya belum ada bertanda Segera. Selesai dibuat 30 Desember 2026, dari gambar yang disetujui.
- [x] **4. Pelajaran 5.3 dan 5.4.** WHERE dengan kolam, lalu HAVING dengan gerbang untuk satu nampan.
  Gambarnya di kanvas desain, papan 2, 3, dan 8 sampai 11. Semuanya disetujui, dan
  pelajarannya selesai dibuat 30 Desember 2026. Materi dengan empat langkah tidak menulis kalimat
  "Nomornya urutan kerja", dan judulnya satu baris, supaya tetap muat di layar laptop kecil.
- [x] **5. Pelajaran 5.5 dan 5.6.** Baris hasil yang bertukar tempat, LIMIT, dan tantangan akhir.
  Gambarnya di kanvas desain, papan 12 sampai 16. Semuanya disetujui, dan
  pelajarannya selesai dibuat 30 Desember 2026. Kolom pengurut mendapat tanda
  panah di judulnya. Baris yang terpotong LIMIT tidak masuk kolam, karena kolam hanya untuk yang
  tidak lolos WHERE atau HAVING; tempatnya tinggal garis putus-putus.

Pemeriksaan akhir digabung dengan bagian 8 di `bab-menyaring-baris.md`, di akhir proyek. Ukuran
layar, ponsel, keyboard, dan mode malam tetap diperiksa di tiap bagian.

## Yang belum ada di gambar

Dua bentuk ini diperlihatkan dulu sebagai gambar di bagiannya, sebelum pelajarannya diselesaikan:

- **Nampan dengan beberapa hitungan**, di bagian 2. 5.2 Soal 6 meminta COUNT, SUM, dan AVG sekaligus
  untuk tujuh nampan, jadi satu nampan butuh tiga nota.
- **Satu nampan berisi sepuluh baris**, di bagian 3. Semua soal 5.1 memakai bentuk ini.

## Cara membuatnya

**Data.** Data awal baru `kedai-senja-minggu`. Menu dan pelanggannya sama dengan
`kedai-senja-ramai`, lalu pesanannya diganti dengan minggu pertama Januari dan mendapat kolom `bayar`.
Data lama tidak disentuh, jadi bab "Menyaring baris" dan beranda tidak berubah.
Jawaban untuk 36 soalnya, termasuk yang hanya cocok karena kebetulan, ada di
`tests/content/sales-answers.ts`, dan diuji sebelum pelajarannya dibuat.

**Mesin.** Jenis langkah `having` di antara `group` dan `project`. PostgreSQL yang menentukan kelompok
mana yang lolos, termasuk jawaban “tidak diketahui”, dan nilai tiap syaratnya dipakai untuk kalimat di
gerbang. HAVING tanpa GROUP BY tetap hanya menampilkan hasil. Hitungan yang hanya dipakai di HAVING
ikut tercatat di kelompoknya, jadi notanya bisa menampilkannya.

**Panggung.** Letak nampan dihitung fungsi murni di `stage/`, terpisah dari `process.ts` yang mengurus
satu tabel. Query yang tidak dikelompokkan tetap memakai panggung sekarang. Kalau nampannya tidak muat,
nampannya digulir dengan cara yang sama seperti baris. "Lihat penyebabnya" berhenti di nampan yang salah.
Satu nampan tanpa GROUP BY (5.1) memakai panggung baris yang lama, dihitung di `stage/summary.ts`, supaya
gerbang WHERE dan kolamnya ikut terpakai.

**Yang tertulis di baris.** Di atas nampan, tiap baris hanya menampilkan satu nilai: isi kolom yang
sedang dihitung. Untuk `COUNT(*)`, yang tampil nama barisnya, atau totalnya kalau tidak punya nama.
Di satu nampan besar, id-nya ikut tertulis di kiri, dan `COUNT(*)` menampilkan nomor urut barisnya.

**Nota.** Hasil hitungan tertulis di kertas nota putih, sama siang dan malam. Warnanya didaftarkan di
`brand.css` bersama warna nampan.

**Kepala panggung.** Untuk query empat langkah, tombol "Data kedai, Yang diminta, Hasilmu" dirapatkan. Lima
langkah atau lebih tetap turun ke baris sendiri, seperti sekarang.

**Pesan error.** Tiga penjelasan baru: kolom yang lupa dikelompokkan, hitungan yang ditulis di WHERE,
dan judul AS yang dipakai di HAVING.

**Rata-rata.** AVG tanpa ROUND tampil paling banyak dua angka di belakang koma. Yang dinilai tetap
angka aslinya, jadi soal yang meminta dibulatkan tetap butuh ROUND.

**Coba sendiri.** Lima jenis baru, satu untuk tiap pelajaran. Hitungannya fungsi murni, dan tesnya
mencocokkan semua pilihannya dengan PostgreSQL, sama seperti bab sebelumnya.

**Nomor bab.** Alamatnya dulu `/belajar/5` (sekarang memakai nama, lihat `rapikan-struktur.md`), jadi nomor bab di `content/outline.ts` berubah dari 5.2 menjadi 5.

## Tes di tiap bagian

- Semua tes lama tetap lulus. Tes baru ditulis lebih dulu untuk mesin dan fungsi murni.
- Untuk tiap soal: solusi dinilai benar, isi awal belum benar, semua kesalahan yang dipancing
  ditolak, dan paling tidak dua jawaban kebetulan ditolak data tersembunyi.
- Panggung dicoba di 1366 × 650, 1280 × 600, dan 390 px, siang dan malam. Tidak ada yang terpotong.
