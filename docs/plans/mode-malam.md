# Mode malam

Kedai yang sama di malam hari. Contohnya ada di halaman "Mode malam" pada
https://claude.ai/artifact/1HtrrFv9NE2SvsXxPBTPj6#page-malam dan sudah disetujui.

## Yang disetujui

- Tombol matahari/bulan ada di kanan atas setiap layar.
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
2. [x] Semua warna dikumpulkan di `app/_ui/brand.css` dan `app/_iso/colors.ts`, dinamai menurut
   perannya. Tujuh warna yang nyaris kembar digabung; selisihnya paling besar 5 dari 255.
3. [ ] Warna malam, tombol, dan animasinya di semua layar, termasuk ponsel, peta belajar, dan Materi.

## Untuk langkah 3

- Nilai malamnya cukup ditulis sekali di `brand.css`; nama warnanya tidak bertambah kecuali untuk
  bulan, bintang, dan lentera.
- Tulisan di atas tokoh baris dan tombol kuning masih mewarisi `--brand-ink`. Beri `--brand-on-bright`
  supaya tetap gelap di malam hari.
- Pilihan user harus terpasang sebelum halaman tampil, supaya tidak berkedip putih.
- Kontras tulisan diperiksa di semua layar, seperti di mode siang.
