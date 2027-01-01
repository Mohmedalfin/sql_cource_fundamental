# BarisSQL

Belajar SQL. Lihat prosesnya. Pahami logikanya. Kamu menulis query, lalu tiap baris datanya berjalan
melewati `FROM`, `WHERE`, `GROUP BY`, dan seterusnya, sampai menjadi hasil. Kalau jawabannya salah,
kamu bisa melihat di langkah mana barisnya mulai berbeda.

Gratis, tanpa akun, dan tanpa server database: PostgreSQL-nya berjalan di browser.

![Beranda BarisSQL](docs/media/beranda.png)

![Layar soal: HAVING menguji tiap kelompok, yang tidak lolos masuk kolam](docs/media/having.png)

## Isinya

Tiap pelajaran punya Materi dengan contoh yang bergerak, bagian "coba sendiri", dan soal yang
langsung dinilai. Tiap bab ditutup dengan tantangan akhir. Tersedia untuk laptop dan ponsel, siang dan malam.

| Bab | Perintah | Status |
| --- | --- | --- |
| Menyiapkan tabel | `CREATE TABLE` | Segera |
| Menyaring baris | `WHERE` | 7 pelajaran |
| Meringkas penjualan | `GROUP BY` | 6 pelajaran |
| Menggabungkan tabel | `JOIN` | 1 dari 6 pelajaran |
| Kenapa totalnya dobel? | `JOIN` dan `SUM` | Segera |
| Ringkas dulu, baru gabungkan | CTE | Segera |

## Menjalankannya

Butuh Node.js 22.19 atau lebih baru di versi 22, atau Node.js 24.

```bash
npm install
```

```bash
npm run dev
```

Lalu buka http://localhost:3000.

| Perintah | Gunanya |
| --- | --- |
| `npm run build` | build produksi, hasilnya berkas biasa di `out/` |
| `npm run start` | menjalankan `out/` seperti di Cloudflare |
| `npm run typecheck` | memeriksa tipe |
| `npm test` | tes mesin, isi pelajaran, dan hitungan tampilan (Vitest) |
| `npm run test:e2e` | tes di browser, terhadap build produksi (Playwright) |

Sebelum `npm run test:e2e` yang pertama, pasang browsernya dengan `npx playwright install chromium`.

## Cara kerjanya

1. Query dikirim ke worker, yang berisi PostgreSQL ([PGlite](https://pglite.dev)) dan parser PostgreSQL.
2. `engine/` memecah query menjadi langkah, menjalankan tiap langkahnya, dan mencatat baris mana yang
   masuk, lolos, atau terbuang. Catatan ini disebut Trace. Langkah terakhirnya harus sama dengan hasil
   query aslinya. Kalau tidak sama, yang tampil hanya hasilnya, tanpa animasi.
3. `stage/` menghitung letak tiap baris dari Trace, lalu `features/animation/` menggerakkannya.
4. Jawaban dinilai dengan membandingkan hasilnya dengan hasil solusi, juga pada data kedua yang tidak
   ditampilkan, supaya jawaban yang cocok karena kebetulan tetap ketahuan.

Situsnya hanya berkas biasa, tanpa kode server, dan dilayani Cloudflare Workers. Caranya di
[docs/plans/publikasi.md](docs/plans/publikasi.md).

Dibuat dengan Next.js, React, TypeScript, PGlite, libpg-query, CodeMirror, dan Motion.

## Struktur folder

```
app/          halaman dan alamatnya
features/     satu folder per bagian situs
  landing/      beranda
  chapter-map/  peta bab
  lesson/       Materi, pembuka, ringkasan
  playground/   "coba sendiri"
  exercise/     layar soal dan penilaiannya
  animation/    panggung baris dan nampan
  progress/     kemajuan belajar, disimpan di browser
components/   yang dipakai bersama: logo, editor SQL, tema, tokoh baris
engine/       menjalankan query, membuat Trace, menilai jawaban
stage/        letak tiap baris di setiap langkah
content/      isi pelajaran dan data kedainya
tests/        tes, susunannya mengikuti folder di atas
docs/         spesifikasi (PRD.md) dan rencana tiap bagian
```

Aturan menulis kode dan tempat menaruh berkas baru ada di [CLAUDE.md](CLAUDE.md). Spesifikasi
lengkapnya di [docs/PRD.md](docs/PRD.md).

## Pembuat

[@mohmedalfin_](https://www.instagram.com/mohmedalfin_) di Instagram.
