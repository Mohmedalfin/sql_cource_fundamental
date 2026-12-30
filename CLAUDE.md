# BarisSQL (nama kerja)

Belajar SQL lewat animasi: user menulis query, lalu melihat baris datanya bergerak
langkah demi langkah. Spesifikasi lengkap ada di `docs/PRD.md`.

Proyek portofolio, gratis, enam bab di beranda. Bab "Menyaring baris" (tujuh pelajaran)
dan "Meringkas penjualan" (enam pelajaran) sudah utuh, empat bab lain bertanda Segera.

Tahap sekarang: **5, coding** (lihat Tahap kerja di PRD). Landing page dan versi pertama
pelajaran 3.2 sudah jadi (`docs/plans/pelajaran-3.2.md`). Rencana yang berlaku ada di
`docs/plans/bab-menyaring-baris.md`, isinya di `docs/plans/isi-menyaring-data.md`; tiap bagian
dimulai setelah pemilik proyek setuju. Desain yang disetujui ada di https://claude.ai/artifact/1HtrrFv9NE2SvsXxPBTPj6,
dan aturannya di bagian Layar PRD. Mode malam di `docs/plans/mode-malam.md`. Garis besar bab lain di `docs/plans/isi-belajar.md`. Isi bab "Meringkas penjualan"
di `docs/plans/isi-meringkas-penjualan.md`, sudah disetujui; gambar nampannya di kanvas desain, dan rencananya di `docs/plans/bab-meringkas-penjualan.md`: kelima bagiannya selesai. Sebelum bab JOIN, strukturnya dirapikan dulu: `docs/plans/rapikan-struktur.md`, bagian 1 selesai, bagian 2 menunggu persetujuan. Hasil
pembuatan mesin di `docs/plans/fase-0.md`.

## Perintah proyek

```bash
npm install          # pasang dependensi
npm run dev          # server pengembangan
npm run build        # build produksi
npm run start        # jalankan hasil build
npm run typecheck    # cek tipe
npm test             # Vitest (mesin)
npm run test:e2e     # Playwright, membangun lalu menguji build produksi
```

Di luar lingkungan cloud, jalankan `npx playwright install chromium` sekali sebelum
`npm run test:e2e`.

## Struktur folder

```
app/              halaman Next.js: landing page, belajar/. coba/ dan contoh/ halaman uji (`page.uji.tsx`), tidak ikut di situs yang dipublikasikan; `next.config.ts`
  _ui/            editor SQL, tabel baris hidup, pemandangan, logo, kalimat penilaian
    living-stage.tsx  panggung Hasilmu: gerbang WHERE dan kolam; kalimatnya di process-text.ts
    tray-stage.tsx    panggung GROUP BY: baris naik ke nampan, notanya terisi, lalu nampannya menjadi baris hasil. WHERE dan HAVING membuang ke kolam yang sama. ORDER BY menukar tempat baris hasilnya, LIMIT memotongnya di garis gunting
    sorted-name.tsx   judul kolom dengan panah ORDER BY, dipakai panggung itu dan coba sendiri 5.5
    use-asking.tsx    tombol "alasan" di tiap baris atau nampan yang diuji, dipakai kedua panggung
    summary-tray.tsx  satu nampan besar untuk hitungan tanpa GROUP BY, dipakai living-stage.tsx
    grouped.ts        kolom pengelompok sebuah query, untuk warna dan sebutan baris hasilnya
    condition-text.ts  kalimat ujian satu baris di gerbang, satu bentuk untuk tiap jenis syarat
    signs.ts, column-choice.ts, combined-conditions.ts, price-range.ts, pattern-choice.ts, null-comparison.ts, grouping-choice.ts, function-choice.ts, limit-choice.ts, order-choice.ts  hitungan "coba sendiri", tesnya mencocokkan dengan PostgreSQL
    use-row-window.ts  baris yang terlihat di panggung: mengikuti baris yang diuji, bisa digulir user
    progress.ts   kemajuan user di localStorage
    brand.css     huruf dan semua warna desain baru, dinamai menurut perannya; nilai malam di bagian bawah. /contoh dan /coba masih gaya lama
    theme.ts, theme.css, theme-toggle.tsx  siang dan malam: pilihan user, pergantian warnanya, tombolnya
  _iso/           dunia isometrik: tokoh baris, pulau, gerbang, kolam. colors.ts: warna yang sama siang dan malam
  _landing/       bagian landing page. data.ts mengambil isinya dari Trace dan seed
  _map/           peta bab: pulau tiap pelajaran (island-art.tsx) dan jalurnya
  belajar/[modul]/ page.tsx: peta bab. [pelajaran]/page.tsx: Materi, atau opening.tsx untuk tantangan akhir (`defineChallenge`). [soal]/: layar soal. selesai/: ringkasan. Kerangka yang sama di
                  lesson-frame.module.css, "coba sendiri" di playground.tsx dan satu *-playground.tsx per jenis (`play` di schema.ts), satu database untuk semua soal di engine-provider.tsx
engine/
  worker.ts       PGlite dan parser
  client.ts       kirim query, batas waktu, buat ulang worker
  protocol.ts     pesan antara client dan worker
  database.ts     PGlite dengan nilai berupa teks
  parser.ts       antarmuka parser
  trace/          satu berkas per perintah: join.ts, group.ts, ...
  diagnose/       cause.ts: langkah tempat jawaban mulai salah. Nanti satu berkas per kode kesalahan
  grade.ts        penilaian jawaban
stage/
  layout.ts       posisi tiap benda untuk satu langkah, fungsi murni
  scenes/         satu berkas per jenis langkah, dipakai layout.ts
  process.ts      letak baris di panggung Hasilmu untuk query satu tabel, fungsi murni
  summary.ts      satu nampan dan notanya untuk hitungan tanpa GROUP BY, dipakai process.ts
  trays.ts        nampan dan isinya untuk query GROUP BY satu tabel, fungsi murni
  pool.ts         tempat baris dan nampan yang terbuang di kolam panggung nampan, dipakai trays.ts
  read.ts         pembacaan Trace untuk tampilan
  Stage.tsx       menggerakkan hasil layout.ts dengan Motion
content/          schema.ts (Zod), seeds/, modules/, demos/ (Trace tersimpan)
                  kedai-senja: landing page. kedai-senja-ramai (sepuluh menu): bab Menyaring baris
                  kedai-senja-minggu (pesanan dengan cara bayar): bab Meringkas penjualan. Jawaban soalnya di tests/content/sales-answers.ts, dan pelajarannya di modules/05-group/ harus sama dengannya
  paths.ts        alamat layar pelajaran, dari alamat pelajarannya
  outline.ts      enam bab dan pelajarannya, dengan alamatnya (`menyaring-baris/where`). Nomor seperti 3.2 hanya untuk pengembang; yang belum ada di modules/ bertanda Segera.
  saved.ts        isi tabel, hasil yang diminta, contoh aturan, dan Trace contoh Materi, tampil sebelum database dimuat
tests/            engine/, stage/, content/, app/, e2e/
docs/             PRD.md, plans/
```

## Aturan

- `engine/` tidak boleh mengimpor React. `stage/` hanya membaca Trace.
- Ikuti susunan worker di bagian Tech stack PRD, karena susunan biasa gagal.
- Tulis tes sebelum menambah jenis langkah baru.
- Langkah terakhir Trace harus sama dengan hasil query asli. Kalau berbeda,
  kembalikan coverage `"result_only"`.
- Jangan memasang akun, pembayaran, atau database server.
- Teks untuk user berbahasa Indonesia. Nama kode berbahasa Inggris.
- Kode warna hanya ditulis di `app/_ui/brand.css` dan `app/_iso/colors.ts`. Pilih nama menurut
  perannya, bukan warnanya, karena tiap peran bisa berbeda di mode malam. Nama yang punya nilai malam
  juga didaftarkan di `app/_ui/theme.css`.
- Buat gaya visual sendiri. Jangan menyalin kode atau aset dari web contoh.

## Susunan worker (wajib)

1. `@electric-sql/pglite` masuk `transpilePackages`.
2. Baris pertama worker: `self.window = self`.
3. PGlite dan parser dimuat dengan `await import(...)` setelah baris itu.
4. `libpg-query.wasm` disalin ke `public/`, isinya dikirim ke `loadModule({ wasm })`.
5. `pglite.data` dikompresi ke `public/pglite.data.gz`, dibuka di worker, dan dikirim sebagai `fsBundle`.

## Menambah jenis langkah

Tulis tes di `tests/engine/` dulu. Tambahkan satu berkas di `engine/trace/`,
sambungkan di `build.ts`, longgarkan `coverage.ts`, lalu tambahkan query-nya ke
`tests/engine/corpus.ts`.

## Menambah pelajaran

Satu berkas di `content/modules/`, lalu daftarkan di `content/modules/index.ts`.
Pulaunya di peta bab langsung terbuka. Pelajaran yang belum terdaftar di `content/outline.ts`
butuh alamat di sana (kemajuan user disimpan dengan alamat itu, jadi jangan diganti setelah dipublikasikan) dan gambar pulau di `app/_map/island-art.tsx`.
`tests/content/lessons.test.ts` memeriksa semua pelajaran: solusinya benar dan bisa
dianimasikan, isi awalnya belum benar. Untuk tiap soal, tambahkan jawaban yang hanya
cocok karena kebetulan; data di `content/seeds/*-hidden.ts` harus menolaknya.

## Trace tersimpan

`content/demos/*.trace.json` serta `content/seeds/*.tables.json`, `*.results.json`, `*.examples.json`, dan `*.demos.json`
dibuat oleh mesin, jangan disunting tangan. Kalau mesin
atau query contoh berubah, perbarui dengan `npm test -- -u` dan periksa bedanya.
Peringatan di `content/demos/total-dobel.ts` masih ditulis tangan sampai
`engine/diagnose/` punya kode kesalahannya.

## Fakta yang sudah diuji (Node, 28 Des 2026)

- PGlite 0.6.4 berisi PostgreSQL 19; libpg-query 18.3 mengikuti PostgreSQL 18.
- `statement_timeout` tidak menghentikan query di PGlite. Batas waktu harus lewat
  penutupan worker.
- Posisi (`location`, token `scan`) dari parser dihitung dalam byte UTF-8, bukan
  indeks string JavaScript.
