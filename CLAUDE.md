# BarisSQL (nama kerja)

Belajar SQL lewat animasi: user menulis query, lalu melihat baris datanya bergerak
langkah demi langkah. Spesifikasi lengkap ada di `docs/PRD.md`.

Proyek portofolio, gratis, enam bab di beranda. Bab "Menyaring baris" (tujuh pelajaran)
dan "Meringkas penjualan" (enam pelajaran) sudah utuh. "Menggabungkan tabel" baru pelajaran 6.1 dan 6.2. Tiga bab lain bertanda Segera.

Tahap sekarang: **5, coding** (lihat Tahap kerja di PRD). Tiap bagian dijelaskan dulu, dan dimulai
setelah pemilik proyek setuju. Berikutnya: bagian 4 bab "Menggabungkan tabel" (pelajaran 6.3), dimulai dari gambarnya.
Pemeriksaan akhir bab "Menyaring baris" ditunda sampai akhir proyek.

- Desain yang disetujui: https://claude.ai/artifact/1HtrrFv9NE2SvsXxPBTPj6, aturannya di bagian Layar PRD.
- Garis besar semua bab: `docs/plans/isi-belajar.md`.
- Menyaring baris: isi di `docs/plans/isi-menyaring-data.md`, rencana di `docs/plans/bab-menyaring-baris.md`.
- Meringkas penjualan: isi di `docs/plans/isi-meringkas-penjualan.md`, rencana di `docs/plans/bab-meringkas-penjualan.md`.
- Menggabungkan tabel: isi di `docs/plans/isi-menggabungkan-tabel.md`, rencana di `docs/plans/bab-menggabungkan-tabel.md`.
- Hosting di Cloudflare: `docs/plans/publikasi.md`.
- Menu Pengaturan: `docs/plans/pengaturan.md`. Mode malam: `docs/plans/mode-malam.md`. Mesin: `docs/plans/fase-0.md`. Susunan folder: `docs/plans/rapikan-struktur.md`.

## Perintah proyek

```bash
npm install          # pasang dependensi
npm run dev          # server pengembangan
npm run build        # build produksi ke out/, berkas biasa tanpa server
npm run start        # jalankan out/ dengan pelayan berkas Cloudflare (scripts/serve.mjs)
npm run typecheck    # cek tipe
npm test             # Vitest (mesin)
npm run test:e2e     # Playwright, membangun lalu menguji build produksi
```

Di luar lingkungan cloud, jalankan `npx playwright install chromium` sekali sebelum
`npm run test:e2e`.

## Struktur folder

```
app/              hanya halaman Next.js dan alamatnya. coba/ dan contoh/ halaman uji (`page.uji.tsx`), tidak ikut di situs yang dipublikasikan (`next.config.ts`), dan masih gaya lama (globals.css)
  belajar/[bab]/ page.tsx: peta bab. [pelajaran]/page.tsx: Materi, atau halaman pembuka untuk tantangan akhir. [soal]/: layar soal. selesai/: ringkasan. params.ts: alamat pelajaran untuk ketiganya
features/         satu folder per bagian situs, tampilan dan hitungannya bersebelahan
  landing/        beranda. data.ts mengambil isinya dari Trace dan seed. lesson-art.tsx: gambar tiap bab
  chapter-map/    peta bab: pulau tiap pelajaran (island-art.tsx) dan jalurnya
  lesson/         kerangka layar pelajaran (lesson-frame.module.css, lesson-header.tsx), Materi (material.tsx), pembuka tantangan akhir (opening.tsx, `defineChallenge`), ringkasan (summary.tsx), satu database untuk semua soal (engine-provider.tsx)
  playground/     "coba sendiri": play.tsx memilih menurut `play` di schema.ts, satu *-playground.tsx per jenis, kerangkanya playground.tsx
                  hitungannya signs.ts, column-choice.ts, combined-conditions.ts, price-range.ts, pattern-choice.ts, null-comparison.ts, key-choice.ts, table-choice.ts, grouping-choice.ts, function-choice.ts, limit-choice.ts, order-choice.ts; tesnya mencocokkan dengan PostgreSQL
  exercise/       layar soal: workbench.tsx mengatur semuanya, data-panel.tsx, task-card.tsx, verdict.tsx. messages.ts: kalimat penilaian
  animation/      panggung baris dan nampan, dipakai landing, lesson, playground, dan exercise
    living-table.tsx  tabel baris hidup
    living-stage.tsx  panggung Hasilmu: gerbang WHERE dan kolam; kalimatnya di process-text.ts
    tray-stage.tsx    panggung GROUP BY: baris naik ke nampan, notanya terisi, lalu nampannya menjadi baris hasil. WHERE dan HAVING membuang ke kolam yang sama. ORDER BY menukar tempat baris hasilnya, LIMIT memotongnya di garis gunting
    sorted-name.tsx   judul kolom dengan panah ORDER BY, dipakai panggung itu dan coba sendiri 5.5
    join-stage.tsx    panggung JOIN: dua sisi, garis antar kunci, lalu barisnya menyatu. Di JOIN berikutnya sisi kirinya baris yang sudah menyatu, satu bagian per tabel. Kolom yang ditampilkan di join-columns.ts, kalimatnya di join-text.ts, garisnya di join-lines.tsx, bacaan pembaca layar di join-transcript.tsx
    result-row.tsx, cut-line.tsx, pool-spot.ts  baris hasil, garis gunting LIMIT, dan tempat di kolam, dipakai panggung nampan dan panggung JOIN
    use-asking.tsx    tombol "alasan" di tiap baris atau nampan yang diuji, dipakai kedua panggung
    summary-tray.tsx  satu nampan besar untuk hitungan tanpa GROUP BY, dipakai living-stage.tsx
    grouped.ts        kolom pengelompok sebuah query, untuk warna dan sebutan baris hasilnya
    condition-text.ts  kalimat ujian satu baris di gerbang, satu bentuk untuk tiap jenis syarat
    use-row-window.ts  baris yang terlihat di panggung: mengikuti baris yang diuji, bisa digulir user
  settings/       menu Pengaturan: settings-menu.tsx (tombol dan isinya), choices.tsx (satu setelan), preview.tsx
  progress/       kemajuan user di localStorage
components/       dipakai bersama dan tidak mengenal features/: logo, editor SQL, pemandangan, tulisan SQL
  brand.css       huruf dan semua warna, dinamai menurut perannya; nilai malam di bagian bawah
  settings/       pilihan user: settings.ts (daftar setelan dan penyimpanannya), use-setting.ts, animation-speed.tsx
  characters/     tokoh baris pilihan user: satu berkas per tokoh, digambar sekali di sprites.tsx dan ditunjuk part.tsx. row-head.tsx: kepala di baris tabel. characters.css: tokoh yang tampil
  drawing.tsx     gambar tokoh yang bergerak terus (berkedip, mengibas ekor) di dalam flex atau grid
  companion.tsx   teman di kedai: satu gambar per pilihan
  theme.ts, theme.css  pergantian warna siang dan malam
  iso/            dunia isometrik: badan baris (row-character.tsx, kepalanya dari characters/), pulau, gerbang, kolam. colors.ts: warna yang sama siang dan malam
engine/
  worker.ts       PGlite dan parser
  client.ts       kirim query, batas waktu, buat ulang worker
  protocol.ts     pesan antara client dan worker
  database.ts     PGlite dengan nilai berupa teks
  parser.ts       antarmuka parser
  trace/          satu berkas per perintah: join.ts, group.ts, ...
  diagnose/       cause.ts: langkah tempat jawaban mulai salah. pairs.ts: JOIN pertama yang pasangannya salah, dan pasangan yang seharusnya. Nanti satu berkas per kode kesalahan
  grade.ts        penilaian jawaban
stage/
  layout.ts       posisi tiap benda untuk satu langkah, fungsi murni
  scenes/         satu berkas per jenis langkah, dipakai layout.ts
  stages.ts       panggung mana untuk sebuah Trace: baris, nampan, atau JOIN. Hanya di sini dipilihnya
  join.ts         pasangan, tempat, dan kolam untuk query JOIN dengan berapa pun tabelnya, fungsi murni
  process.ts      letak baris di panggung Hasilmu untuk query satu tabel, fungsi murni
  summary.ts      satu nampan dan notanya untuk hitungan tanpa GROUP BY, dipakai process.ts
  trays.ts        nampan dan isinya untuk query GROUP BY satu tabel, fungsi murni
  pool.ts         tempat baris dan nampan yang terbuang di kolam panggung nampan, dipakai trays.ts
  read.ts         pembacaan Trace untuk tampilan
  Stage.tsx       menggerakkan hasil layout.ts dengan Motion
content/          schema.ts (Zod), seeds/, modules/, demos/. generated/: JSON buatan mesin
                  kedai-senja: landing page. kedai-senja-ramai (sepuluh menu): bab Menyaring baris
                  kedai-senja-minggu (pesanan dengan cara bayar): bab Meringkas penjualan. Jawaban soalnya di tests/content/sales-answers.ts, dan pelajarannya di modules/05-group/ harus sama dengannya
                  kedai-senja-buku-baru (lima tabel, pesanan tanpa nama): bab Menggabungkan tabel. Jawaban soalnya di tests/content/join-answers.ts, dan pelajarannya di modules/06-join/ harus sama dengannya. Pemeriksa kedua berkas jawaban itu: tests/content/answers.ts
  paths.ts        alamat layar pelajaran, dari alamat pelajarannya
  outline.ts      enam bab dan pelajarannya, dengan alamatnya (`menyaring-baris/where`). Nomor seperti 3.2 hanya untuk pengembang; yang belum ada di modules/ bertanda Segera.
  saved.ts        isi tabel, hasil yang diminta, contoh aturan, dan Trace contoh Materi, tampil sebelum database dimuat
tests/            engine/, stage/, content/, features/, e2e/
docs/             PRD.md, plans/
```

## Menaruh berkas baru

| Yang dibuat | Tempatnya |
| --- | --- |
| Halaman atau alamat baru | `app/`, isinya hanya alamat, judul, dan satu komponen dari `features/` |
| Tampilan atau hitungan untuk satu bagian situs | folder bagian itu di `features/`, bersebelahan |
| Panggung animasi, atau kalimat yang menjelaskannya | `features/animation/` |
| Dipakai dua fitur atau lebih, dan tidak mengenal pelajaran | `components/` |
| Tokoh baris, pulau, atau benda isometrik lain | `components/iso/` kalau dipakai bersama, kalau tidak di fiturnya |
| Letak benda di satu langkah, tanpa React | `stage/` |
| Menjalankan, memecah, atau menilai query | `engine/` |
| Teks pelajaran, soal, dan data kedai | `content/` |
| JSON yang ditulis tes | `content/generated/` |
| Tes | `tests/`, di folder dengan nama yang sama: `features/playground/signs.ts` di `tests/features/signs.test.ts` |

- CSS satu komponen bernama sama dan di sebelahnya: `speech.tsx`, `speech.module.css`.
- Mulai di satu fitur dulu. Pindahkan ke `components/` setelah fitur kedua benar-benar memakainya.
- Fitur baru hanya untuk bagian situs yang berdiri sendiri, bukan untuk satu bab atau satu pelajaran.
  Bab baru menambah isi di `content/` dan memakai fitur yang ada.

## Aturan

- `engine/` tidak boleh mengimpor React. `stage/` hanya membaca Trace.
- Ikuti susunan worker di bagian Tech stack PRD, karena susunan biasa gagal.
- Tulis tes sebelum menambah jenis langkah baru.
- Langkah terakhir Trace harus sama dengan hasil query asli. Kalau berbeda,
  kembalikan coverage `"result_only"`.
- Jangan memasang akun, pembayaran, atau database server.
- Situsnya diekspor sebagai berkas biasa (`output: "export"`), jadi tidak boleh ada halaman yang butuh kode server.
- Teks untuk user berbahasa Indonesia. Nama kode berbahasa Inggris.
- Kode warna hanya ditulis di `components/brand.css` dan `components/iso/colors.ts`. Pilih nama menurut
  perannya, bukan warnanya, karena tiap peran bisa berbeda di mode malam. Nama yang punya nilai malam
  juga didaftarkan di `components/theme.css`.
- Impor ke luar foldernya sendiri ditulis `@/content/...`, bukan `../../`. `app/` tidak diimpor dari mana pun,
  `components/` tidak mengimpor `features/`, dan `features/` tidak saling mengimpor berputar.
  `tests/engine/boundary.test.ts` menjaganya.
- Kalau satu elemen memakai class dari dua berkas CSS, yang harus menang diberi selektor lebih kuat
  (`div.card h1`), karena urutan berkas CSS berubah saat impornya berubah.
- Yang bergerak hanya boleh membuat tempatnya sendiri dihitung ulang, bukan seluruh halaman. Gambar tokoh yang bergerak
  terus dan berdiri di flex atau grid memakai `components/drawing.tsx`, dan isi panggung selalu anak `.frame` di
  `living-stage.module.css` (`contain: layout size`). `tests/e2e/smooth.spec.ts` menjaganya.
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
butuh alamat di sana (kemajuan user disimpan dengan alamat itu, jadi jangan diganti setelah dipublikasikan) dan gambar pulau di `features/chapter-map/island-art.tsx`.
`tests/content/lessons.test.ts` memeriksa semua pelajaran: solusinya benar dan bisa
dianimasikan, isi awalnya belum benar. Untuk tiap soal, tambahkan jawaban yang hanya
cocok karena kebetulan; data di `content/seeds/*-hidden.ts` harus menolaknya.

Data awal baru: dua berkas di `content/seeds/` (yang tampil dan `-hidden`), daftarkan di `content/seeds/index.ts`
dan `content/saved.ts`. Jenis "coba sendiri" baru: bentuknya di `content/schema.ts`, hitungan dan tampilannya di
`features/playground/`, lalu sambungkan di `play.tsx`.

## Menambah setelan

Setelan atau pilihan baru didaftarkan di `components/settings/settings.ts`; pilihan pertama adalah bawaannya.
Pilihan lain terpasang di `<html>` sebagai `data-<nama>` sebelum halaman digambar. Atur tampilannya lewat CSS,
bukan lewat `useSetting`, supaya tidak berkedip. Menunya: satu `<Choices>` di `features/settings/settings-menu.tsx`,
dan TypeScript menolak kalau ada pilihan yang belum diberi nama.
Tokoh baris baru: satu berkas di `components/characters/`, daftarkan di `settings.ts`, `sprites.tsx`, dan `characters.css`. Warna baris baru:
`settings.ts` dan satu baris di `components/brand.css`. Warna baris dipakai lewat `rowColors`, jangan dihitung dari kode hex.
Di bab JOIN warnanya mengikuti nama tabel (`tableColors` di `components/iso/colors.ts`), supaya pelanggan selalu biru, dan tidak ikut pilihan user.
Tabel baru di data JOIN butuh satu warna di sana.
Kecepatan animasi berlaku sendiri untuk semua gerakan CSS. Jeda baru di JavaScript dibagi `animationRate()`.

## Trace tersimpan

Semua isi `content/generated/` (Trace landing page, isi tabel, hasil yang diminta, contoh aturan, dan Trace Materi)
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
