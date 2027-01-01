# Mode malam

Kedai yang sama di malam hari. Contohnya ada di halaman "Mode malam" pada
https://claude.ai/artifact/1HtrrFv9NE2SvsXxPBTPj6#page-malam dan sudah disetujui.

## Yang disetujui

- Pilihannya ada di menu Pengaturan, di kanan atas setiap layar. Dulu tombol matahari/bulan; lihat `pengaturan.md`.
- Saat ditekan, sekitar satu detik: matahari turun ke balik gunung dan bulan naik, langit berubah dari
  biru cerah ke ungu senja lalu biru malam, bintang muncul, awan meredup, dan lentera di meja kucing
  menyala. Ditekan lagi, urutannya terbalik.
- Tokoh baris, gerbang, kolam, dan pulau tetap cerah. Kartu, editor, dan tabel menjadi biru gelap
  dengan tulisan terang.
- Di layar soal, bulannya kecil di antara awan bagian atas, karena matahari tidak terlihat di laptop pendek.
- Kunjungan pertama selalu siang. Pilihan user diingat di browser.
- Kalau user meminta gerakan dikurangi, warnanya langsung berganti tanpa animasi.

## Langkah

1. [x] Contoh landing page dan layar soal, siang dan malam.
2. [x] Semua warna dikumpulkan di `components/brand.css` dan `components/iso/colors.ts`, dinamai menurut
   perannya. Tujuh warna yang nyaris kembar digabung; selisihnya paling besar 5 dari 255.
3. [x] Warna malam, tombol, dan animasinya di semua layar, termasuk ponsel, peta belajar, dan Materi.

## Cara kerjanya

- Nilai malam ditulis di bagian bawah `components/brand.css`. Yang tidak ditulis di sana warnanya tetap.
- `components/theme.css` menggerakkan warnanya. Setiap nama yang punya nilai malam harus didaftarkan dengan
  `@property` dan disebut di `transition-property`; `tests/features/colors.test.ts` menjaganya.
- `components/settings/settings.ts` menyimpan pilihan di localStorage, dan `components/theme.ts` menandai pergantiannya.
  `settingsScript` berjalan di `<head>`, sebelum halaman
  tampil, supaya tidak berkedip putih.
- Tulisan di atas tokoh baris dan tombol kuning memakai `--brand-on-bright` supaya tetap gelap.
- `/contoh` dan `/coba` tetap bergaya lama dan tidak punya mode malam.
