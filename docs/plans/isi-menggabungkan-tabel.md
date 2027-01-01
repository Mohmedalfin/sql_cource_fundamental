# Isi bab "Menggabungkan tabel"

**Isi dan gambar contohnya disetujui pada 1 Januari 2027.** Rencana pengerjaannya di
`bab-menggabungkan-tabel.md`. Belum ada yang dibuat di aplikasi.

Tiga belas materi yang diminta menjadi enam pelajaran dan 36 soal. Label di kartu beranda berubah dari
INNER JOIN menjadi **JOIN**. Pelajaran 6.1 sampai 6.5 punya Materi enam bagian dan enam soal, sama seperti
dua bab sebelumnya. Pelajaran 6.6 hanya berisi soal, dengan satu halaman pembuka.

| Pelajaran | Pertanyaan yang dijawab | Materi yang diminta | Jebakan utamanya |
|---|---|---|---|
| 6.1 INNER JOIN dan ON | Siapa yang memesan ini? | 1, 2, 3, 5 | `id` disambungkan dengan `id` |
| 6.2 Alias dan JOIN banyak tabel | Siapa memesan menu apa? | 4, 11 | Tabel penghubung dilewati |
| 6.3 LEFT JOIN dan RIGHT JOIN | Siapa yang belum pernah pesan? | 6, 7 | Sisi yang dijaga salah |
| 6.4 JOIN dengan WHERE dan GROUP BY | Berapa penjualan tiap kota? | 12, 13 | WHERE membuang baris yang dijaga LEFT JOIN |
| 6.5 FULL, CROSS, dan SELF JOIN | Bagaimana untuk kebutuhan khusus? | 8, 9, 10 | CROSS JOIN yang tidak disengaja |
| 6.6 Tantangan akhir | Semuanya, tanpa disebut perintahnya | semuanya | Memilih tabel dan jenis JOIN sendiri |

## Urutan belajarnya

- **Kunci dan ON langsung dipakai di 6.1.** PRIMARY KEY dan FOREIGN KEY baru terasa gunanya saat dua tabel
  disambungkan.
- **6.1 memakai nama tabel lengkap, alias baru muncul di 6.2.** User merasakan dulu query yang panjang.
- **RIGHT JOIN cukup satu aturan dan satu soal.** Ia LEFT JOIN yang dibalik.
- **WHERE dan GROUP BY setelah LEFT JOIN**, karena jebakan terbesarnya justru saat ketiganya bertemu.
- **FULL, CROSS, dan SELF belakangan**, karena lebih jarang dipakai.
- **Banyak jawaban salah yang jumlah barisnya sama dengan yang benar.** Kesalahan JOIN di dunia nyata juga
  begitu: tidak ada error, dan sekilas tampak beres.
- **Total dobel belum diajarkan.** Tidak ada soal yang jawabannya menjumlahkan `o.total` setelah disambungkan ke
  item. Di 6.6 Soal 6 kesalahan itu muncul sebentar, sebagai pengantar bab "Kenapa totalnya dobel?".

`USING`, `NATURAL JOIN`, dan subquery tidak dimasukkan.

## Data yang dipakai

Datanya dibuat kecil, karena dua tabel atau lebih tampil bersamaan. Menunya enam, sama dengan di beranda. Ceritanya
membuka buku baru di minggu kedua Januari, jadi nomor pesanan mulai lagi dari 1. Nomornya sengaja mirip dengan
nomor pelanggan dan menu, supaya `id` yang disambungkan dengan `id` tetap menghasilkan baris, tetapi orangnya salah.

**pelanggan**, dengan kolom baru `diajak_oleh` untuk SELF JOIN:

| id | nama | kota | diajak_oleh |
|---|---|---|---|
| 1 | Ayu | Sleman | NULL |
| 2 | Bima | Sleman | 1 |
| 3 | Citra | Bantul | 1 |
| 4 | Dimas | NULL | 3 |
| 5 | Eka | Yogyakarta | NULL |
| 8 | Fitri | NULL | 2 |

**pesanan**, beserta isinya di `item_pesanan`:

| id | pelanggan_id | tanggal | total | isinya |
|---|---|---|---|---|
| 1 | 2 | 2027-01-11 | 85.000 | 2 Matcha, 1 Croissant |
| 2 | 1 | 2027-01-11 | 40.000 | 2 Kopi Susu |
| 3 | NULL | 2027-01-11 | 15.000 | 1 Americano |
| 4 | 3 | 2027-01-12 | 45.000 | 1 Kopi Susu, 1 Croissant |
| 5 | 1 | 2027-01-12 | 30.000 | 1 Matcha |
| 6 | 8 | 2027-01-13 | 20.000 | 1 Kopi Susu |
| 7 | NULL | 2027-01-13 | 50.000 | 2 Croissant |
| 8 | 2 | 2027-01-14 | 35.000 | 1 Americano, 1 Kopi Susu |

**menu**: 1 Kopi Susu 20.000, 2 Matcha 30.000, 3 Croissant 25.000, 4 Americano 15.000, 5 Kopi Susu Gula Aren
23.000, 6 Teh Melati 12.000.

**ukuran**, tabel baru untuk CROSS JOIN, dengan kolom id, nama, dan tambahan: 1 kecil 0, 2 sedang 3.000, 3 besar 5.000.

Yang disengaja:

- Dimas dan Eka belum pernah memesan. Gula Aren dan Teh Melati belum pernah dipesan.
- Pesanan 3 dan 7 tidak punya nama pelanggan. Tanpa itu, hasil FULL JOIN sama dengan LEFT JOIN.
- Yogyakarta punya pelanggan, tetapi belum menghasilkan pesanan.
- Total setiap pesanan sama dengan harga menu dikali jumlahnya, jadi laporan bisa dicocokkan.

## Gambarnya

Gambar contohnya ada di https://claude.ai/artifact/1HtrrFv9NE2SvsXxPBTPj6#page-menggabungkan,
disetujui pada 1 Januari 2027.

| Perintah | Yang terlihat |
|---|---|
| JOIN | Dua tabel berdampingan. Garis menghubungkan kunci yang sama, lalu dua baris menyatu menjadi satu baris panjang |
| Satu baris, banyak pasangan | Baris itu tersalin, satu untuk tiap pasangan |
| JOIN kedua | Baris yang sudah menyatu pindah ke kiri, tabel berikutnya datang di kanan |
| Tidak punya pasangan | Masuk kolam |
| LEFT, RIGHT, FULL JOIN | Sisi yang dijaga tetap di darat, dan separuh badannya kosong bertuliskan NULL |
| CROSS JOIN | Papan kotak: setiap baris bertemu setiap baris |
| SELF JOIN | Tabel yang sama muncul dua kali dengan nama peran masing-masing |

Aturan yang dipakai di gambar:

- **Satu tabel satu warna:** pesanan oranye, pelanggan biru, item_pesanan hijau, menu merah muda. Nama tabelnya
  tertulis di atas kolomnya. Baris yang menyatu tetap dua atau tiga warna, dengan jahitan putih di batasnya.
  Setelah SELECT, barisnya memakai warna tabel di FROM.
- **Kolom kunci di ON** digarisbawahi biru, dan nilainya diberi latar terang.
- **Label kolam** berbunyi "tanpa pasangan", bukan "terbuang".
- **Separuh yang kosong** berupa garis putus-putus berisi NULL.
- **Kolom yang tidak dipakai query** disembunyikan di panggung kalau tempatnya tidak cukup. Data kedai tetap lengkap.
- **Baris yang tidak muat** ditandai "2 baris di bawah", dan garis ke pasangan yang tidak terlihat putus-putus.
- **Coba sendiri 6.5** berupa papan 6 pelanggan kali 8 pesanan. Yang tanpa pasangan menyala di tepi, di bawah NULL.

Yang belum digambar: RIGHT dan FULL JOIN di panggung (bentuknya sama dengan LEFT JOIN), SELF JOIN di panggung, dan
"coba sendiri" 6.1 sampai 6.4. Yang terakhir digambar sebelum pelajarannya dibuat.

Semua hasil di bawah keluar dari database, bukan ditulis dengan tangan. Kalau query-nya tidak memakai
ORDER BY, urutan baris di dokumen ini dirapikan supaya mudah dibaca. Hasil aslinya bisa berbeda urutan.

## 6.1 INNER JOIN dan ON

**Gagasan:** Dua baris dari dua tabel dipasangkan kalau kuncinya sama. Yang tidak punya pasangan tidak muncul.

### Materi

**Permintaan.** Di buku pesanan hanya ada nomor pelanggan. Pemilik kedai mau membaca namanya.

**Contoh yang bergerak.**

```sql
SELECT pelanggan.nama, pesanan.total
FROM pesanan
JOIN pelanggan ON pelanggan.id = pesanan.pelanggan_id
```

1. `FROM pesanan`: Delapan pesanan datang. Isinya nomor pelanggan, bukan nama.
2. `JOIN pelanggan ON ...`: Tiap pesanan mencari pelanggan yang nomornya sama, lalu keduanya menyatu menjadi satu baris. Enam pesanan dapat pasangan. Pesanan 3 dan 7 tidak, begitu juga Dimas dan Eka.
3. `SELECT`: Dari enam baris yang menyatu, diambil nama dan totalnya.

Hasil: 6 baris (nama, total): Ayu · 30.000; Ayu · 40.000; Bima · 35.000; Bima · 85.000; Citra · 45.000; Fitri · 20.000.

**Aturan menulisnya.**

- **Kuncinya sudah disiapkan di tabel.** `pelanggan.id` adalah PRIMARY KEY: nomor yang berbeda untuk tiap orang. `pesanan.pelanggan_id` adalah FOREIGN KEY: menyimpan nomor itu, dan menolak nomor yang tidak ada di tabel pelanggan.
  `SELECT id, pelanggan_id, total FROM pesanan`
  Hasil: 8 baris (id, pelanggan_id, total): 1 · 2 · 85.000; 2 · 1 · 40.000; 3 · NULL · 15.000; 4 · 3 · 45.000; 5 · 1 · 30.000; 6 · 8 · 20.000; 7 · NULL · 50.000; 8 · 2 · 35.000.
- **ON menyebut dua kunci yang harus sama.** Tulis `tabel.kolom` di kedua sisi. Kiri dan kanannya boleh ditukar.
  `SELECT menu.nama, item_pesanan.jumlah FROM item_pesanan JOIN menu ON item_pesanan.menu_id = menu.id`
  Hasil: 11 baris (nama, jumlah): Americano · 1; Americano · 1; Croissant · 1; Croissant · 1; Croissant · 2; Kopi Susu · 1; Kopi Susu · 1; Kopi Susu · 1; Kopi Susu · 2; Matcha · 1; Matcha · 2.
- **Sebut nama tabelnya.** Kolom `id` ada di kedua tabel. Tanpa nama tabel, database menolak karena tidak tahu `id` yang mana.
  `SELECT pesanan.id, pelanggan.nama FROM pesanan JOIN pelanggan ON pelanggan.id = pesanan.pelanggan_id`
  Hasil: 6 baris (id, nama): 1 · Bima; 2 · Ayu; 4 · Citra; 5 · Ayu; 6 · Fitri; 8 · Bima.
- **JOIN sama dengan INNER JOIN.** Keduanya hanya menampilkan baris yang punya pasangan. Dari delapan pesanan, enam yang tersisa.
  `SELECT COUNT(*) AS yang_berpasangan FROM pesanan INNER JOIN pelanggan ON pelanggan.id = pesanan.pelanggan_id`
  Hasil: 1 baris (yang_berpasangan): 6.
- **Satu baris boleh punya beberapa pasangan.** Ayu dan Bima memesan dua kali, jadi masing-masing muncul dua kali.
  `SELECT pelanggan.nama, pesanan.tanggal FROM pelanggan JOIN pesanan ON pesanan.pelanggan_id = pelanggan.id`
  Hasil: 6 baris (nama, tanggal): Ayu · 11 Jan; Ayu · 12 Jan; Bima · 11 Jan; Bima · 14 Jan; Citra · 12 Jan; Fitri · 13 Jan.

**Coba sendiri.** Pilih kolom pesanan yang disambungkan ke `pelanggan.id`: `id`, `pelanggan_id`, atau `total`. Garisnya pindah dan hasilnya berubah. `id` dan `pelanggan_id` sama-sama menghasilkan enam baris, tetapi namanya berbeda. `total` tidak menemukan pasangan sama sekali.

**Kelihatannya benar.** Daftar pesanan dengan nama pemesannya. Keduanya punya kolom `id`, jadi disambungkan dengan `id`.

```sql
SELECT pesanan.id, pelanggan.nama
FROM pesanan
JOIN pelanggan ON pelanggan.id = pesanan.id
```

Hasil: 6 baris (id, nama): 1 · Ayu; 2 · Bima; 3 · Citra; 4 · Dimas; 5 · Eka; 8 · Fitri. Jumlah barisnya sama dengan yang benar, tetapi orangnya salah. Pesanan 1 milik Bima, bukan Ayu. Nomor pesanan dan nomor pelanggan hanya kebetulan sama.

Yang benar:

```sql
SELECT pesanan.id, pelanggan.nama
FROM pesanan
JOIN pelanggan ON pelanggan.id = pesanan.pelanggan_id
```

Hasil: 6 baris (id, nama): 1 · Bima; 2 · Ayu; 4 · Citra; 5 · Ayu; 6 · Fitri; 8 · Bima.

**Catatan ringkas.**

- JOIN memasangkan baris, ON menentukan pasangannya.
- Sambungkan FOREIGN KEY dengan PRIMARY KEY, misalnya `pelanggan_id` dengan `pelanggan.id`.
- Yang tidak punya pasangan tidak muncul, dan yang pasangannya banyak muncul berkali-kali.
- Jumlah baris yang cocok belum tentu berarti pasangannya benar.

### Soal

#### Soal 1. Nama menunya (Lengkapi)

Dapur hanya melihat nomor menu. Tampilkan nama menu dan jumlah untuk tiap item pesanan.

Isi awal editor:

```sql
SELECT menu.nama, item_pesanan.jumlah
FROM item_pesanan
```

Jawaban:

```sql
SELECT menu.nama, item_pesanan.jumlah
FROM item_pesanan
JOIN menu ON menu.id = item_pesanan.menu_id
```

Hasil: 11 baris (nama, jumlah): Americano · 1; Americano · 1; Croissant · 1; Croissant · 1; Croissant · 2; Kopi Susu · 1; Kopi Susu · 1; Kopi Susu · 1; Kopi Susu · 2; Matcha · 1; Matcha · 2.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Tabel menu belum disambungkan: `SELECT menu.nama, item_pesanan.jumlah FROM item_pesanan` | Ditolak: `missing FROM-clause entry for table "menu"` |
| id disambungkan dengan id: `SELECT menu.nama, item_pesanan.jumlah FROM item_pesanan JOIN menu ON menu.id = item_pesanan.id` | 6 baris (nama, jumlah): Americano · 1; Croissant · 2; Kopi Susu · 2; Kopi Susu Gula Aren · 1; Matcha · 1; Teh Melati · 1 |

- **Petunjuk:** (1) Nama menu ada di tabel menu, jadi tabelnya perlu disambungkan. (2) Tambahkan JOIN menu ON menu.id = item_pesanan.menu_id.
- **Setelah benar:** Sebelas item, sebelas pasangan. Setiap item pasti punya menu, jadi tidak ada yang hilang.

#### Soal 2. Siapa memesan berapa (Lengkapi)

Tampilkan nomor pesanan, nama pelanggannya, dan totalnya.

Isi awal editor:

```sql
SELECT pesanan.id, pelanggan.nama, pesanan.total
FROM pesanan
JOIN pelanggan ON pelanggan.id = pesanan.id
```

Jawaban:

```sql
SELECT pesanan.id, pelanggan.nama, pesanan.total
FROM pesanan
JOIN pelanggan ON pelanggan.id = pesanan.pelanggan_id
```

Hasil: 6 baris (id, nama, total): 1 · Bima · 85.000; 2 · Ayu · 40.000; 4 · Citra · 45.000; 5 · Ayu · 30.000; 6 · Fitri · 20.000; 8 · Bima · 35.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Pesanan menempel ke orang yang salah: `SELECT pesanan.id, pelanggan.nama, pesanan.total FROM pesanan JOIN pelanggan ON pelanggan.id = pesanan.id` | 6 baris (id, nama, total): 1 · Ayu · 85.000; 2 · Bima · 40.000; 3 · Citra · 15.000; 4 · Dimas · 45.000; 5 · Eka · 30.000; 8 · Fitri · 35.000 |

- **Petunjuk:** (1) Query awalnya jalan, tetapi lihat pesanan 1. Di tabelnya, pelanggan_id-nya berapa? (2) Yang menyimpan nomor pelanggan adalah pesanan.pelanggan_id.
- **Setelah benar:** Jumlah barisnya tidak berubah, hanya orangnya yang sekarang benar.

#### Soal 3. Isi tiap pesanan (Tulis sendiri)

Sambungkan pesanan dengan isinya. Tampilkan tanggal, menu_id, dan jumlah.

Jawaban:

```sql
SELECT pesanan.tanggal, item_pesanan.menu_id, item_pesanan.jumlah
FROM pesanan
JOIN item_pesanan ON item_pesanan.pesanan_id = pesanan.id
```

Hasil: 11 baris (tanggal, menu_id, jumlah): 11 Jan · 1 · 2; 11 Jan · 2 · 2; 11 Jan · 3 · 1; 11 Jan · 4 · 1; 12 Jan · 1 · 1; 12 Jan · 2 · 1; 12 Jan · 3 · 1; 13 Jan · 1 · 1; 13 Jan · 3 · 2; 14 Jan · 1 · 1; 14 Jan · 4 · 1.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Hanya satu item untuk tiap pesanan: `SELECT pesanan.tanggal, item_pesanan.menu_id, item_pesanan.jumlah FROM pesanan JOIN item_pesanan ON item_pesanan.id = pesanan.id` | 8 baris (tanggal, menu_id, jumlah): 11 Jan · 1 · 2; 11 Jan · 2 · 2; 11 Jan · 3 · 1; 12 Jan · 1 · 1; 12 Jan · 4 · 1; 13 Jan · 2 · 1; 13 Jan · 3 · 1; 14 Jan · 1 · 1 |

- **Petunjuk:** (1) Cari kolom di item_pesanan yang menyimpan nomor pesanan. (2) Syaratnya item_pesanan.pesanan_id = pesanan.id.
- **Setelah benar:** Delapan pesanan menjadi sebelas baris, karena tiga pesanan berisi dua menu.

#### Soal 4. Dua nomor (Tulis sendiri)

Tampilkan nomor pelanggan, namanya, dan nomor pesanannya. Judulnya nomor_pelanggan, nama, dan nomor_pesanan.

Jawaban:

```sql
SELECT pelanggan.id AS nomor_pelanggan, pelanggan.nama, pesanan.id AS nomor_pesanan
FROM pelanggan
JOIN pesanan ON pesanan.pelanggan_id = pelanggan.id
```

Hasil: 6 baris (nomor_pelanggan, nama, nomor_pesanan): 1 · Ayu · 2; 1 · Ayu · 5; 2 · Bima · 1; 2 · Bima · 8; 3 · Citra · 4; 8 · Fitri · 6.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| id yang mana?: `SELECT id AS nomor_pelanggan, nama, pesanan.id AS nomor_pesanan FROM pelanggan JOIN pesanan ON pesanan.pelanggan_id = pelanggan.id` | Ditolak: `column reference "id" is ambiguous` |
| Nomornya tertukar: `SELECT pesanan.id AS nomor_pelanggan, pelanggan.nama, pelanggan.id AS nomor_pesanan FROM pelanggan JOIN pesanan ON pesanan.pelanggan_id = pelanggan.id` | 6 baris (nomor_pelanggan, nama, nomor_pesanan): 1 · Bima · 2; 2 · Ayu · 1; 4 · Citra · 3; 5 · Ayu · 1; 6 · Fitri · 8; 8 · Bima · 2 |

- **Petunjuk:** (1) Kedua tabel punya kolom id. Sebut nama tabelnya. (2) Pakai pelanggan.id AS nomor_pelanggan dan pesanan.id AS nomor_pesanan.
- **Setelah benar:** Judul dari AS membuat dua kolom id mudah dibedakan.

#### Soal 5. Dapur protes (Perbaiki)

Menurut laporan ini pesanan 1 berisi dua Kopi Susu. Dapur yakin isinya Matcha dan Croissant. Betulkan query-nya.

Isi awal editor:

```sql
SELECT item_pesanan.pesanan_id, menu.nama
FROM item_pesanan
JOIN menu ON menu.id = item_pesanan.pesanan_id
```

Jawaban:

```sql
SELECT item_pesanan.pesanan_id, menu.nama
FROM item_pesanan
JOIN menu ON menu.id = item_pesanan.menu_id
```

Hasil: 11 baris (pesanan_id, nama): 1 · Croissant; 1 · Matcha; 2 · Kopi Susu; 3 · Americano; 4 · Croissant; 4 · Kopi Susu; 5 · Matcha; 6 · Kopi Susu; 7 · Croissant; 8 · Americano; 8 · Kopi Susu.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Nomor pesanan dikira nomor menu: `SELECT item_pesanan.pesanan_id, menu.nama FROM item_pesanan JOIN menu ON menu.id = item_pesanan.pesanan_id` | 8 baris (pesanan_id, nama): 1 · Kopi Susu; 1 · Kopi Susu; 2 · Matcha; 3 · Croissant; 4 · Americano; 4 · Americano; 5 · Kopi Susu Gula Aren; 6 · Teh Melati |

- **Petunjuk:** (1) item_pesanan punya dua FOREIGN KEY. Yang mana yang menunjuk ke menu? (2) Ganti item_pesanan.pesanan_id di ON dengan item_pesanan.menu_id.
- **Setelah benar:** Satu tabel bisa punya beberapa FOREIGN KEY. Pilih yang menunjuk ke tabel yang kamu sambungkan.

#### Soal 6. Tiga belanja terbesar (Tantangan)

Dari pesanan yang ada nama pelanggannya, tampilkan tiga yang totalnya terbesar. Tampilkan nama dan total, dari yang terbesar.

Jawaban:

```sql
SELECT pelanggan.nama, pesanan.total
FROM pesanan
JOIN pelanggan ON pelanggan.id = pesanan.pelanggan_id
ORDER BY pesanan.total DESC
LIMIT 3
```

Hasil: 3 baris (nama, total): Bima · 85.000; Citra · 45.000; Ayu · 40.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Lupa DESC: `SELECT pelanggan.nama, pesanan.total FROM pesanan JOIN pelanggan ON pelanggan.id = pesanan.pelanggan_id ORDER BY pesanan.total LIMIT 3` | 3 baris (nama, total): Fitri · 20.000; Ayu · 30.000; Bima · 35.000 |
| Pasangannya salah: `SELECT pelanggan.nama, pesanan.total FROM pesanan JOIN pelanggan ON pelanggan.id = pesanan.id ORDER BY pesanan.total DESC LIMIT 3` | 3 baris (nama, total): Ayu · 85.000; Dimas · 45.000; Bima · 40.000 |

- **Petunjuk:** (1) Sambungkan dulu, baru urutkan dan potong. (2) ORDER BY pesanan.total DESC, lalu LIMIT 3.
- **Setelah benar:** Pesanan 7 sebenarnya 50.000, tetapi pembelinya tidak meninggalkan nama. Karena tidak punya pasangan, ia tidak ikut.

**Layar selesai:** Kamu bisa membaca dua tabel sebagai satu.

## 6.2 Alias dan JOIN banyak tabel

**Gagasan:** Tiap JOIN menambah satu tabel lewat satu kunci. Alias membuat query-nya tetap pendek.

### Materi

**Permintaan.** Dapur mau tahu menu apa yang keluar di tiap tanggal. Tanggalnya di pesanan, nama menunya di menu, dan keduanya tidak tersambung langsung.

**Contoh yang bergerak.**

```sql
SELECT o.tanggal, m.nama, i.jumlah
FROM pesanan o
JOIN item_pesanan i ON i.pesanan_id = o.id
JOIN menu m ON m.id = i.menu_id
```

1. `FROM pesanan o`: Delapan pesanan datang. Di query ini namanya cukup `o`.
2. `JOIN item_pesanan i`: Tiap pesanan menyatu dengan isinya. Delapan baris menjadi sebelas.
3. `JOIN menu m`: Sebelas baris itu mencari nama menunya. Jumlahnya tetap sebelas.
4. `SELECT`: Diambil satu kolom dari tiap tabel.

Hasil: 11 baris (tanggal, nama, jumlah): 11 Jan · Americano · 1; 11 Jan · Croissant · 1; 11 Jan · Kopi Susu · 2; 11 Jan · Matcha · 2; 12 Jan · Croissant · 1; 12 Jan · Kopi Susu · 1; 12 Jan · Matcha · 1; 13 Jan · Croissant · 2; 13 Jan · Kopi Susu · 1; 14 Jan · Americano · 1; 14 Jan · Kopi Susu · 1.

**Aturan menulisnya.**

- **Alias ditulis setelah nama tabelnya.** `pesanan o` sama dengan `pesanan AS o`. Huruf `p` sudah dipakai pelanggan, jadi pesanan memakai `o` dari kata order.
  `SELECT p.nama, o.total FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id`
  Hasil: 6 baris (nama, total): Ayu · 30.000; Ayu · 40.000; Bima · 35.000; Bima · 85.000; Citra · 45.000; Fitri · 20.000.
- **Setelah diberi alias, pakai aliasnya.** `pesanan.total` ditolak kalau tabelnya sudah diberi nama `o`.
  `SELECT o.id, o.total FROM pesanan o`
  Hasil: 8 baris (id, total): 1 · 85.000; 2 · 40.000; 3 · 15.000; 4 · 45.000; 5 · 30.000; 6 · 20.000; 7 · 50.000; 8 · 35.000.
- **Satu JOIN, satu ON.** Tiap tabel baru disambungkan ke tabel yang sudah ada di atasnya.
  `SELECT p.nama, i.menu_id, i.jumlah FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id JOIN item_pesanan i ON i.pesanan_id = o.id`
  Hasil: 9 baris (nama, menu_id, jumlah): Ayu · 1 · 2; Ayu · 2 · 1; Bima · 1 · 1; Bima · 2 · 2; Bima · 3 · 1; Bima · 4 · 1; Citra · 1 · 1; Citra · 3 · 1; Fitri · 1 · 1.
- **Tabel penghubung tetap disebut.** Dari pelanggan ke menu harus lewat pesanan dan item_pesanan, walaupun kolomnya tidak ditampilkan.
  `SELECT p.nama AS pelanggan, m.nama AS menu FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id`
  Hasil: 9 baris (pelanggan, menu): Ayu · Kopi Susu; Ayu · Matcha; Bima · Americano; Bima · Croissant; Bima · Kopi Susu; Bima · Matcha; Citra · Croissant; Citra · Kopi Susu; Fitri · Kopi Susu.

**Coba sendiri.** Nyalakan tabelnya satu per satu: pesanan, item_pesanan, menu, lalu pelanggan. Jumlah barisnya bergerak dari 8, menjadi 11, tetap 11, lalu 9 karena dua pesanan tidak punya nama. Menu tidak bisa dinyalakan sebelum item_pesanan.

**Kelihatannya benar.** Nomor pesanan dan nama menunya. Supaya pendek, item_pesanan dilewati.

```sql
SELECT o.id, m.nama
FROM pesanan o
JOIN menu m ON m.id = o.id
```

Hasil: 6 baris (id, nama): 1 · Kopi Susu; 2 · Matcha; 3 · Croissant; 4 · Americano; 5 · Kopi Susu Gula Aren; 6 · Teh Melati. Pesanan dan menu tidak punya kunci yang sama. Pesanan 6 tertulis Teh Melati, padahal menu itu belum pernah dipesan.

Yang benar:

```sql
SELECT o.id, m.nama
FROM pesanan o
JOIN item_pesanan i ON i.pesanan_id = o.id
JOIN menu m ON m.id = i.menu_id
```

Hasil: 11 baris (id, nama): 1 · Croissant; 1 · Matcha; 2 · Kopi Susu; 3 · Americano; 4 · Croissant; 4 · Kopi Susu; 5 · Matcha; 6 · Kopi Susu; 7 · Croissant; 8 · Americano; 8 · Kopi Susu.

**Catatan ringkas.**

- Alias hanya berlaku di query itu.
- Tiga tabel berarti dua JOIN dan dua ON.
- Ikuti kuncinya dari tabel ke tabel, jangan melompat.
- Perhatikan jumlah barisnya setiap menambah tabel.

### Soal

#### Soal 1. Nama yang lebih pendek (Lengkapi)

Query ini ditolak karena `m` belum dikenal. Tampilkan nama menu dan harganya untuk tiap item pesanan.

Isi awal editor:

```sql
SELECT m.nama, m.harga
FROM item_pesanan i
JOIN menu ON menu.id = i.menu_id
```

Jawaban:

```sql
SELECT m.nama, m.harga
FROM item_pesanan i
JOIN menu m ON m.id = i.menu_id
```

Hasil: 11 baris (nama, harga): Americano · 15.000; Americano · 15.000; Croissant · 25.000; Croissant · 25.000; Croissant · 25.000; Kopi Susu · 20.000; Kopi Susu · 20.000; Kopi Susu · 20.000; Kopi Susu · 20.000; Matcha · 30.000; Matcha · 30.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Alias m belum dibuat: `SELECT m.nama, m.harga FROM item_pesanan i JOIN menu ON menu.id = i.menu_id` | Ditolak: `missing FROM-clause entry for table "m"` |
| Nama aslinya masih dipakai di ON: `SELECT m.nama, m.harga FROM item_pesanan i JOIN menu m ON menu.id = i.menu_id` | Ditolak: `invalid reference to FROM-clause entry for table "menu"` |

- **Petunjuk:** (1) Alias ditulis tepat setelah nama tabelnya. (2) Tulis JOIN menu m, lalu pakai m.id di ON.
- **Setelah benar:** Setelah menu bernama m, semua kolomnya disebut dengan m.

#### Soal 2. Isi tiap nota (Lengkapi)

Tampilkan nomor pesanan, nama menu, dan jumlahnya. Tabel menunya belum disambungkan.

Isi awal editor:

```sql
SELECT o.id, m.nama, i.jumlah
FROM pesanan o
JOIN item_pesanan i ON i.pesanan_id = o.id
```

Jawaban:

```sql
SELECT o.id, m.nama, i.jumlah
FROM pesanan o
JOIN item_pesanan i ON i.pesanan_id = o.id
JOIN menu m ON m.id = i.menu_id
```

Hasil: 11 baris (id, nama, jumlah): 1 · Croissant · 1; 1 · Matcha · 2; 2 · Kopi Susu · 2; 3 · Americano · 1; 4 · Croissant · 1; 4 · Kopi Susu · 1; 5 · Matcha · 1; 6 · Kopi Susu · 1; 7 · Croissant · 2; 8 · Americano · 1; 8 · Kopi Susu · 1.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Menu belum disambungkan: `SELECT o.id, m.nama, i.jumlah FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id` | Ditolak: `missing FROM-clause entry for table "m"` |
| Menu disambungkan ke pesanan: `SELECT o.id, m.nama, i.jumlah FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = o.id` | 8 baris (id, nama, jumlah): 1 · Kopi Susu · 1; 1 · Kopi Susu · 2; 2 · Matcha · 2; 3 · Croissant · 1; 4 · Americano · 1; 4 · Americano · 1; 5 · Kopi Susu Gula Aren · 1; 6 · Teh Melati · 1 |

- **Petunjuk:** (1) Tambahkan satu JOIN lagi untuk menu. (2) Nomor menunya ada di item_pesanan: m.id = i.menu_id.
- **Setelah benar:** Jumlah barisnya tetap sebelas, karena tiap item punya tepat satu menu.

#### Soal 3. Siapa memesan berapa porsi (Tulis sendiri)

Tampilkan nama pelanggan, menu_id, dan jumlah untuk tiap item yang dipesannya.

Jawaban:

```sql
SELECT p.nama, i.menu_id, i.jumlah
FROM pelanggan p
JOIN pesanan o ON o.pelanggan_id = p.id
JOIN item_pesanan i ON i.pesanan_id = o.id
```

Hasil: 9 baris (nama, menu_id, jumlah): Ayu · 1 · 2; Ayu · 2 · 1; Bima · 1 · 1; Bima · 2 · 2; Bima · 3 · 1; Bima · 4 · 1; Citra · 1 · 1; Citra · 3 · 1; Fitri · 1 · 1.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Tabel pesanan dilewati: `SELECT p.nama, i.menu_id, i.jumlah FROM pelanggan p JOIN item_pesanan i ON i.pesanan_id = p.id` | 9 baris (nama, menu_id, jumlah): Ayu · 2 · 2; Ayu · 3 · 1; Bima · 1 · 2; Citra · 4 · 1; Dimas · 1 · 1; Dimas · 3 · 1; Eka · 2 · 1; Fitri · 1 · 1; Fitri · 4 · 1 |
| Hanya satu item untuk tiap pesanan: `SELECT p.nama, i.menu_id, i.jumlah FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id JOIN item_pesanan i ON i.id = o.id` | 6 baris (nama, menu_id, jumlah): Ayu · 1 · 1; Ayu · 3 · 1; Bima · 1 · 1; Bima · 2 · 2; Citra · 4 · 1; Fitri · 3 · 1 |

- **Petunjuk:** (1) item_pesanan tidak menyimpan nomor pelanggan. Tabel apa yang ada di antaranya? (2) Urutannya pelanggan, pesanan, lalu item_pesanan.
- **Setelah benar:** Pesanan hanya menjadi jembatan. Kolomnya tidak tampil, tetapi tanpa dia keduanya tidak tersambung.

#### Soal 4. Siapa memesan apa (Tulis sendiri)

Tampilkan nama pelanggan dan nama menu yang dipesannya. Judulnya pelanggan dan menu.

Jawaban:

```sql
SELECT p.nama AS pelanggan, m.nama AS menu
FROM pelanggan p
JOIN pesanan o ON o.pelanggan_id = p.id
JOIN item_pesanan i ON i.pesanan_id = o.id
JOIN menu m ON m.id = i.menu_id
```

Hasil: 9 baris (pelanggan, menu): Ayu · Kopi Susu; Ayu · Matcha; Bima · Americano; Bima · Croissant; Bima · Kopi Susu; Bima · Matcha; Citra · Croissant; Citra · Kopi Susu; Fitri · Kopi Susu.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Langsung dari pelanggan ke menu: `SELECT p.nama AS pelanggan, m.nama AS menu FROM pelanggan p JOIN menu m ON m.id = p.id` | 5 baris (pelanggan, menu): Ayu · Kopi Susu; Bima · Matcha; Citra · Croissant; Dimas · Americano; Eka · Kopi Susu Gula Aren |

- **Petunjuk:** (1) Jalurnya empat tabel, jadi tiga JOIN. (2) Kedua nama perlu alias: p.nama AS pelanggan dan m.nama AS menu.
- **Setelah benar:** Empat tabel, satu jalur kunci dari ujung ke ujung.

#### Soal 5. Menu yang salah (Perbaiki)

Laporan ini menyebut Teh Melati dipesan tanggal 12, padahal belum pernah ada yang memesannya. Betulkan query-nya.

Isi awal editor:

```sql
SELECT o.tanggal, m.nama
FROM pesanan o
JOIN item_pesanan i ON i.pesanan_id = o.id
JOIN menu m ON m.id = i.id
```

Jawaban:

```sql
SELECT o.tanggal, m.nama
FROM pesanan o
JOIN item_pesanan i ON i.pesanan_id = o.id
JOIN menu m ON m.id = i.menu_id
```

Hasil: 11 baris (tanggal, nama): 11 Jan · Americano; 11 Jan · Croissant; 11 Jan · Kopi Susu; 11 Jan · Matcha; 12 Jan · Croissant; 12 Jan · Kopi Susu; 12 Jan · Matcha; 13 Jan · Croissant; 13 Jan · Kopi Susu; 14 Jan · Americano; 14 Jan · Kopi Susu.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| JOIN kedua memakai kunci yang salah: `SELECT o.tanggal, m.nama FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.id` | 6 baris (tanggal, nama): 11 Jan · Americano; 11 Jan · Croissant; 11 Jan · Kopi Susu; 11 Jan · Matcha; 12 Jan · Kopi Susu Gula Aren; 12 Jan · Teh Melati |

- **Petunjuk:** (1) JOIN pertama sudah benar. Periksa ON yang kedua. (2) i.id adalah nomor itemnya. Nomor menunya i.menu_id.
- **Setelah benar:** Kalau hasilnya aneh, periksa ON satu per satu dari atas.

#### Soal 6. Buku penjualan (Tantangan)

Susun buku penjualan untuk pesanan yang ada nama pelanggannya: tanggal, pelanggan, menu, dan jumlah. Urutkan menurut tanggal, lalu nama menu.

Jawaban:

```sql
SELECT o.tanggal, p.nama AS pelanggan, m.nama AS menu, i.jumlah
FROM pesanan o
JOIN pelanggan p ON p.id = o.pelanggan_id
JOIN item_pesanan i ON i.pesanan_id = o.id
JOIN menu m ON m.id = i.menu_id
ORDER BY o.tanggal, m.nama
```

Hasil: 9 baris (tanggal, pelanggan, menu, jumlah): 11 Jan · Bima · Croissant · 1; 11 Jan · Ayu · Kopi Susu · 2; 11 Jan · Bima · Matcha · 2; 12 Jan · Citra · Croissant · 1; 12 Jan · Citra · Kopi Susu · 1; 12 Jan · Ayu · Matcha · 1; 13 Jan · Fitri · Kopi Susu · 1; 14 Jan · Bima · Americano · 1; 14 Jan · Bima · Kopi Susu · 1.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Urutannya menurut pelanggan: `SELECT o.tanggal, p.nama AS pelanggan, m.nama AS menu, i.jumlah FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id ORDER BY o.tanggal, p.nama, m.nama` | 9 baris (tanggal, pelanggan, menu, jumlah): 11 Jan · Ayu · Kopi Susu · 2; 11 Jan · Bima · Croissant · 1; 11 Jan · Bima · Matcha · 2; 12 Jan · Ayu · Matcha · 1; 12 Jan · Citra · Croissant · 1; 12 Jan · Citra · Kopi Susu · 1; 13 Jan · Fitri · Kopi Susu · 1; 14 Jan · Bima · Americano · 1; 14 Jan · Bima · Kopi Susu · 1 |
| Pelanggan disambungkan ke nomor pesanan: `SELECT o.tanggal, p.nama AS pelanggan, m.nama AS menu, i.jumlah FROM pesanan o JOIN pelanggan p ON p.id = o.id JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id ORDER BY o.tanggal, m.nama` | 9 baris (tanggal, pelanggan, menu, jumlah): 11 Jan · Citra · Americano · 1; 11 Jan · Ayu · Croissant · 1; 11 Jan · Bima · Kopi Susu · 2; 11 Jan · Ayu · Matcha · 2; 12 Jan · Dimas · Croissant · 1; 12 Jan · Dimas · Kopi Susu · 1; 12 Jan · Eka · Matcha · 1; 14 Jan · Fitri · Americano · 1; 14 Jan · Fitri · Kopi Susu · 1 |

- **Petunjuk:** (1) Mulai dari pesanan, lalu sambungkan pelanggan, item_pesanan, dan menu. (2) ORDER BY o.tanggal, m.nama.
- **Setelah benar:** Satu buku dari empat tabel. Pesanan tanpa nama belum ikut, dan itu dibereskan di pelajaran berikutnya.

**Layar selesai:** Kamu bisa menelusuri data dari satu tabel ke tabel lain.

## 6.3 LEFT JOIN dan RIGHT JOIN

**Gagasan:** Satu sisi dijaga: semua barisnya tetap ada, walaupun tidak punya pasangan.

### Materi

**Permintaan.** Pemilik kedai mau mengirim kupon ke pelanggan yang belum pernah memesan. Dengan JOIN biasa, mereka justru hilang.

**Contoh yang bergerak.**

```sql
SELECT p.nama, o.id AS pesanan
FROM pelanggan p
LEFT JOIN pesanan o ON o.pelanggan_id = p.id
```

1. `FROM pelanggan p`: Enam pelanggan datang. Mereka ada di sisi kiri.
2. `LEFT JOIN pesanan o`: Yang punya pesanan dipasangkan. Dimas dan Eka tidak dapat pasangan, tetapi tetap ikut, dan kolom pesanannya berisi NULL.
3. `SELECT`: Delapan baris. Dua di antaranya dengan pesanan NULL.

Hasil: 8 baris (nama, pesanan): Ayu · 2; Ayu · 5; Bima · 1; Bima · 8; Citra · 4; Dimas · NULL; Eka · NULL; Fitri · 6.

**Aturan menulisnya.**

- **Kiri adalah tabel yang disebut lebih dulu.** LEFT JOIN menjaga semua barisnya. Di sini semua pesanan muncul, dan dua di antaranya tanpa nama.
  `SELECT o.id, p.nama FROM pesanan o LEFT JOIN pelanggan p ON p.id = o.pelanggan_id`
  Hasil: 8 baris (id, nama): 1 · Bima; 2 · Ayu; 3 · NULL; 4 · Citra; 5 · Ayu; 6 · Fitri; 7 · NULL; 8 · Bima.
- **Cari yang tidak punya pasangan dengan IS NULL.** Periksa kolom `id` dari tabel kanan, karena aslinya kolom itu tidak pernah kosong.
  `SELECT p.nama FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id WHERE o.id IS NULL`
  Hasil: 2 baris (nama): Dimas; Eka.
- **RIGHT JOIN menjaga sisi kanan.** Hasilnya sama dengan LEFT JOIN yang tabelnya ditukar. Kebanyakan orang memilih LEFT JOIN, supaya tabel yang dijaga selalu di atas.
  `SELECT o.id, p.nama FROM pelanggan p RIGHT JOIN pesanan o ON o.pelanggan_id = p.id`
  Hasil: 8 baris (id, nama): 1 · Bima; 2 · Ayu; 3 · NULL; 4 · Citra; 5 · Ayu; 6 · Fitri; 7 · NULL; 8 · Bima.
- **Sekali LEFT, lanjutkan dengan LEFT.** JOIN biasa di bawahnya membuang lagi baris yang berisi NULL.
  `SELECT p.nama, i.menu_id FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id LEFT JOIN item_pesanan i ON i.pesanan_id = o.id`
  Hasil: 11 baris (nama, menu_id): Ayu · 1; Ayu · 2; Bima · 1; Bima · 2; Bima · 3; Bima · 4; Citra · 1; Citra · 3; Dimas · NULL; Eka · NULL; Fitri · 1.

**Coba sendiri.** Tiga tombol: JOIN, LEFT JOIN, RIGHT JOIN. Pelanggan di kiri, pesanan di kanan. JOIN membuang keempat baris tanpa pasangan ke kolam. LEFT JOIN menjaga Dimas dan Eka, RIGHT JOIN menjaga pesanan 3 dan 7. Jumlah barisnya 6, 8, dan 8.

**Kelihatannya benar.** Semua pelanggan harus muncul, jadi dipakai LEFT JOIN. Hasilnya delapan baris, sama seperti yang benar.

```sql
SELECT p.nama, o.id AS pesanan
FROM pesanan o
LEFT JOIN pelanggan p ON p.id = o.pelanggan_id
```

Hasil: 8 baris (nama, pesanan): Ayu · 2; Ayu · 5; Bima · 1; Bima · 8; Citra · 4; Fitri · 6; NULL · 3; NULL · 7. Yang dijaga adalah tabel di FROM, yaitu pesanan. Dimas dan Eka tetap hilang, dan muncul dua baris tanpa nama.

Yang benar:

```sql
SELECT p.nama, o.id AS pesanan
FROM pelanggan p
LEFT JOIN pesanan o ON o.pelanggan_id = p.id
```

Hasil: 8 baris (nama, pesanan): Ayu · 2; Ayu · 5; Bima · 1; Bima · 8; Citra · 4; Dimas · NULL; Eka · NULL; Fitri · 6.

**Catatan ringkas.**

- Tulis tabel yang semua barisnya harus ada di FROM, lalu LEFT JOIN.
- Yang tidak punya pasangan diisi NULL.
- LEFT JOIN ditambah IS NULL mencari yang tidak ada.
- RIGHT JOIN adalah LEFT JOIN yang dibalik.

### Soal

#### Soal 1. Semua menu (Lengkapi)

Tampilkan semua menu dan jumlah di tiap item pesanannya. Menu yang belum pernah dipesan juga harus muncul.

Isi awal editor:

```sql
SELECT m.nama, i.jumlah
FROM menu m
JOIN item_pesanan i ON i.menu_id = m.id
```

Jawaban:

```sql
SELECT m.nama, i.jumlah
FROM menu m
LEFT JOIN item_pesanan i ON i.menu_id = m.id
```

Hasil: 13 baris (nama, jumlah): Americano · 1; Americano · 1; Croissant · 1; Croissant · 1; Croissant · 2; Kopi Susu · 1; Kopi Susu · 1; Kopi Susu · 1; Kopi Susu · 2; Kopi Susu Gula Aren · NULL; Matcha · 1; Matcha · 2; Teh Melati · NULL.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Menu yang belum dipesan hilang: `SELECT m.nama, i.jumlah FROM menu m JOIN item_pesanan i ON i.menu_id = m.id` | 11 baris (nama, jumlah): Americano · 1; Americano · 1; Croissant · 1; Croissant · 1; Croissant · 2; Kopi Susu · 1; Kopi Susu · 1; Kopi Susu · 1; Kopi Susu · 2; Matcha · 1; Matcha · 2 |
| Sisi yang dijaga salah: `SELECT m.nama, i.jumlah FROM menu m RIGHT JOIN item_pesanan i ON i.menu_id = m.id` | 11 baris (nama, jumlah): Americano · 1; Americano · 1; Croissant · 1; Croissant · 1; Croissant · 2; Kopi Susu · 1; Kopi Susu · 1; Kopi Susu · 1; Kopi Susu · 2; Matcha · 1; Matcha · 2 |

- **Petunjuk:** (1) Ada enam menu. Mana yang tidak muncul? (2) Ganti JOIN dengan LEFT JOIN.
- **Setelah benar:** Kopi Susu Gula Aren dan Teh Melati muncul dengan NULL. Mereka ada di menu, tetapi belum pernah dipesan.

#### Soal 2. Kupon untuk yang belum pesan (Lengkapi)

Siapa yang belum pernah memesan? Tampilkan namanya saja.

Isi awal editor:

```sql
SELECT p.nama
FROM pelanggan p
LEFT JOIN pesanan o ON o.pelanggan_id = p.id
```

Jawaban:

```sql
SELECT p.nama
FROM pelanggan p
LEFT JOIN pesanan o ON o.pelanggan_id = p.id
WHERE o.id IS NULL
```

Hasil: 2 baris (nama): Dimas; Eka.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Belum disaring: `SELECT p.nama FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id` | 8 baris (nama): Ayu; Ayu; Bima; Bima; Citra; Dimas; Eka; Fitri |
| Memakai = NULL: `SELECT p.nama FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id WHERE o.id = NULL` | 0 baris (nama) |
| NULL di kolom yang salah: `SELECT p.nama FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id WHERE p.kota IS NULL` | 2 baris (nama): Dimas; Fitri |

- **Petunjuk:** (1) Yang belum memesan punya NULL di semua kolom pesanan. (2) Tambahkan WHERE o.id IS NULL.
- **Setelah benar:** LEFT JOIN menjaga mereka tetap ada, lalu IS NULL mengambil hanya mereka.

#### Soal 3. Kapan mereka datang (Tulis sendiri)

Tampilkan semua pelanggan dan tanggal pesanannya, termasuk yang belum pernah memesan. Kolomnya nama dan tanggal.

Jawaban:

```sql
SELECT p.nama, o.tanggal
FROM pelanggan p
LEFT JOIN pesanan o ON o.pelanggan_id = p.id
```

Hasil: 8 baris (nama, tanggal): Ayu · 11 Jan; Ayu · 12 Jan; Bima · 11 Jan; Bima · 14 Jan; Citra · 12 Jan; Dimas · NULL; Eka · NULL; Fitri · 13 Jan.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Yang belum memesan hilang: `SELECT p.nama, o.tanggal FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id` | 6 baris (nama, tanggal): Ayu · 11 Jan; Ayu · 12 Jan; Bima · 11 Jan; Bima · 14 Jan; Citra · 12 Jan; Fitri · 13 Jan |
| Yang dijaga pesanannya: `SELECT p.nama, o.tanggal FROM pesanan o LEFT JOIN pelanggan p ON p.id = o.pelanggan_id` | 8 baris (nama, tanggal): Ayu · 11 Jan; Ayu · 12 Jan; Bima · 11 Jan; Bima · 14 Jan; Citra · 12 Jan; Fitri · 13 Jan; NULL · 11 Jan; NULL · 13 Jan |

- **Petunjuk:** (1) Tabel mana yang semua barisnya harus ada? Tulis itu di FROM. (2) FROM pelanggan p, lalu LEFT JOIN pesanan o.
- **Setelah benar:** Dimas dan Eka tetap tampil dengan tanggal NULL.

#### Soal 4. Menu yang tidak laku (Tulis sendiri)

Menu apa yang belum pernah dipesan? Tampilkan nama dan harganya.

Jawaban:

```sql
SELECT m.nama, m.harga
FROM menu m
LEFT JOIN item_pesanan i ON i.menu_id = m.id
WHERE i.id IS NULL
```

Hasil: 2 baris (nama, harga): Kopi Susu Gula Aren · 23.000; Teh Melati · 12.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| JOIN biasa tidak menyisakan NULL: `SELECT m.nama, m.harga FROM menu m JOIN item_pesanan i ON i.menu_id = m.id WHERE i.id IS NULL` | 0 baris (nama, harga) |
| Dimulai dari item_pesanan: `SELECT m.nama, m.harga FROM item_pesanan i LEFT JOIN menu m ON m.id = i.menu_id WHERE i.id IS NULL` | 0 baris (nama, harga) |

- **Petunjuk:** (1) Polanya sama dengan mencari pelanggan yang belum memesan. (2) LEFT JOIN item_pesanan, lalu WHERE i.id IS NULL.
- **Setelah benar:** Pola ini berguna untuk mencari apa pun yang belum ada.

#### Soal 5. Pesanan yang hilang (Perbaiki)

Kasir mau semua pesanan tampil, dengan nama kalau ada. Pesanan 3 dan 7 tidak muncul, malah ada dua pelanggan tanpa pesanan. Betulkan query-nya.

Isi awal editor:

```sql
SELECT p.nama, o.id AS pesanan, o.total
FROM pelanggan p
LEFT JOIN pesanan o ON o.pelanggan_id = p.id
```

Jawaban:

```sql
SELECT p.nama, o.id AS pesanan, o.total
FROM pelanggan p
RIGHT JOIN pesanan o ON o.pelanggan_id = p.id
```

Hasil: 8 baris (nama, pesanan, total): Ayu · 2 · 40.000; Ayu · 5 · 30.000; Bima · 1 · 85.000; Bima · 8 · 35.000; Citra · 4 · 45.000; Fitri · 6 · 20.000; NULL · 3 · 15.000; NULL · 7 · 50.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Yang dijaga pelanggannya: `SELECT p.nama, o.id AS pesanan, o.total FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id` | 8 baris (nama, pesanan, total): Ayu · 2 · 40.000; Ayu · 5 · 30.000; Bima · 1 · 85.000; Bima · 8 · 35.000; Citra · 4 · 45.000; Dimas · NULL · NULL; Eka · NULL · NULL; Fitri · 6 · 20.000 |
| Tidak ada yang dijaga: `SELECT p.nama, o.id AS pesanan, o.total FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id` | 6 baris (nama, pesanan, total): Ayu · 2 · 40.000; Ayu · 5 · 30.000; Bima · 1 · 85.000; Bima · 8 · 35.000; Citra · 4 · 45.000; Fitri · 6 · 20.000 |

- **Petunjuk:** (1) Tabel pesanan ada di sisi kanan. (2) Ganti LEFT dengan RIGHT, atau tukar kedua tabelnya.
- **Setelah benar:** Menukar tabelnya lalu memakai LEFT JOIN juga benar. Hasilnya sama.

#### Soal 6. Kebiasaan tiap pelanggan (Tantangan)

Tampilkan semua pelanggan dan nama menu yang pernah dipesannya, termasuk yang belum pernah memesan. Judulnya pelanggan dan menu.

Jawaban:

```sql
SELECT p.nama AS pelanggan, m.nama AS menu
FROM pelanggan p
LEFT JOIN pesanan o ON o.pelanggan_id = p.id
LEFT JOIN item_pesanan i ON i.pesanan_id = o.id
LEFT JOIN menu m ON m.id = i.menu_id
```

Hasil: 11 baris (pelanggan, menu): Ayu · Kopi Susu; Ayu · Matcha; Bima · Americano; Bima · Croissant; Bima · Kopi Susu; Bima · Matcha; Citra · Croissant; Citra · Kopi Susu; Dimas · NULL; Eka · NULL; Fitri · Kopi Susu.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| JOIN terakhir membuang NULL: `SELECT p.nama AS pelanggan, m.nama AS menu FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id LEFT JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id` | 9 baris (pelanggan, menu): Ayu · Kopi Susu; Ayu · Matcha; Bima · Americano; Bima · Croissant; Bima · Kopi Susu; Bima · Matcha; Citra · Croissant; Citra · Kopi Susu; Fitri · Kopi Susu |

- **Petunjuk:** (1) Jalurnya sama dengan pelajaran sebelumnya: pelanggan, pesanan, item_pesanan, menu. (2) Ketiga JOIN-nya harus LEFT.
- **Setelah benar:** Satu JOIN biasa di ujung sudah cukup untuk menghilangkan Dimas dan Eka.

**Layar selesai:** Kamu bisa menemukan yang tidak ada, bukan hanya yang ada.

## 6.4 JOIN dengan WHERE dan GROUP BY

**Gagasan:** Hasil JOIN adalah tabel biasa: bisa disaring, lalu dikumpulkan.

### Materi

**Permintaan.** Pemilik kedai mau tahu penjualan tiap kota. Kotanya di tabel pelanggan, uangnya di tabel pesanan.

**Contoh yang bergerak.**

```sql
SELECT p.kota, SUM(o.total) AS penjualan
FROM pesanan o
JOIN pelanggan p ON p.id = o.pelanggan_id
GROUP BY p.kota
```

1. `FROM pesanan o`: Delapan pesanan datang, belum ada kotanya.
2. `JOIN pelanggan p`: Enam pesanan dapat kota dari pelanggannya.
3. `GROUP BY p.kota`: Enam baris naik ke tiga nampan: Sleman, Bantul, dan NULL.
4. `SELECT`: Tiga nampan menjadi tiga baris.

Hasil: 3 baris (kota, penjualan): Bantul · 45.000; NULL · 20.000; Sleman · 190.000.

**Aturan menulisnya.**

- **Urutannya JOIN, WHERE, lalu GROUP BY.** Sambungkan dulu, buang yang tidak perlu, baru kumpulkan.
  `SELECT p.kota, SUM(o.total) AS penjualan FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id WHERE o.tanggal >= '2027-01-12' GROUP BY p.kota`
  Hasil: 3 baris (kota, penjualan): Bantul · 45.000; NULL · 20.000; Sleman · 65.000.
- **Kolomnya boleh dari tabel mana saja.** Kategori dan harga dari menu, jumlah dari item_pesanan. Keduanya bisa langsung dikalikan.
  `SELECT m.kategori, SUM(m.harga * i.jumlah) AS omzet FROM item_pesanan i JOIN menu m ON m.id = i.menu_id GROUP BY m.kategori`
  Hasil: 3 baris (kategori, omzet): kopi · 130.000; makanan · 100.000; non-kopi · 90.000.
- **Supaya yang nol ikut, pakai LEFT JOIN dan COUNT(kolom).** `COUNT(o.id)` melewati NULL, jadi Dimas dan Eka tertulis 0. `COUNT(*)` akan menulis 1.
  `SELECT p.nama, COUNT(o.id) AS banyak_pesanan FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id GROUP BY p.nama`
  Hasil: 6 baris (nama, banyak_pesanan): Ayu · 2; Bima · 2; Citra · 1; Dimas · 0; Eka · 0; Fitri · 1.
- **Syarat untuk tabel kanan ditulis di ON.** Di WHERE, syarat itu membuang baris NULL yang sudah dijaga LEFT JOIN.
  `SELECT p.nama, o.id AS pesanan FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id AND o.tanggal >= '2027-01-13'`
  Hasil: 6 baris (nama, pesanan): Ayu · NULL; Bima · 8; Citra · NULL; Dimas · NULL; Eka · NULL; Fitri · 6.

**Coba sendiri.** Hitung pesanan tiap pelanggan sejak tanggal 13. Dua sakelar: JOIN atau LEFT JOIN, dan syarat tanggalnya di WHERE atau di ON. Hanya LEFT JOIN dengan syarat di ON yang menampilkan keenam pelanggan. Tiga pilihan lain menyisakan dua.

**Kelihatannya benar.** Banyak pesanan tiap pelanggan sejak tanggal 13. Sudah memakai LEFT JOIN supaya semuanya muncul.

```sql
SELECT p.nama, COUNT(o.id) AS banyak_pesanan
FROM pelanggan p
LEFT JOIN pesanan o ON o.pelanggan_id = p.id
WHERE o.tanggal >= '2027-01-13'
GROUP BY p.nama
```

Hasil: 2 baris (nama, banyak_pesanan): Bima · 1; Fitri · 1. WHERE menguji baris setelah disambungkan. Tanggal yang NULL tidak lolos, jadi LEFT JOIN-nya percuma.

Yang benar:

```sql
SELECT p.nama, COUNT(o.id) AS banyak_pesanan
FROM pelanggan p
LEFT JOIN pesanan o ON o.pelanggan_id = p.id AND o.tanggal >= '2027-01-13'
GROUP BY p.nama
```

Hasil: 6 baris (nama, banyak_pesanan): Ayu · 0; Bima · 1; Citra · 0; Dimas · 0; Eka · 0; Fitri · 1.

**Catatan ringkas.**

- Sambungkan dulu, saring, baru kumpulkan.
- Untuk LEFT JOIN, syarat tabel kanan di ON. Kecuali IS NULL, yang memang mencari baris kosong.
- COUNT(kolom kanan) memberi 0, COUNT(*) memberi 1.

### Soal

#### Soal 1. Porsi tiap kategori (Lengkapi)

Berapa porsi yang terjual di tiap kategori? Judulnya porsi.

Isi awal editor:

```sql
SELECT m.kategori, COUNT(*) AS porsi
FROM item_pesanan i
JOIN menu m ON m.id = i.menu_id
GROUP BY m.kategori
```

Jawaban:

```sql
SELECT m.kategori, SUM(i.jumlah) AS porsi
FROM item_pesanan i
JOIN menu m ON m.id = i.menu_id
GROUP BY m.kategori
```

Hasil: 3 baris (kategori, porsi): kopi · 7; makanan · 4; non-kopi · 3.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Yang dihitung barisnya: `SELECT m.kategori, COUNT(*) AS porsi FROM item_pesanan i JOIN menu m ON m.id = i.menu_id GROUP BY m.kategori` | 3 baris (kategori, porsi): kopi · 6; makanan · 3; non-kopi · 2 |

- **Petunjuk:** (1) Satu item bisa berisi dua porsi. (2) Ganti COUNT(*) dengan SUM(i.jumlah).
- **Setelah benar:** Kategori dari menu, jumlahnya dari item_pesanan. JOIN mempertemukan keduanya.

#### Soal 2. Pesanan dari Sleman (Lengkapi)

Tampilkan nama, tanggal, dan total untuk pesanan dari pelanggan di Sleman.

Isi awal editor:

```sql
SELECT p.nama, o.tanggal, o.total
FROM pesanan o
JOIN pelanggan p ON p.id = o.pelanggan_id
```

Jawaban:

```sql
SELECT p.nama, o.tanggal, o.total
FROM pesanan o
JOIN pelanggan p ON p.id = o.pelanggan_id
WHERE p.kota = 'Sleman'
```

Hasil: 4 baris (nama, tanggal, total): Ayu · 11 Jan · 40.000; Ayu · 12 Jan · 30.000; Bima · 11 Jan · 85.000; Bima · 14 Jan · 35.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Semua kota ikut: `SELECT p.nama, o.tanggal, o.total FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id` | 6 baris (nama, tanggal, total): Ayu · 11 Jan · 40.000; Ayu · 12 Jan · 30.000; Bima · 11 Jan · 85.000; Bima · 14 Jan · 35.000; Citra · 12 Jan · 45.000; Fitri · 13 Jan · 20.000 |
| Huruf kecil: `SELECT p.nama, o.tanggal, o.total FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id WHERE p.kota = 'sleman'` | 0 baris (nama, tanggal, total) |

- **Petunjuk:** (1) Kotanya ada di tabel pelanggan. (2) Tambahkan WHERE p.kota = 'Sleman'.
- **Setelah benar:** Kolom yang disaring tidak harus ditampilkan.

#### Soal 3. Belanja tiap orang (Tulis sendiri)

Berapa total belanja tiap pelanggan? Cukup yang pernah memesan. Tampilkan nama dan belanja.

Jawaban:

```sql
SELECT p.nama, SUM(o.total) AS belanja
FROM pesanan o
JOIN pelanggan p ON p.id = o.pelanggan_id
GROUP BY p.nama
```

Hasil: 4 baris (nama, belanja): Ayu · 70.000; Bima · 120.000; Citra · 45.000; Fitri · 20.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Pecah per pesanan: `SELECT p.nama, SUM(o.total) AS belanja FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id GROUP BY p.nama, o.id` | 6 baris (nama, belanja): Ayu · 30.000; Ayu · 40.000; Bima · 35.000; Bima · 85.000; Citra · 45.000; Fitri · 20.000 |
| Pasangannya salah: `SELECT p.nama, SUM(o.total) AS belanja FROM pesanan o JOIN pelanggan p ON p.id = o.id GROUP BY p.nama` | 6 baris (nama, belanja): Ayu · 85.000; Bima · 40.000; Citra · 15.000; Dimas · 45.000; Eka · 30.000; Fitri · 35.000 |

- **Petunjuk:** (1) Sambungkan dulu supaya ada namanya, lalu kumpulkan. (2) GROUP BY p.nama dan SUM(o.total).
- **Setelah benar:** Kalau ada dua orang bernama sama, kelompokkan dengan p.id dan p.nama supaya tidak tercampur.

#### Soal 4. Yang datang dan yang belum (Tulis sendiri)

Berapa kali tiap pelanggan memesan? Yang belum pernah harus tertulis 0. Tampilkan nama dan banyak_pesanan.

Jawaban:

```sql
SELECT p.nama, COUNT(o.id) AS banyak_pesanan
FROM pelanggan p
LEFT JOIN pesanan o ON o.pelanggan_id = p.id
GROUP BY p.nama
```

Hasil: 6 baris (nama, banyak_pesanan): Ayu · 2; Bima · 2; Citra · 1; Dimas · 0; Eka · 0; Fitri · 1.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Yang belum memesan tertulis 1: `SELECT p.nama, COUNT(*) AS banyak_pesanan FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id GROUP BY p.nama` | 6 baris (nama, banyak_pesanan): Ayu · 2; Bima · 2; Citra · 1; Dimas · 1; Eka · 1; Fitri · 1 |
| Yang belum memesan hilang: `SELECT p.nama, COUNT(o.id) AS banyak_pesanan FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id GROUP BY p.nama` | 4 baris (nama, banyak_pesanan): Ayu · 2; Bima · 2; Citra · 1; Fitri · 1 |

- **Petunjuk:** (1) LEFT JOIN menjaga yang belum memesan. Berapa barisnya untuk mereka? (2) COUNT(o.id) melewati NULL, COUNT(*) tidak.
- **Setelah benar:** Dimas dan Eka punya satu baris berisi NULL. COUNT(o.id) menghitungnya 0.

#### Soal 5. Pesanan borongan (Perbaiki)

Untuk tiap menu, hitung item yang jumlahnya 2 atau lebih. Semua menu harus tampil, tetapi yang muncul hanya tiga. Betulkan query-nya.

Isi awal editor:

```sql
SELECT m.nama, COUNT(i.id) AS borongan
FROM menu m
LEFT JOIN item_pesanan i ON i.menu_id = m.id
WHERE i.jumlah >= 2
GROUP BY m.nama
```

Jawaban:

```sql
SELECT m.nama, COUNT(i.id) AS borongan
FROM menu m
LEFT JOIN item_pesanan i ON i.menu_id = m.id AND i.jumlah >= 2
GROUP BY m.nama
```

Hasil: 6 baris (nama, borongan): Americano · 0; Croissant · 1; Kopi Susu · 1; Kopi Susu Gula Aren · 0; Matcha · 1; Teh Melati · 0.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| WHERE membuang yang dijaga: `SELECT m.nama, COUNT(i.id) AS borongan FROM menu m LEFT JOIN item_pesanan i ON i.menu_id = m.id WHERE i.jumlah >= 2 GROUP BY m.nama` | 3 baris (nama, borongan): Croissant · 1; Kopi Susu · 1; Matcha · 1 |
| Menambah IS NULL, Americano tetap hilang: `SELECT m.nama, COUNT(i.id) AS borongan FROM menu m LEFT JOIN item_pesanan i ON i.menu_id = m.id WHERE i.jumlah >= 2 OR i.id IS NULL GROUP BY m.nama` | 5 baris (nama, borongan): Croissant · 1; Kopi Susu · 1; Kopi Susu Gula Aren · 0; Matcha · 1; Teh Melati · 0 |

- **Petunjuk:** (1) LEFT JOIN sudah benar. Apa yang membuang barisnya setelah itu? (2) Pindahkan i.jumlah >= 2 ke ON dengan AND.
- **Setelah benar:** Di ON, syaratnya hanya memilih pasangan. Menunya tetap tampil walaupun tidak dapat pasangan.

#### Soal 6. Kategori terlaris (Tantangan)

Mulai tanggal 12, berapa porsi terjual di tiap kategori? Tampilkan kategori dan porsi, hanya yang porsinya 2 atau lebih, dari yang terbanyak.

Jawaban:

```sql
SELECT m.kategori, SUM(i.jumlah) AS porsi
FROM pesanan o
JOIN item_pesanan i ON i.pesanan_id = o.id
JOIN menu m ON m.id = i.menu_id
WHERE o.tanggal >= '2027-01-12'
GROUP BY m.kategori
HAVING SUM(i.jumlah) >= 2
ORDER BY porsi DESC
```

Hasil: 2 baris (kategori, porsi): kopi · 4; makanan · 3.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Tanggal 11 ikut: `SELECT m.kategori, SUM(i.jumlah) AS porsi FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id GROUP BY m.kategori HAVING SUM(i.jumlah) >= 2 ORDER BY porsi DESC` | 3 baris (kategori, porsi): kopi · 7; makanan · 4; non-kopi · 3 |
| Syarat porsi dipasang per item: `SELECT m.kategori, SUM(i.jumlah) AS porsi FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id WHERE o.tanggal >= '2027-01-12' AND i.jumlah >= 2 GROUP BY m.kategori ORDER BY porsi DESC` | 1 baris (kategori, porsi): makanan · 2 |

- **Petunjuk:** (1) Tanggal, porsi, dan kategori ada di tiga tabel. (2) Tanggal disaring di WHERE, porsinya di HAVING.
- **Setelah benar:** JOIN, WHERE, GROUP BY, HAVING, dan ORDER BY dalam satu laporan.

**Layar selesai:** Kamu bisa membuat laporan dari beberapa tabel.

## 6.5 FULL, CROSS, dan SELF JOIN

**Gagasan:** Tiga bentuk untuk kebutuhan khusus: menjaga kedua sisi, membuat semua kombinasi, dan menyambungkan tabel dengan dirinya sendiri.

### Materi

**Permintaan.** Pemilik kedai mencocokkan dua buku. Ia mau satu daftar berisi pelanggan tanpa pesanan dan pesanan tanpa nama sekaligus.

**Contoh yang bergerak.**

```sql
SELECT p.nama, o.id AS pesanan
FROM pelanggan p
FULL JOIN pesanan o ON o.pelanggan_id = p.id
```

1. `FROM pelanggan p`: Enam pelanggan datang.
2. `FULL JOIN pesanan o`: Enam pasang menyatu. Dimas, Eka, pesanan 3, dan pesanan 7 tetap ikut, dan sisi yang kosong berisi NULL. Tidak ada yang masuk kolam.
3. `SELECT`: Sepuluh baris.

Hasil: 10 baris (nama, pesanan): Ayu · 2; Ayu · 5; Bima · 1; Bima · 8; Citra · 4; Dimas · NULL; Eka · NULL; Fitri · 6; NULL · 3; NULL · 7.

**Aturan menulisnya.**

- **FULL JOIN menjaga kedua sisi.** Nama lengkapnya FULL OUTER JOIN. Tambahkan IS NULL untuk melihat yang tidak cocok saja.
  `SELECT p.nama, o.id AS pesanan FROM pelanggan p FULL JOIN pesanan o ON o.pelanggan_id = p.id WHERE p.id IS NULL OR o.id IS NULL`
  Hasil: 4 baris (nama, pesanan): Dimas · NULL; Eka · NULL; NULL · 3; NULL · 7.
- **CROSS JOIN tidak memakai ON.** Setiap baris dipasangkan dengan setiap baris lain. Cocok untuk membuat daftar kombinasi.
  `SELECT m.nama, u.nama AS ukuran FROM menu m CROSS JOIN ukuran u WHERE m.kategori = 'kopi'`
  Hasil: 9 baris (nama, ukuran): Americano · besar; Americano · kecil; Americano · sedang; Kopi Susu · besar; Kopi Susu · kecil; Kopi Susu · sedang; Kopi Susu Gula Aren · besar; Kopi Susu Gula Aren · kecil; Kopi Susu Gula Aren · sedang.
- **Jumlah barisnya dikalikan.** Enam menu dikali tiga ukuran menjadi 18 baris. Seribu dikali seribu menjadi sejuta.
  `SELECT COUNT(*) AS banyak_baris FROM menu CROSS JOIN ukuran`
  Hasil: 1 baris (banyak_baris): 18.
- **SELF JOIN memakai tabel yang sama dua kali.** Bukan perintah baru, hanya JOIN biasa. Aliasnya wajib, supaya keduanya bisa dibedakan.
  `SELECT teman.nama, pengajak.nama AS pengajak FROM pelanggan teman JOIN pelanggan pengajak ON pengajak.id = teman.diajak_oleh`
  Hasil: 4 baris (nama, pengajak): Bima · Ayu; Citra · Ayu; Dimas · Citra; Fitri · Bima.

**Coba sendiri.** Papan 6 pelanggan kali 8 pesanan. Pilih jenis JOIN-nya: JOIN, LEFT, RIGHT, FULL, atau CROSS. Kotak yang berpasangan menyala, dan yang tetap ikut tanpa pasangan menyala di pinggir papan. Jumlah barisnya 6, 8, 8, 10, dan 48.

**Kelihatannya benar.** Uang semua pesanan yang ada namanya. Kedua tabel sudah disebut, dan tidak ada pesan error.

```sql
SELECT SUM(o.total) AS penjualan
FROM pesanan o, pelanggan p
```

Hasil: 1 baris (penjualan): 1.920.000. Dua tabel yang dipisah koma sama dengan CROSS JOIN. Tiap pesanan tersalin enam kali, sekali untuk tiap pelanggan, jadi 320.000 menjadi 1.920.000.

Yang benar:

```sql
SELECT SUM(o.total) AS penjualan
FROM pesanan o
JOIN pelanggan p ON p.id = o.pelanggan_id
```

Hasil: 1 baris (penjualan): 255.000.

**Catatan ringkas.**

- FULL JOIN untuk mencocokkan dua daftar.
- CROSS JOIN untuk semua kombinasi. Kalau muncul tanpa sengaja, hasilnya membengkak.
- SELF JOIN untuk hubungan di dalam satu tabel, seperti siapa mengajak siapa.
- Yang dipakai sehari-hari tetap JOIN dan LEFT JOIN.

### Soal

#### Soal 1. Siapa mengajak siapa (Lengkapi)

Tampilkan nama pelanggan dan nama temannya yang mengajak. Judulnya nama dan pengajak.

Isi awal editor:

```sql
SELECT teman.nama, pengajak.nama AS pengajak
FROM pelanggan teman
JOIN pelanggan pengajak ON pengajak.id = teman.id
```

Jawaban:

```sql
SELECT teman.nama, pengajak.nama AS pengajak
FROM pelanggan teman
JOIN pelanggan pengajak ON pengajak.id = teman.diajak_oleh
```

Hasil: 4 baris (nama, pengajak): Bima · Ayu; Citra · Ayu; Dimas · Citra; Fitri · Bima.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Semua orang mengajak dirinya sendiri: `SELECT teman.nama, pengajak.nama AS pengajak FROM pelanggan teman JOIN pelanggan pengajak ON pengajak.id = teman.id` | 6 baris (nama, pengajak): Ayu · Ayu; Bima · Bima; Citra · Citra; Dimas · Dimas; Eka · Eka; Fitri · Fitri |
| Arahnya terbalik: `SELECT teman.nama, pengajak.nama AS pengajak FROM pelanggan teman JOIN pelanggan pengajak ON teman.id = pengajak.diajak_oleh` | 4 baris (nama, pengajak): Ayu · Bima; Ayu · Citra; Bima · Fitri; Citra · Dimas |

- **Petunjuk:** (1) Nomor pengajaknya disimpan di kolom diajak_oleh. (2) Syaratnya pengajak.id = teman.diajak_oleh.
- **Setelah benar:** Tabelnya satu, tetapi dibaca sebagai dua peran: yang diajak dan yang mengajak.

#### Soal 2. Ukuran gelas (Lengkapi)

Buat semua pasangan minuman non-kopi dengan ukurannya. Kolomnya nama dan ukuran.

Isi awal editor:

```sql
SELECT m.nama, u.nama AS ukuran
FROM menu m
JOIN ukuran u ON u.id = m.id
WHERE m.kategori = 'non-kopi'
```

Jawaban:

```sql
SELECT m.nama, u.nama AS ukuran
FROM menu m
CROSS JOIN ukuran u
WHERE m.kategori = 'non-kopi'
```

Hasil: 6 baris (nama, ukuran): Matcha · besar; Matcha · kecil; Matcha · sedang; Teh Melati · besar; Teh Melati · kecil; Teh Melati · sedang.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Nomor menu dikira nomor ukuran: `SELECT m.nama, u.nama AS ukuran FROM menu m JOIN ukuran u ON u.id = m.id WHERE m.kategori = 'non-kopi'` | 1 baris (nama, ukuran): Matcha · sedang |
| CROSS JOIN diberi ON: `SELECT m.nama, u.nama AS ukuran FROM menu m CROSS JOIN ukuran u ON u.id = m.id WHERE m.kategori = 'non-kopi'` | Ditolak: `syntax error at or near "ON"` |

- **Petunjuk:** (1) Menu dan ukuran tidak punya kunci yang menyambungkan. Semua pasangannya dibutuhkan. (2) Pakai CROSS JOIN ukuran u, tanpa ON.
- **Setelah benar:** Dua minuman dikali tiga ukuran, enam baris.

#### Soal 3. Dua buku jadi satu (Tulis sendiri)

Gabungkan semua pelanggan dan semua pesanan, yang cocok maupun tidak. Tampilkan nama dan total.

Jawaban:

```sql
SELECT p.nama, o.total
FROM pelanggan p
FULL JOIN pesanan o ON o.pelanggan_id = p.id
```

Hasil: 10 baris (nama, total): Ayu · 30.000; Ayu · 40.000; Bima · 35.000; Bima · 85.000; Citra · 45.000; Dimas · NULL; Eka · NULL; Fitri · 20.000; NULL · 15.000; NULL · 50.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Pesanan tanpa nama hilang: `SELECT p.nama, o.total FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id` | 8 baris (nama, total): Ayu · 30.000; Ayu · 40.000; Bima · 35.000; Bima · 85.000; Citra · 45.000; Dimas · NULL; Eka · NULL; Fitri · 20.000 |
| Pelanggan tanpa pesanan hilang: `SELECT p.nama, o.total FROM pesanan o LEFT JOIN pelanggan p ON p.id = o.pelanggan_id` | 8 baris (nama, total): Ayu · 30.000; Ayu · 40.000; Bima · 35.000; Bima · 85.000; Citra · 45.000; Fitri · 20.000; NULL · 15.000; NULL · 50.000 |

- **Petunjuk:** (1) LEFT JOIN hanya menjaga satu sisi. (2) Pakai FULL JOIN.
- **Setelah benar:** Sepuluh baris: enam pasang, dua nama tanpa pesanan, dan dua pesanan tanpa nama.

#### Soal 4. Daftar harga baru (Tulis sendiri)

Buat daftar harga kopi untuk tiap ukuran. Harganya harga menu ditambah kolom tambahan. Tampilkan nama, ukuran, dan harga.

Jawaban:

```sql
SELECT m.nama, u.nama AS ukuran, m.harga + u.tambahan AS harga
FROM menu m
CROSS JOIN ukuran u
WHERE m.kategori = 'kopi'
```

Hasil: 9 baris (nama, ukuran, harga): Americano · besar · 20.000; Americano · kecil · 15.000; Americano · sedang · 18.000; Kopi Susu · besar · 25.000; Kopi Susu · kecil · 20.000; Kopi Susu · sedang · 23.000; Kopi Susu Gula Aren · besar · 28.000; Kopi Susu Gula Aren · kecil · 23.000; Kopi Susu Gula Aren · sedang · 26.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Lupa tambahannya: `SELECT m.nama, u.nama AS ukuran, m.harga FROM menu m CROSS JOIN ukuran u WHERE m.kategori = 'kopi'` | 9 baris (nama, ukuran, harga): Americano · besar · 15.000; Americano · kecil · 15.000; Americano · sedang · 15.000; Kopi Susu · besar · 20.000; Kopi Susu · kecil · 20.000; Kopi Susu · sedang · 20.000; Kopi Susu Gula Aren · besar · 23.000; Kopi Susu Gula Aren · kecil · 23.000; Kopi Susu Gula Aren · sedang · 23.000 |
| Semua menu ikut: `SELECT m.nama, u.nama AS ukuran, m.harga + u.tambahan AS harga FROM menu m CROSS JOIN ukuran u` | 18 baris (nama, ukuran, harga): Americano · besar · 20.000; Americano · kecil · 15.000; Americano · sedang · 18.000; Croissant · besar · 30.000; Croissant · kecil · 25.000; Croissant · sedang · 28.000; dan 12 baris lagi |

- **Petunjuk:** (1) Tiap kopi muncul tiga kali, satu untuk tiap ukuran. (2) Harganya m.harga + u.tambahan AS harga.
- **Setelah benar:** Kalau ada ukuran baru, cukup tambah satu baris di tabel ukuran.

#### Soal 5. Yang datang sendiri (Perbaiki)

Ayu dan Eka datang sendiri, jadi tidak punya pengajak. Daftar ini harus tetap menampilkan mereka. Betulkan query-nya.

Isi awal editor:

```sql
SELECT teman.nama, pengajak.nama AS pengajak
FROM pelanggan teman
JOIN pelanggan pengajak ON pengajak.id = teman.diajak_oleh
```

Jawaban:

```sql
SELECT teman.nama, pengajak.nama AS pengajak
FROM pelanggan teman
LEFT JOIN pelanggan pengajak ON pengajak.id = teman.diajak_oleh
```

Hasil: 6 baris (nama, pengajak): Ayu · NULL; Bima · Ayu; Citra · Ayu; Dimas · Citra; Eka · NULL; Fitri · Bima.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Yang tanpa pengajak hilang: `SELECT teman.nama, pengajak.nama AS pengajak FROM pelanggan teman JOIN pelanggan pengajak ON pengajak.id = teman.diajak_oleh` | 4 baris (nama, pengajak): Bima · Ayu; Citra · Ayu; Dimas · Citra; Fitri · Bima |
| Sisi yang dijaga salah: `SELECT teman.nama, pengajak.nama AS pengajak FROM pelanggan teman RIGHT JOIN pelanggan pengajak ON pengajak.id = teman.diajak_oleh` | 7 baris (nama, pengajak): Bima · Ayu; Citra · Ayu; Dimas · Citra; Fitri · Bima; NULL · Dimas; NULL · Eka; NULL · Fitri |

- **Petunjuk:** (1) SELF JOIN juga bisa memakai LEFT. (2) Yang harus lengkap adalah teman, dan itu ada di FROM.
- **Setelah benar:** SELF JOIN mengikuti aturan yang sama dengan JOIN lain.

#### Soal 6. Pengajak teraktif (Tantangan)

Berapa teman yang diajak tiap pelanggan? Yang belum pernah mengajak tertulis 0. Tampilkan nama dan banyak_teman.

Jawaban:

```sql
SELECT pengajak.nama, COUNT(teman.id) AS banyak_teman
FROM pelanggan pengajak
LEFT JOIN pelanggan teman ON teman.diajak_oleh = pengajak.id
GROUP BY pengajak.nama
```

Hasil: 6 baris (nama, banyak_teman): Ayu · 2; Bima · 1; Citra · 1; Dimas · 0; Eka · 0; Fitri · 0.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Yang belum mengajak tertulis 1: `SELECT pengajak.nama, COUNT(*) AS banyak_teman FROM pelanggan pengajak LEFT JOIN pelanggan teman ON teman.diajak_oleh = pengajak.id GROUP BY pengajak.nama` | 6 baris (nama, banyak_teman): Ayu · 2; Bima · 1; Citra · 1; Dimas · 1; Eka · 1; Fitri · 1 |
| Yang dihitung pengajaknya: `SELECT teman.nama, COUNT(pengajak.id) AS banyak_teman FROM pelanggan teman LEFT JOIN pelanggan pengajak ON pengajak.id = teman.diajak_oleh GROUP BY teman.nama` | 6 baris (nama, banyak_teman): Ayu · 0; Bima · 1; Citra · 1; Dimas · 1; Eka · 0; Fitri · 1 |

- **Petunjuk:** (1) Sekarang yang harus lengkap adalah pengajaknya, jadi ia di FROM. (2) COUNT(teman.id) melewati NULL.
- **Setelah benar:** Ayu mengajak dua orang. Dimas, Eka, dan Fitri belum mengajak siapa pun.

**Layar selesai:** Kamu mengenal semua jenis JOIN dan tahu kapan memakainya.

## 6.6 Tantangan akhir

**Gagasan:** Memilih tabel dan jenis JOIN sendiri dari pertanyaan pemilik kedai. Tanpa Materi, hanya halaman pembuka dan catatan kata.

### Halaman pembuka

Hari ini pemilik kedai punya enam pertanyaan, dan datanya tersebar di beberapa tabel. Tidak ada yang menyebut nama perintahnya.

- Tentukan dulu kolom yang diminta ada di tabel mana saja. Tidak semuanya butuh JOIN.
- Telusuri kuncinya dari tabel ke tabel.
- Tanyakan: yang tidak punya pasangan harus ikut atau tidak?

**Catatan kata**, bisa dibuka lagi dari setiap soal.

| Kata di pertanyaan | Biasanya |
|---|---|
| “nama pelanggannya”, “nama menunya” | `JOIN` ke tabel yang punya nama itu |
| “yang pernah”, “yang punya” | `JOIN` |
| “semua ..., termasuk yang belum” | `LEFT JOIN` |
| “yang belum pernah” | `LEFT JOIN` dengan `IS NULL` |
| “yang belum tertulis 0” | `LEFT JOIN` dengan `COUNT(kolom)` |
| “yang cocok maupun tidak” | `FULL JOIN` |
| “semua kombinasi” | `CROSS JOIN` |
| “siapa mengajak siapa” | `SELF JOIN` |

### Soal

#### Soal 1. Nota pesanan 1 (Tulis sendiri)

Cetak isi pesanan nomor 1: nama menu, jumlah, dan subtotal (harga dikali jumlah).

Jawaban:

```sql
SELECT m.nama, i.jumlah, m.harga * i.jumlah AS subtotal
FROM item_pesanan i
JOIN menu m ON m.id = i.menu_id
WHERE i.pesanan_id = 1
```

Hasil: 2 baris (nama, jumlah, subtotal): Croissant · 1 · 25.000; Matcha · 2 · 60.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Yang disaring nomor itemnya: `SELECT m.nama, i.jumlah, m.harga * i.jumlah AS subtotal FROM item_pesanan i JOIN menu m ON m.id = i.menu_id WHERE i.id = 1` | 1 baris (nama, jumlah, subtotal): Matcha · 2 · 60.000 |
| Belum dikali jumlahnya: `SELECT m.nama, i.jumlah, m.harga AS subtotal FROM item_pesanan i JOIN menu m ON m.id = i.menu_id WHERE i.pesanan_id = 1` | 2 baris (nama, jumlah, subtotal): Croissant · 1 · 25.000; Matcha · 2 · 30.000 |

- **Petunjuk:** (1) Nomor pesanannya sudah ada di item_pesanan, jadi cukup dua tabel. (2) WHERE i.pesanan_id = 1, dan m.harga * i.jumlah AS subtotal.
- **Setelah benar:** 60.000 ditambah 25.000 sama dengan total pesanan 1, yaitu 85.000.

#### Soal 2. Pemesan Croissant (Tulis sendiri)

Siapa saja yang memesan Croissant, dan kapan? Pembeli tanpa nama juga harus muncul. Tampilkan tanggal dan nama.

Jawaban:

```sql
SELECT o.tanggal, p.nama
FROM pesanan o
JOIN item_pesanan i ON i.pesanan_id = o.id
JOIN menu m ON m.id = i.menu_id
LEFT JOIN pelanggan p ON p.id = o.pelanggan_id
WHERE m.nama = 'Croissant'
```

Hasil: 3 baris (tanggal, nama): 11 Jan · Bima; 12 Jan · Citra; 13 Jan · NULL.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Pembeli tanpa nama hilang: `SELECT o.tanggal, p.nama FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id JOIN pelanggan p ON p.id = o.pelanggan_id WHERE m.nama = 'Croissant'` | 2 baris (tanggal, nama): 11 Jan · Bima; 12 Jan · Citra |

- **Petunjuk:** (1) Jalurnya empat tabel. Yang mana yang boleh kosong? (2) Hanya pelanggan yang memakai LEFT JOIN.
- **Setelah benar:** Jenis JOIN boleh dicampur. Yang LEFT hanya untuk tabel yang barisnya mungkin tidak ada.

#### Soal 3. Kota yang sepi (Tulis sendiri)

Dari tiap kota, ada berapa pesanan? Kota yang belum menghasilkan pesanan tertulis 0. Pelanggan yang kotanya belum diisi jangan ikut. Tampilkan kota dan banyak_pesanan.

Jawaban:

```sql
SELECT p.kota, COUNT(o.id) AS banyak_pesanan
FROM pelanggan p
LEFT JOIN pesanan o ON o.pelanggan_id = p.id
WHERE p.kota IS NOT NULL
GROUP BY p.kota
```

Hasil: 3 baris (kota, banyak_pesanan): Bantul · 1; Sleman · 4; Yogyakarta · 0.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Yogyakarta tertulis 1: `SELECT p.kota, COUNT(*) AS banyak_pesanan FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id WHERE p.kota IS NOT NULL GROUP BY p.kota` | 3 baris (kota, banyak_pesanan): Bantul · 1; Sleman · 4; Yogyakarta · 1 |
| Yogyakarta hilang: `SELECT p.kota, COUNT(o.id) AS banyak_pesanan FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id WHERE p.kota IS NOT NULL GROUP BY p.kota` | 2 baris (kota, banyak_pesanan): Bantul · 1; Sleman · 4 |
| Kelompok NULL ikut: `SELECT p.kota, COUNT(o.id) AS banyak_pesanan FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id GROUP BY p.kota` | 4 baris (kota, banyak_pesanan): Bantul · 1; NULL · 1; Sleman · 4; Yogyakarta · 0 |

- **Petunjuk:** (1) Mulai dari pelanggan, karena kotanya harus lengkap. (2) Syarat kota boleh di WHERE, karena itu kolom tabel kiri.
- **Setelah benar:** Syarat untuk tabel kiri aman di WHERE. Yang berbahaya hanya syarat untuk tabel kanan.

#### Soal 4. Pembeli tanpa nama (Tulis sendiri)

Berapa pesanan yang pembelinya tidak meninggalkan nama, dan berapa uangnya? Tampilkan banyak_pesanan dan uang.

Jawaban:

```sql
SELECT COUNT(*) AS banyak_pesanan, SUM(total) AS uang
FROM pesanan
WHERE pelanggan_id IS NULL
```

Hasil: 1 baris (banyak_pesanan, uang): 2 · 65.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| JOIN membuang semuanya: `SELECT COUNT(*) AS banyak_pesanan, SUM(o.total) AS uang FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id WHERE o.pelanggan_id IS NULL` | 1 baris (banyak_pesanan, uang): 0 · NULL |
| Pelanggan tanpa pesanan ikut terhitung: `SELECT COUNT(*) AS banyak_pesanan, SUM(o.total) AS uang FROM pelanggan p FULL JOIN pesanan o ON o.pelanggan_id = p.id WHERE p.id IS NULL OR o.id IS NULL` | 1 baris (banyak_pesanan, uang): 4 · 65.000 |

- **Petunjuk:** (1) Kolom apa yang kosong kalau pembelinya tidak meninggalkan nama? (2) Semua yang dibutuhkan sudah ada di tabel pesanan.
- **Setelah benar:** Tidak semua pertanyaan butuh JOIN. LEFT JOIN dengan IS NULL juga benar, hanya lebih panjang.

#### Soal 5. Hadiah untuk pengajak (Tulis sendiri)

Pemilik kedai mau memberi hadiah ke pengajak. Untuk tiap pengajak, berapa total belanja teman yang diajaknya? Cukup yang temannya pernah memesan. Tampilkan pengajak dan belanja_teman.

Jawaban:

```sql
SELECT pengajak.nama AS pengajak, SUM(o.total) AS belanja_teman
FROM pelanggan pengajak
JOIN pelanggan teman ON teman.diajak_oleh = pengajak.id
JOIN pesanan o ON o.pelanggan_id = teman.id
GROUP BY pengajak.nama
```

Hasil: 2 baris (pengajak, belanja_teman): Ayu · 165.000; Bima · 20.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Yang dijumlahkan belanja pengajaknya: `SELECT pengajak.nama AS pengajak, SUM(o.total) AS belanja_teman FROM pelanggan pengajak JOIN pelanggan teman ON teman.diajak_oleh = pengajak.id JOIN pesanan o ON o.pelanggan_id = pengajak.id GROUP BY pengajak.nama` | 3 baris (pengajak, belanja_teman): Ayu · 140.000; Bima · 120.000; Citra · 45.000 |
| Yang tampil temannya: `SELECT teman.nama AS pengajak, SUM(o.total) AS belanja_teman FROM pelanggan pengajak JOIN pelanggan teman ON teman.diajak_oleh = pengajak.id JOIN pesanan o ON o.pelanggan_id = teman.id GROUP BY teman.nama` | 3 baris (pengajak, belanja_teman): Bima · 120.000; Citra · 45.000; Fitri · 20.000 |

- **Petunjuk:** (1) Tabel pelanggan dipakai dua kali, lalu disambungkan ke pesanan. (2) Pesanannya milik teman: o.pelanggan_id = teman.id.
- **Setelah benar:** Citra mengajak Dimas, tetapi Dimas belum memesan, jadi Citra belum muncul.

#### Soal 6. Laporan Sleman (Tulis sendiri)

Buat laporan akhir untuk pelanggan di Sleman: omzet tiap kategori menu, dari yang terbesar. Omzet adalah harga dikali jumlah. Tampilkan kategori dan omzet.

Jawaban:

```sql
SELECT m.kategori, SUM(m.harga * i.jumlah) AS omzet
FROM pelanggan p
JOIN pesanan o ON o.pelanggan_id = p.id
JOIN item_pesanan i ON i.pesanan_id = o.id
JOIN menu m ON m.id = i.menu_id
WHERE p.kota = 'Sleman'
GROUP BY m.kategori
ORDER BY omzet DESC
```

Hasil: 3 baris (kategori, omzet): non-kopi · 90.000; kopi · 75.000; makanan · 25.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Total pesanan dijumlahkan berulang: `SELECT m.kategori, SUM(o.total) AS omzet FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id WHERE p.kota = 'Sleman' GROUP BY m.kategori ORDER BY omzet DESC` | 3 baris (kategori, omzet): non-kopi · 115.000; kopi · 110.000; makanan · 85.000 |
| Semua kota ikut: `SELECT m.kategori, SUM(m.harga * i.jumlah) AS omzet FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id GROUP BY m.kategori ORDER BY omzet DESC` | 3 baris (kategori, omzet): kopi · 115.000; non-kopi · 90.000; makanan · 50.000 |

- **Petunjuk:** (1) Kota, jumlah, dan harga ada di tabel yang berbeda. Jalurnya empat tabel. (2) Hitung dari itemnya: SUM(m.harga * i.jumlah), bukan o.total.
- **Setelah benar:** Jumlahnya 190.000, sama dengan belanja pelanggan Sleman. Kalau memakai o.total hasilnya lebih besar, dan itu cerita bab berikutnya.

**Layar selesai:** Kamu bisa menjawab pertanyaan yang datanya tersebar di banyak tabel.

## Hasil uji

Diuji pada 1 Januari 2027 dengan mesin proyek ini. Ke-36 solusi dinilai benar, isi awal editor belum benar, dan
semua kesalahan yang dipancing ditolak. Ini baru diuji pada data yang terlihat. Data tersembunyi belum dibuat, dan
harus menolak jawaban yang cocok karena kebetulan.

Dari 36 solusi, 32 sudah bisa dipecah mesin langkah demi langkah. Empat yang belum: 6.3 Soal 5 (RIGHT JOIN),
serta 6.5 Soal 2, 3, dan 4 (FULL dan CROSS JOIN). Contoh Materi 6.5 juga belum.

## Yang harus dibuat di aplikasi

- **Mesin:** langkah RIGHT JOIN, FULL JOIN, CROSS JOIN, dan dua tabel yang dipisah koma.
- **Data awal** untuk bab ini dan data tersembunyinya.
- **Panggung dua tabel.** Panggung "Hasilmu" sekarang hanya mengenal satu tabel.
- **Lima "coba sendiri"** yang baru, satu untuk tiap pelajaran.
- **Penjelasan pesan error** dalam bahasa Indonesia: nama kolom yang ada di dua tabel, alias yang belum dibuat, dan
  nama asli yang dipakai setelah diberi alias.
- **Peta enam pulau**, dan label kartu beranda menjadi JOIN.
- **Nomor pengembang.** Di kode, "Kenapa totalnya dobel?" masih bernomor 6.5. Nomornya perlu diganti, karena 6.5
  sekarang milik pelajaran di bab ini.
- **Bab "Kenapa totalnya dobel?"** ditulis dengan data lama, dengan patokan Sleman 115.000. Di bab ini Sleman
  190.000. Pilih data yang dipakai saat bab itu dirancang.
