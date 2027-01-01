# Rencana Fase 0: Mesin

Status: **disetujui dan dikerjakan**. Hasil dan penyimpangan ada di bagian akhir.

## Syarat selesai dan cara membuktikannya

| Syarat di PRD | Bukti |
|---|---|
| Worker berjalan pada build produksi Next.js | Playwright: `next build` + `next start`, query dan parser berjalan di `/coba` |
| Trace SELECT, WHERE, JOIN, GROUP BY, ORDER BY, LIMIT lulus tes | Vitest per jenis langkah |
| Langkah terakhir sama dengan hasil asli pada minimal 50 query | Korpus sekitar 60 query; tiap query wajib `coverage: "full"` **dan** sama |
| Query tanpa akhir dihentikan dan database pulih | Playwright: `WITH RECURSIVE` tak berhenti, lalu query berikutnya berhasil |

Browser uji di lingkungan ini adalah Chromium, bukan Chrome bermerek.

## Urutan kerja

1. **Kerangka.** Next.js 16.5, TypeScript strict, Vitest 5, Playwright 1.66,
   npm. Versi TypeScript dipilih sesuai yang didukung Next.js. Tailwind, Motion,
   CodeMirror, dan Zustand belum dipasang karena belum dipakai.
2. **Worker di build produksi.** Dikerjakan paling awal karena risikonya paling
   besar. Susunan persis seperti PRD, ditambah skrip penyalin `libpg-query.wasm`
   dan halaman uji `/coba` yang polos (textarea, tombol, Trace sebagai JSON).
3. **Batas waktu dan pemulihan.** `engine/client.ts`: 3 detik per query (waktu
   muat database tidak dihitung), tutup worker, buat worker dan database baru
   dari titik simpan. Tes dulu dengan worker tiruan.
4. **Data dan tipe.** Seed Kedai Senja di `content/seeds/`, termasuk data jebakan
   dan contoh di gambar PRD (Sleman 115.000 menjadi 265.000 setelah JOIN). Tipe
   Trace di `engine/trace/types.ts`.
5. **Jenis langkah, tes dulu satu per satu:** `scan` dan `project` → `filter` →
   `join` → `group` → `sort` → `limit`.
6. **Pemeriksaan hasil dan cakupan.** Bandingkan langkah terakhir dengan query
   asli. Yang tidak didukung menjadi `result_only` dengan alasan berbahasa
   Indonesia.
7. **Korpus 50+ query**, lalu build produksi, semua tes, dan laporan syarat.

`engine/trace/` tidak bergantung pada browser: ia menerima antarmuka database dan
parser, sehingga Vitest bisa menjalankannya di Node dengan PGlite asli.
Satu tes memeriksa bahwa `engine/` tidak mengimpor React.

## Cara Trace dibuat

- **Identitas baris:** `ctid` tiap tabel disisipkan di query bantu.
- **JOIN:** satu langkah per JOIN. Baris tanpa pasangan dicatat `no_match`.
- **WHERE:** ekspresi syarat diambil sebagai kolom boolean, sehingga `false`,
  `unknown` (NULL), dan lolos berasal dari PostgreSQL sendiri.
- **GROUP BY:** anggota kelompok ditentukan PostgreSQL, bukan JavaScript.
  Agregat tanpa GROUP BY dihitung sebagai satu kelompok.
- **Nilai:** dibawa sebagai teks PostgreSQL, supaya `numeric`, `date`, dan
  `bigint` tidak berubah saat dibandingkan.
- **Efek samping:** SELECT dan query bantunya dijalankan dalam transaksi yang
  di-ROLLBACK.

## Cakupan Fase 0

**Dianimasikan:** satu SELECT dari tabel biasa, sampai 4 tabel, INNER JOIN dan
LEFT JOIN dengan `ON`, WHERE, GROUP BY dengan agregat, ORDER BY, LIMIT/OFFSET,
paling banyak 50 baris per langkah.

**Hasil saja (`result_only`):** HAVING, DISTINCT, CTE, subquery, UNION dan
sejenisnya, window function, RIGHT/FULL/CROSS/NATURAL JOIN, `USING`, koma di
FROM, fungsi acak atau waktu sekarang, perintah tulis, dan banyak perintah
sekaligus.

HAVING, DISTINCT, dan CTE tidak ada di daftar Fase 0. HAVING sudah dianimasikan sejak
bab "Meringkas penjualan". RIGHT, FULL, CROSS JOIN, dan koma di FROM sejak bab "Menggabungkan
tabel". CTE dibutuhkan di Fase 1 karena solusi pelajaran 6.5 memakainya.

**Tidak dikerjakan:** `stage/`, animasi, editor, pelajaran, `diagnose/` (jadi
`issues` selalu kosong), dan `grade.ts`.

## Tafsiran PRD yang perlu disetujui

1. **Arti "sama".** Dengan ORDER BY, urutan baris harus sama; baris yang nilainya
   seri disusun mengikuti hasil asli. Tanpa ORDER BY, isi dan jumlah duplikat
   harus sama, lalu langkah terakhir disusun mengikuti urutan hasil asli. Selain
   itu `result_only`.
2. **Kunci `cells`** memakai nama lengkap (`o.id`, `i.id`), supaya kolom bernama
   sama tidak saling menimpa. `result` tetap memakai nama kolom asli.
3. **`sqlRange`** berupa indeks string JavaScript (hasil konversi dari byte),
   supaya langsung cocok dengan editor.
4. **Error query** (misalnya 42803) dikembalikan `client.ts` sebagai kode dan
   pesan, bukan sebagai Trace.

## Hasil

| Syarat di PRD | Status | Bukti |
|---|---|---|
| Worker berjalan pada build produksi Next.js | Terpenuhi (Chromium) | `tests/e2e/engine.spec.ts` |
| Trace SELECT, WHERE, JOIN, GROUP BY, ORDER BY, LIMIT lulus tes | Terpenuhi | `tests/engine/` |
| Langkah terakhir sama dengan hasil asli pada minimal 50 query | Terpenuhi, 64 query | `tests/engine/corpus.ts` |
| Query tanpa akhir dihentikan dan database pulih | Terpenuhi | e2e: rekursi, perkalian baris, `pg_sleep` |

### Berbeda dari rencana

- SELECT tidak dibungkus transaksi. Query yang dianimasikan tidak punya efek
  samping, dan `BEGIN ... ROLLBACK` milik mesin akan merusak transaksi yang dibuka
  user sendiri (dibutuhkan di pelajaran 2.4).

### Catatan untuk fase berikutnya

- Konsol browser menampilkan error `wasm streaming compile failed`. libpg-query
  mencoba memuat dirinya saat di-import (404), lalu digantikan oleh
  `loadModule({ wasm })`.
- `next start` tidak mengompresi `pglite.data` (6,3 MB; 1,9 MB kalau gzip).
  Hosting perlu diatur supaya berkas `.data` ikut dikompresi.
- Total unduhan mesin kalau semua dikompresi sekitar 5,7 MB.
- Nilai di Trace berupa teks PostgreSQL (boolean tampil `t`/`f`). Tampilan perlu
  memformatnya.
- Kunci ORDER BY yang tidak ikut di SELECT tidak ada di `cells`. Panggung Fase 1
  kemungkinan membutuhkannya.
- Pelajaran 6.5 butuh animasi CTE, yang sekarang masih `result_only`.
