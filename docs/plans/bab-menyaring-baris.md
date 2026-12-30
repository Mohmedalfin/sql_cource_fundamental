# Bab "Menyaring baris"

Isinya disetujui 29 Des 2026, di `isi-menyaring-data.md`. Tiap bagian di bawah dimulai
setelah pemilik proyek setuju. Mulai bagian 3, tiap bagian menghasilkan sesuatu yang bisa
dicoba di browser.

- [x] **1. Data dan panggung sepuluh baris.** Data awal baru khusus bab ini, data
  tersembunyinya, dan panggung yang tetap muat di laptop kecil. Dikerjakan pertama karena
  paling berisiko.
- [x] **2. Kalimat di gerbang.** Alasan untuk OR, NOT, BETWEEN, IN, LIKE, dan IS NULL,
  jawaban “tidak diketahui” untuk NULL, dan `!=` tampil seperti yang ditulis user.
- [x] **3. Pelajaran 3.2 versi baru.** Materi enam bagian dan enam soal. Pelajaran ini
  menjadi contoh untuk yang lain, jadi tampilannya disetujui dulu sebelum lanjut.
- [x] **4. Halaman bab.** Daftar tujuh pelajaran di `/belajar/3`, kemajuan di kartu
  beranda, dan jalan dari satu pelajaran ke pelajaran berikutnya. Pelajaran yang belum
  jadi bertanda Segera.
- [x] **5. Pelajaran 3.1 dan 3.3.** Coba sendiri: menyalakan kolom, dan menggabung dua syarat.
- [x] **6. Pelajaran 3.4 dan 3.5.** Coba sendiri: menggeser batas harga, dan menyusun pola.
- [x] **7. Pelajaran 3.6 dan 3.7.** Coba sendiri: menguji NULL. Lalu tantangan akhir dan
  catatan kata yang bisa dibuka dari setiap soal.
- [ ] **8. Pemeriksaan.** 390 px, laptop 1280 × 600 sampai 1920 × 1080, keyboard, build
  produksi, semua tes. Setelah itu dipasang online dan dicoba orang lain, `uji-coba.md`.

## Cara membuatnya

**Data.** Data awal baru `kedai-senja-ramai` di `content/seeds/`: baris 1 sampai 6 di menu dan 1
sampai 5 di pelanggan sama dengan `kedai-senja`, supaya ceritanya tetap satu. Bab lain dan
beranda tetap memakai `kedai-senja`, jadi angka 325.000 di beranda tidak berubah. Data
tersembunyinya harus menolak jawaban yang cocok karena kebetulan, misalnya
`id IN (6, 10)` untuk menu yang diawali Teh.

**Panggung.** Ukuran baris dan hurufnya tetap seperti sekarang. Kalau sepuluh baris tidak
muat, panggungnya menjadi jendela yang bergeser mengikuti baris yang diuji. Baris yang sudah
lewat bisa dilihat lagi dengan menggulir atau menekan tombol "↑ 4 baris di atas". Saat kolamnya
penuh, yang terlihat 6 baris di 1280 × 600 dan 1366 × 650, 7 di 1280 × 720, dan semuanya di
1920 × 950. Kolam tetap dua deret berisi tiga tokoh. Kalau yang terbuang lebih dari enam, tempat
terakhir menjadi "+3 lainnya", dan baris yang salah dibuang selalu mendapat tempat lebih dulu.
"Lihat penyebabnya" langsung berhenti di baris yang bermasalah.

**Kalimat gerbang.** Hasil ujian tetap dari PostgreSQL. Yang ditambah di
`engine/trace/conditions.ts` hanya jenis syarat dan nilainya, lalu kalimatnya disusun di
`features/animation/condition-text.ts`. Untuk OR, tiap bagian diuji sendiri, dan gerbang menampilkan
jawaban masing-masing. Kalau syaratnya lebih dari dua, hanya yang menentukan yang disebut, supaya
kalimatnya tetap dua baris. Parser mengubah `!=` menjadi `<>`, jadi tandanya dibaca lagi dari
teks query lewat posisinya, yang dihitung dalam byte.

**Tekan baris.** Di langkah WHERE, menekan baris mana pun memindahkan gerbang ke baris itu, dan
kalimatnya tetap tampil sampai user pindah. Berlaku di Materi dan latihan, juga untuk baris di
kolam. Dengan keyboard: Tab ke baris, lalu panah atas dan bawah. Kecepatan prosesnya tidak berubah.

**Format pelajaran.** Di `content/schema.ts`, Materi mendapat `request`, `rules`, `play`,
`trap`, dan `recap`. `play` adalah salah satu dari enam jenis: kolom, tanda, gabungan,
rentang, pola, atau NULL. Hasil tiap contoh disimpan mesin seperti Trace contoh, jadi database
tetap baru dimuat saat Jalankan ditekan.

Tantangan akhir (3.7) memakai `defineChallenge`: tanpa Materi, hanya halaman pembuka dengan
`clues`, yaitu catatan kata yang juga dibuka dari setiap soalnya.

**Coba sendiri.** Siapa yang ikut dihitung fungsi murni di `features/playground/`, dan tesnya
mencocokkan semua pilihannya dengan PostgreSQL, seperti `signs.ts` sekarang.

**Kepala pelajaran.** Enam soal, Materi, dan bendera tidak muat di 390 px. Di ponsel
angkanya diganti dengan “Soal 2 dari 6” yang membuka daftar. Judul bab di sebelah logo
menjadi jalan kembali ke halaman bab.

**Kemajuan yang sudah tersimpan.** Nomor pelajaran tetap 3.2 dan Soal 1 sampai 4 tidak
berubah urutan, jadi yang sudah benar di browser user tidak hilang.

## Tes di tiap bagian

- Tes lama tetap lulus. Tes baru ditulis lebih dulu untuk mesin dan fungsi murni.
- Untuk tiap soal: solusi dinilai benar, isi awal belum benar, semua kesalahan yang
  dipancing ditolak, dan paling tidak dua jawaban kebetulan ditolak data tersembunyi.
- Tiap contoh di Materi punya hasil yang sama dengan dokumen isinya.
