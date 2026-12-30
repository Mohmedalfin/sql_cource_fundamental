# Isi bab "Meringkas penjualan"

**Isinya disetujui pemilik proyek pada 30 Desember 2026.** Belum ada yang dibuat di aplikasi. Versi
pertama berisi delapan pelajaran. Atas permintaan pemilik proyek, semua fungsi ringkasan menjadi satu
pelajaran, dan GROUP BY satu kolom digabung dengan beberapa kolom.

Dua belas materi yang diminta menjadi enam pelajaran dan 36 soal. Pelajaran 5.1 sampai 5.5
punya Materi enam bagian dan enam soal, sama seperti bab "Menyaring baris". Pelajaran 5.6
hanya berisi soal, dengan satu halaman pembuka.

| Pelajaran | Pertanyaan yang dijawab | Materi yang diminta | Jebakan utamanya |
|---|---|---|---|
| 5.1 COUNT, SUM, AVG, MIN, dan MAX | Berapa semuanya? | 2, 3, 4, 5, 6, 7 | COUNT tertukar dengan SUM |
| 5.2 GROUP BY | Berapa di tiap kelompok? | 1, 8 | Kelompok terlalu kecil, NULL terhitung 0 |
| 5.3 WHERE sebelum GROUP BY | Baris mana yang ikut dihitung? | 9 | Baris NULL hilang sebelum dihitung |
| 5.4 HAVING, dan bedanya dengan WHERE | Kelompok mana yang ditampilkan? | 10, 11 | Syarat total ditulis di WHERE |
| 5.5 ORDER BY dan LIMIT | Mana yang di atas? | 12 | Lupa DESC |
| 5.6 Tantangan akhir | Semuanya, tanpa disebut perintahnya | semuanya | Memilih perintah sendiri |

## Urutan belajarnya

- **Satu pelajaran menambah satu bagian ke query yang sama.** Dimulai dari `SELECT SUM(total)`, lalu
  ditambah GROUP BY, WHERE, HAVING, dan ORDER BY. Di 5.5 Soal 6 semuanya dipakai sekaligus.
- **Fungsi dulu, baru kelompok.** User melihat semua baris menjadi satu angka, lalu GROUP BY memecahnya.
  GROUP BY tanpa hitungan belum terasa gunanya.
- **Kelima fungsi satu pelajaran**, karena cara menulisnya sama. AVG, MIN, dan MAX dilatih lagi di
  pelajaran berikutnya, jadi tidak hanya lewat sekali.
- **WHERE dan HAVING tetap dua pelajaran.** Dua-duanya menyaring, dan justru itu yang sering tertukar.
  Di 5.3 baris terbuang sebelum berkumpul, di 5.4 kelompok terbuang setelahnya.
- **AS masuk 5.1**, karena dasarnya sudah diajarkan di 3.1.
- **LIMIT ditambahkan di 5.5.** Pertanyaan "tiga menu terlaris" membutuhkannya. ORDER BY diajarkan dari
  awal di sini, karena belum ada di bab lain.
- **Tiap pelajaran makin mandiri:** dua soal melengkapi, dua menulis sendiri, satu memperbaiki, lalu
  satu tantangan yang memakai pelajaran sebelumnya.

`COUNT(DISTINCT ...)`, HAVING tanpa GROUP BY, dan mengelompokkan menurut bulan tidak dimasukkan.
Laporan yang butuh nama pelanggan atau nama menu menunggu bab "Menggabungkan tabel", jadi di
sini yang tampil `pelanggan_id` dan `menu_id`.

## Data yang dipakai

Tabel menu dan pelanggan sama dengan bab "Menyaring baris". Untuk pesanan, ceritanya membuka buku
baru di minggu pertama Januari, dengan kolom baru `bayar`. Nomornya melanjutkan pesanan 1 sampai 8.
Kolom ini hanya ada di data bab ini, jadi bab lain tidak berubah.

| id | pelanggan_id | tanggal | bayar | total | isinya |
|---|---|---|---|---|---|
| 9 | 1 | 2027-01-04 | tunai | 40.000 | 2 Kopi Susu |
| 10 | 2 | 2027-01-04 | qris | 75.000 | 2 Matcha, 1 Americano |
| 11 | 3 | 2027-01-04 | tunai | 25.000 | 1 Croissant |
| 12 | 5 | 2027-01-05 | qris | 60.000 | 2 Matcha |
| 13 | 1 | 2027-01-05 | qris | 40.000 | 2 Kopi Susu |
| 14 | 4 | 2027-01-06 | tunai | 15.000 | 1 Americano |
| 15 | 3 | 2027-01-06 | tunai | 20.000 | 1 Kopi Susu |
| 16 | 1 | 2027-01-06 | qris | 30.000 | 2 Americano |
| 17 | 8 | 2027-01-06 | NULL | 18.000 | 1 Roti Bakar, belum dibayar |
| 18 | 2 | 2027-01-07 | tunai | 90.000 | 3 Matcha |

Angkanya dipilih supaya kesalahan yang umum langsung kelihatan:

- Tanggal 6 paling ramai (4 pesanan), tetapi penjualannya paling kecil (83.000).
- Tunai lebih sering dipakai (5 kali), tetapi QRIS menghasilkan lebih banyak uang (205.000).
- Kopi Susu, Matcha, dan Americano sama-sama ada di tiga baris, tetapi porsinya 5, 7, dan 4.
- Beberapa nilai tepat di batas soalnya, untuk menguji bedanya `>` dan `>=`.

## Gambarnya

Satu kelompok digambar sebagai satu nampan kedai. Baris yang nilainya sama naik ke nampan yang
sama, lalu tiap nampan menjadi satu baris hasil.

| Perintah | Yang terlihat |
|---|---|
| COUNT, SUM tanpa GROUP BY | Semua baris naik ke satu nampan, angkanya naik satu per satu |
| GROUP BY | Tiap nilai punya nampan sendiri, dan NULL juga |
| GROUP BY dua kolom | Nampannya pecah menjadi lebih kecil |
| WHERE | Baris masuk kolam sebelum sempat naik nampan |
| HAVING | Satu nampan utuh, beserta barisnya, masuk kolam |
| ORDER BY, LIMIT | Nampan yang sudah menjadi baris bertukar tempat, sisanya dipotong |

Contohnya, siang dan malam, ada di halaman "Meringkas penjualan" pada
[kanvas desain](https://claude.ai/artifact/1HtrrFv9NE2SvsXxPBTPj6). Bentuknya disetujui, dengan nota
putih menggantikan layar hitam. Rencana pembuatannya di `bab-meringkas-penjualan.md`.

- Nampan kayu bertumpuk ke bawah, karena tiap nampan nanti menjadi satu baris hasil. Nilai kelompoknya
  di kiri, barisnya di tengah, dan hitungannya di nota kasir sebelah kanan.
- Baris yang nilainya sama berwarna sama sejak langkah FROM. Kalau kolomnya dua, warnanya ikut kolom pertama.
- Angka dihitung di langkah GROUP BY, setelah semua baris naik. Di SELECT, nampannya menjadi baris.
- Di HAVING, gerbang biru mengelilingi satu nampan. Yang tidak lolos mengecil dan masuk kolam bersama isinya.
- Query dengan empat langkah memakai tombol "Data kedai, Yang diminta, Hasilmu" yang lebih rapat, supaya
  barisan langkahnya tetap muat di sampingnya.
- Tujuh nampan tanpa kolam muat di laptop kecil. Yang lebih padat digulir, sama seperti baris sekarang.

Semua hasil di bawah keluar dari database, bukan ditulis dengan tangan. Kalau query-nya tidak memakai
ORDER BY, urutan baris di dokumen ini dirapikan supaya mudah dibaca. Hasil aslinya bisa berbeda urutan.

## 5.1 COUNT, SUM, AVG, MIN, dan MAX

**Gagasan:** Fungsi ringkasan mengubah banyak baris menjadi satu angka.

### Materi

**Permintaan.** Pemilik kedai menutup buku minggu pertama Januari. Ia mau tiga angka: ada berapa pesanan, berapa uangnya, dan berapa pesanan terbesarnya.

**Contoh yang bergerak.**

```sql
SELECT COUNT(*) AS banyak_pesanan, SUM(total) AS penjualan, MAX(total) AS terbesar
FROM pesanan
```

1. `FROM pesanan`: Sepuluh pesanan datang, satu baris satu pesanan.
2. `COUNT, SUM, MAX`: Semua baris naik ke satu nampan. Barisnya dihitung, totalnya dijumlahkan, dan yang terbesar dicari.
3. `SELECT`: Satu nampan menjadi satu baris, dengan judul dari AS.

Hasil: 1 baris (banyak_pesanan, penjualan, terbesar): 10 · 413.000 · 90.000.

**Aturan menulisnya.**

- **COUNT(*) dan COUNT(kolom).** `COUNT(*)` menghitung semua baris. `COUNT(kota)` hanya menghitung baris yang kotanya terisi.
  `SELECT COUNT(*) AS semua, COUNT(kota) AS kota_terisi FROM pelanggan`
  Hasil: 1 baris (semua, kota_terisi): 8 · 6.
- **SUM untuk kolom angka.** Semua angkanya dijumlahkan. NULL dilewati.
  `SELECT SUM(jumlah) AS porsi FROM item_pesanan`
  Hasil: 1 baris (porsi): 18.
- **AVG menghitung rata-rata.** Hasilnya sering punya banyak angka di belakang koma, jadi bulatkan dengan ROUND.
  `SELECT ROUND(AVG(harga)) AS rata_rata FROM menu`
  Hasil: 1 baris (rata_rata): 19.100.
- **MIN dan MAX mencari ujungnya.** Yang terkecil dan yang terbesar. Untuk tanggal, artinya yang pertama dan yang terakhir.
  `SELECT MIN(tanggal) AS pertama, MAX(tanggal) AS terakhir FROM pesanan`
  Hasil: 1 baris (pertama, terakhir): 4 Jan · 7 Jan.
- **AS memberi judul.** Tanpa AS, judul kolomnya hanya `count` atau `sum`.
  `SELECT COUNT(*) FROM menu`
  Hasil: 1 baris (count): 10.

**Coba sendiri.** Enam tombol: `COUNT(*)`, `COUNT(bayar)`, `SUM(total)`, `AVG(total)`, `MIN(total)`, `MAX(total)`. Baris yang dipakai menyala dan hasilnya berubah. Di MIN dan MAX hanya satu baris yang menyala, dan pesanan 17 padam di `COUNT(bayar)`.

**Kelihatannya benar.** Dapur mau tahu berapa porsi yang keluar.

```sql
SELECT COUNT(*) AS porsi
FROM item_pesanan
```

Hasil: 1 baris (porsi): 11. Satu baris bisa berisi dua atau tiga porsi. `COUNT(*)` menghitung barisnya, bukan porsinya.

Yang benar:

```sql
SELECT SUM(jumlah) AS porsi
FROM item_pesanan
```

Hasil: 1 baris (porsi): 18.

**Catatan ringkas.**

- COUNT menghitung baris, SUM menjumlahkan isinya. Keduanya sering tertukar.
- COUNT(kolom), SUM, AVG, MIN, dan MAX melewati NULL. Hanya COUNT(*) yang tidak.
- Beri judul dengan AS, dan bulatkan rata-rata dengan ROUND.

### Soal

#### Soal 1. Uang satu minggu (Lengkapi)

Berapa penjualan seluruhnya? Beri judul penjualan.

Isi awal editor:

```sql
SELECT COUNT(total) AS penjualan
FROM pesanan
```

Jawaban:

```sql
SELECT SUM(total) AS penjualan
FROM pesanan
```

Hasil: 1 baris (penjualan): 413.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| COUNT tertukar dengan SUM: `SELECT COUNT(total) AS penjualan FROM pesanan` | 1 baris (penjualan): 10 |

- **Petunjuk:** (1) COUNT menghitung barisnya. Yang diminta uangnya. (2) Ganti COUNT dengan SUM.
- **Setelah benar:** Uangnya 413.000 dari 10 pesanan. COUNT dan SUM menjawab pertanyaan yang berbeda.

#### Soal 2. Rata-rata belanja (Lengkapi)

Berapa rata-rata nilai satu pesanan? Bulatkan, dan beri judul rata_rata.

Isi awal editor:

```sql
SELECT SUM(total) AS rata_rata
FROM pesanan
```

Jawaban:

```sql
SELECT ROUND(AVG(total)) AS rata_rata
FROM pesanan
```

Hasil: 1 baris (rata_rata): 41.300.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Total, belum rata-rata: `SELECT SUM(total) AS rata_rata FROM pesanan` | 1 baris (rata_rata): 413.000 |

- **Petunjuk:** (1) Rata-rata punya fungsi sendiri, yaitu AVG. (2) Bungkus AVG(total) dengan ROUND.
- **Setelah benar:** Rata-rata satu pesanan 41.300. Hasilnya sama dengan 413.000 dibagi 10.

#### Soal 3. Ujung harga (Tulis sendiri)

Berapa harga menu termurah dan termahal? Judulnya termurah dan termahal.

Jawaban:

```sql
SELECT MIN(harga) AS termurah, MAX(harga) AS termahal
FROM menu
```

Hasil: 1 baris (termurah, termahal): 12.000 · 30.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Judul dan isinya tertukar: `SELECT MAX(harga) AS termurah, MIN(harga) AS termahal FROM menu` | 1 baris (termurah, termahal): 30.000 · 12.000 |

- **Petunjuk:** (1) Satu query boleh memakai dua fungsi, dipisah koma. (2) MIN untuk yang termurah, MAX untuk yang termahal.
- **Setelah benar:** MIN dan MAX memberi harganya, bukan nama menunya.

#### Soal 4. Sudah bayar berapa (Tulis sendiri)

Tampilkan banyaknya pesanan dan berapa yang sudah dibayar. Judulnya banyak_pesanan dan sudah_dibayar.

Jawaban:

```sql
SELECT COUNT(*) AS banyak_pesanan, COUNT(bayar) AS sudah_dibayar
FROM pesanan
```

Hasil: 1 baris (banyak_pesanan, sudah_dibayar): 10 · 9.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Yang NULL ikut dihitung: `SELECT COUNT(*) AS banyak_pesanan, COUNT(*) AS sudah_dibayar FROM pesanan` | 1 baris (banyak_pesanan, sudah_dibayar): 10 · 10 |

- **Petunjuk:** (1) Pesanan yang belum dibayar berisi NULL di kolom bayar. (2) COUNT(bayar) melewati NULL, COUNT(*) tidak.
- **Setelah benar:** Selisihnya satu: pesanan 17 belum dibayar.

#### Soal 5. Satu angka saja (Perbaiki)

Dapur mau satu angka: semua porsi yang terjual. Query ini ditolak database.

Isi awal editor:

```sql
SELECT menu_id, SUM(jumlah) AS porsi
FROM item_pesanan
```

Jawaban:

```sql
SELECT SUM(jumlah) AS porsi
FROM item_pesanan
```

Hasil: 1 baris (porsi): 18.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Satu angka tidak bisa bersebelahan dengan sebelas menu_id: `SELECT menu_id, SUM(jumlah) AS porsi FROM item_pesanan` | Ditolak: `column "item_pesanan.menu_id" must appear in the GROUP BY clause or be used in an aggregate function` |

- **Petunjuk:** (1) Yang diminta hanya satu angka, jadi satu kolom sudah cukup. (2) Hapus menu_id dari SELECT.
- **Setelah benar:** Satu angka untuk semua baris tidak bisa bersebelahan dengan menu_id yang isinya berbeda-beda.

#### Soal 6. Isi laci kasir (Tantangan)

Hitung isi laci: hanya pesanan tunai. Tampilkan banyak_pesanan, uang_tunai, dan rata_rata yang dibulatkan.

Jawaban:

```sql
SELECT COUNT(*) AS banyak_pesanan, SUM(total) AS uang_tunai, ROUND(AVG(total)) AS rata_rata
FROM pesanan
WHERE bayar = 'tunai'
```

Hasil: 1 baris (banyak_pesanan, uang_tunai, rata_rata): 5 · 190.000 · 38.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Lupa WHERE: `SELECT COUNT(*) AS banyak_pesanan, SUM(total) AS uang_tunai, ROUND(AVG(total)) AS rata_rata FROM pesanan` | 1 baris (banyak_pesanan, uang_tunai, rata_rata): 10 · 413.000 · 41.300 |
| Huruf besar: `SELECT COUNT(*) AS banyak_pesanan, SUM(total) AS uang_tunai, ROUND(AVG(total)) AS rata_rata FROM pesanan WHERE bayar = 'Tunai'` | 1 baris (banyak_pesanan, uang_tunai, rata_rata): 0 · NULL · NULL |

- **Petunjuk:** (1) Saring dulu pesanan tunainya dengan WHERE. (2) Teksnya 'tunai' dengan huruf kecil semua.
- **Setelah benar:** WHERE membuang barisnya dulu, jadi ketiga hitungan hanya memakai lima pesanan tunai.

**Layar selesai:** Kamu bisa meringkas satu tabel menjadi satu baris.

## 5.2 GROUP BY

**Gagasan:** Baris yang nilainya sama berkumpul, lalu tiap kelompok menjadi satu baris. Kelompoknya bisa dibuat dari satu kolom atau beberapa.

### Materi

**Permintaan.** Satu angka untuk seminggu terlalu kasar. Pemilik kedai mau tahu penjualan tiap hari.

**Contoh yang bergerak.**

```sql
SELECT tanggal, SUM(total) AS penjualan
FROM pesanan
GROUP BY tanggal
```

1. `FROM pesanan`: Sepuluh pesanan datang, satu baris satu pesanan.
2. `GROUP BY tanggal`: Sepuluh baris berkumpul di empat nampan, satu untuk tiap tanggal. Totalnya dihitung di tiap nampan.
3. `SELECT tanggal, SUM(total)`: Empat nampan menjadi empat baris.

Hasil: 4 baris (tanggal, penjualan): 4 Jan · 140.000; 5 Jan · 100.000; 6 Jan · 83.000; 7 Jan · 90.000.

**Aturan menulisnya.**

- **Satu kelompok, satu baris.** Setelah berkumpul, yang tersisa hanya nilai kelompoknya dan hasil hitungannya.
  `SELECT kategori, COUNT(*) AS banyak_menu FROM menu GROUP BY kategori`
  Hasil: 3 baris (kategori, banyak_menu): kopi · 4; makanan · 3; non-kopi · 3.
- **Kolom biasa harus disebut di GROUP BY.** Kolom lain harus ada di dalam fungsi seperti COUNT atau SUM. Kalau tidak, database menolak.
  `SELECT menu_id, SUM(jumlah) AS porsi FROM item_pesanan GROUP BY menu_id`
  Hasil: 5 baris (menu_id, porsi): 1 · 5; 2 · 7; 3 · 1; 4 · 4; 8 · 1.
- **NULL punya kelompok sendiri.** Baris yang belum diisi tidak hilang.
  `SELECT kota, COUNT(*) AS banyak_pelanggan FROM pelanggan GROUP BY kota`
  Hasil: 4 baris (kota, banyak_pelanggan): Bantul · 2; Sleman · 3; Yogyakarta · 1; NULL · 2.
- **Beberapa kolom, pisahkan dengan koma.** Satu kelompok untuk tiap pasangan nilai. Urutan kolomnya tidak mengubah kelompok.
  `SELECT tanggal, bayar, SUM(total) AS setoran FROM pesanan GROUP BY tanggal, bayar`
  Hasil: 7 baris (tanggal, bayar, setoran): 4 Jan · qris · 75.000; 4 Jan · tunai · 65.000; 5 Jan · qris · 100.000; 6 Jan · qris · 30.000; 6 Jan · tunai · 35.000; 6 Jan · NULL · 18.000; 7 Jan · tunai · 90.000.
- **Pasangan yang tidak ada tidak muncul.** Tanggal 5 tidak punya pembayaran tunai, jadi barisnya tidak ada. Hasilnya bukan 0.
  `SELECT bayar, COUNT(*) AS banyak_pesanan FROM pesanan WHERE tanggal = '2027-01-05' GROUP BY bayar`
  Hasil: 1 baris (bayar, banyak_pesanan): qris · 2.

**Coba sendiri.** Nyalakan kolom pengelompoknya: tanggal, bayar, atau keduanya. Sepuluh pesanan yang sama pindah nampan, dari 1 nampan, menjadi 4 atau 3, lalu 7.

**Kelihatannya benar.** Laporan hariannya jalan, tetapi tanggalnya muncul berulang.

```sql
SELECT tanggal, SUM(total) AS penjualan
FROM pesanan
GROUP BY tanggal, id
```

Hasil: 10 baris (tanggal, penjualan): 4 Jan · 25.000; 4 Jan · 40.000; 4 Jan · 75.000; 5 Jan · 40.000; 5 Jan · 60.000; 6 Jan · 15.000; 6 Jan · 18.000; 6 Jan · 20.000; 6 Jan · 30.000; 7 Jan · 90.000. `id` berbeda di setiap baris, jadi tiap pesanan menjadi kelompok sendiri. Tidak ada yang berkumpul.

Yang benar:

```sql
SELECT tanggal, SUM(total) AS penjualan
FROM pesanan
GROUP BY tanggal
```

Hasil: 4 baris (tanggal, penjualan): 4 Jan · 140.000; 5 Jan · 100.000; 6 Jan · 83.000; 7 Jan · 90.000.

**Catatan ringkas.**

- Satu kelompok menjadi satu baris hasil.
- Kolom di SELECT harus ada di GROUP BY, atau di dalam fungsi.
- Makin banyak kolom di GROUP BY, makin kecil kelompoknya.
- NULL punya kelompok sendiri.

### Soal

#### Soal 1. Menu tiap kategori (Lengkapi)

Ada berapa menu di tiap kategori? Judulnya banyak_menu.

Isi awal editor:

```sql
SELECT kategori, COUNT(*) AS banyak_menu
FROM menu
```

Jawaban:

```sql
SELECT kategori, COUNT(*) AS banyak_menu
FROM menu
GROUP BY kategori
```

Hasil: 3 baris (kategori, banyak_menu): kopi · 4; makanan · 3; non-kopi · 3.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Lupa GROUP BY: `SELECT kategori, COUNT(*) AS banyak_menu FROM menu` | Ditolak: `column "menu.kategori" must appear in the GROUP BY clause or be used in an aggregate function` |
| Kelompoknya terlalu kecil: `SELECT kategori, COUNT(*) AS banyak_menu FROM menu GROUP BY kategori, nama` | 10 baris (kategori, banyak_menu): kopi · 1; kopi · 1; kopi · 1; kopi · 1; makanan · 1; makanan · 1; makanan · 1; non-kopi · 1; non-kopi · 1; non-kopi · 1 |

- **Petunjuk:** (1) Baris yang kategorinya sama harus dikumpulkan dulu. (2) Tambahkan GROUP BY kategori di baris terakhir.
- **Setelah benar:** Sepuluh menu berkumpul menjadi tiga baris, satu untuk tiap kategori.

#### Soal 2. Antrean kasir (Lengkapi)

Tiap tanggal dan cara bayar, ada berapa pesanan? Judulnya banyak_pesanan.

Isi awal editor:

```sql
SELECT tanggal, bayar, COUNT(*) AS banyak_pesanan
FROM pesanan
GROUP BY tanggal
```

Jawaban:

```sql
SELECT tanggal, bayar, COUNT(*) AS banyak_pesanan
FROM pesanan
GROUP BY tanggal, bayar
```

Hasil: 7 baris (tanggal, bayar, banyak_pesanan): 4 Jan · qris · 1; 4 Jan · tunai · 2; 5 Jan · qris · 2; 6 Jan · qris · 1; 6 Jan · tunai · 2; 6 Jan · NULL · 1; 7 Jan · tunai · 1.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| bayar belum dikelompokkan: `SELECT tanggal, bayar, COUNT(*) AS banyak_pesanan FROM pesanan GROUP BY tanggal` | Ditolak: `column "pesanan.bayar" must appear in the GROUP BY clause or be used in an aggregate function` |
| Yang belum dibayar tertulis 0: `SELECT tanggal, bayar, COUNT(bayar) AS banyak_pesanan FROM pesanan GROUP BY tanggal, bayar` | 7 baris (tanggal, bayar, banyak_pesanan): 4 Jan · qris · 1; 4 Jan · tunai · 2; 5 Jan · qris · 2; 6 Jan · qris · 1; 6 Jan · tunai · 2; 6 Jan · NULL · 0; 7 Jan · tunai · 1 |

- **Petunjuk:** (1) Kolom bayar ada di SELECT, tetapi belum dikelompokkan. (2) Tulis kedua kolomnya di GROUP BY, dipisah koma.
- **Setelah benar:** Tujuh baris, satu untuk tiap pasangan tanggal dan cara bayar yang ada.

#### Soal 3. Harga tiap kategori (Tulis sendiri)

Tiap kategori, berapa harga termurah dan termahalnya? Judulnya termurah dan termahal.

Jawaban:

```sql
SELECT kategori, MIN(harga) AS termurah, MAX(harga) AS termahal
FROM menu
GROUP BY kategori
```

Hasil: 3 baris (kategori, termurah, termahal): kopi · 15.000 · 23.000; makanan · 14.000 · 25.000; non-kopi · 12.000 · 30.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Nama ikut ditulis, jadi tiap menu berdiri sendiri: `SELECT kategori, nama, MIN(harga) AS termurah, MAX(harga) AS termahal FROM menu GROUP BY kategori, nama` | 10 baris (kategori, nama, termurah, termahal): kopi · Americano · 15.000 · 15.000; kopi · Es Kopi Hitam · 18.000 · 18.000; kopi · Kopi Susu Gula Aren · 23.000 · 23.000; kopi · Kopi Susu · 20.000 · 20.000; makanan · Croissant · 25.000 · 25.000; makanan · Donat Kopi · 14.000 · 14.000; makanan · Roti Bakar · 18.000 · 18.000; non-kopi · Matcha · 30.000 · 30.000; non-kopi · Teh Melati · 12.000 · 12.000; non-kopi · Teh Susu · 16.000 · 16.000 |

- **Petunjuk:** (1) Kelompoknya cukup satu kolom, yaitu kategori. (2) Pakai MIN(harga) dan MAX(harga) di SELECT.
- **Setelah benar:** Satu kelompok bisa menjawab beberapa pertanyaan sekaligus.

#### Soal 4. Kebiasaan bayar (Tulis sendiri)

Tiap pelanggan belanja berapa dengan tiap cara bayar? Tampilkan pelanggan_id, bayar, dan belanja.

Jawaban:

```sql
SELECT pelanggan_id, bayar, SUM(total) AS belanja
FROM pesanan
GROUP BY pelanggan_id, bayar
```

Hasil: 8 baris (pelanggan_id, bayar, belanja): 1 · qris · 70.000; 1 · tunai · 40.000; 2 · qris · 75.000; 2 · tunai · 90.000; 3 · tunai · 45.000; 4 · tunai · 15.000; 5 · qris · 60.000; 8 · NULL · 18.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Kolom bayar tidak ditampilkan: `SELECT pelanggan_id, SUM(total) AS belanja FROM pesanan GROUP BY pelanggan_id, bayar` | 8 baris (pelanggan_id, belanja): 1 · 40.000; 1 · 70.000; 2 · 75.000; 2 · 90.000; 3 · 45.000; 4 · 15.000; 5 · 60.000; 8 · 18.000 |

- **Petunjuk:** (1) Satu baris hasil adalah satu pelanggan dengan satu cara bayar. (2) Tampilkan bayar juga, supaya barisnya bisa dibedakan.
- **Setelah benar:** Pelanggan 1 dan 2 muncul dua kali, karena keduanya memakai tunai dan QRIS.

#### Soal 5. Kota yang kosong (Perbaiki)

Pemilik kedai mau jumlah pelanggan tiap kota, termasuk yang kotanya belum diisi. Yang belum diisi malah tertulis 0.

Isi awal editor:

```sql
SELECT kota, COUNT(kota) AS banyak_pelanggan
FROM pelanggan
GROUP BY kota
```

Jawaban:

```sql
SELECT kota, COUNT(*) AS banyak_pelanggan
FROM pelanggan
GROUP BY kota
```

Hasil: 4 baris (kota, banyak_pelanggan): Bantul · 2; Sleman · 3; Yogyakarta · 1; NULL · 2.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| COUNT(kota) melewati NULL: `SELECT kota, COUNT(kota) AS banyak_pelanggan FROM pelanggan GROUP BY kota` | 4 baris (kota, banyak_pelanggan): Bantul · 2; Sleman · 3; Yogyakarta · 1; NULL · 0 |

- **Petunjuk:** (1) Kelompok NULL-nya ada, tetapi hitungannya 0. Apa yang dihitung? (2) COUNT(kota) melewati NULL. Pakai yang menghitung baris.
- **Setelah benar:** COUNT(*) menghitung barisnya, jadi dua pelanggan tanpa kota ikut terhitung.

#### Soal 6. Lembar setoran (Tantangan)

Buat lembar setoran: tiap tanggal dan cara bayar, tampilkan banyak_pesanan, setoran, dan rata_rata yang dibulatkan.

Jawaban:

```sql
SELECT tanggal, bayar, COUNT(*) AS banyak_pesanan, SUM(total) AS setoran, ROUND(AVG(total)) AS rata_rata
FROM pesanan
GROUP BY tanggal, bayar
```

Hasil: 7 baris (tanggal, bayar, banyak_pesanan, setoran, rata_rata): 4 Jan · qris · 1 · 75.000 · 75.000; 4 Jan · tunai · 2 · 65.000 · 32.500; 5 Jan · qris · 2 · 100.000 · 50.000; 6 Jan · qris · 1 · 30.000 · 30.000; 6 Jan · tunai · 2 · 35.000 · 17.500; 6 Jan · NULL · 1 · 18.000 · 18.000; 7 Jan · tunai · 1 · 90.000 · 90.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Pesanan dengan nilai berbeda jadi terpisah: `SELECT tanggal, bayar, COUNT(*) AS banyak_pesanan, SUM(total) AS setoran, ROUND(AVG(total)) AS rata_rata FROM pesanan GROUP BY tanggal, bayar, total` | 10 baris (tanggal, bayar, banyak_pesanan, setoran, rata_rata): 4 Jan · qris · 1 · 75.000 · 75.000; 4 Jan · tunai · 1 · 25.000 · 25.000; 4 Jan · tunai · 1 · 40.000 · 40.000; 5 Jan · qris · 1 · 40.000 · 40.000; 5 Jan · qris · 1 · 60.000 · 60.000; 6 Jan · qris · 1 · 30.000 · 30.000; 6 Jan · tunai · 1 · 15.000 · 15.000; 6 Jan · tunai · 1 · 20.000 · 20.000; 6 Jan · NULL · 1 · 18.000 · 18.000; 7 Jan · tunai · 1 · 90.000 · 90.000 |

- **Petunjuk:** (1) Kelompokkan dengan dua kolom dulu, lalu tambahkan hitungannya satu per satu. (2) Hitungannya COUNT(*), SUM(total), dan ROUND(AVG(total)).
- **Setelah benar:** Kamu membuat laporan lengkap dari satu tabel.

**Layar selesai:** Kamu bisa membuat laporan per hari, per kategori, dan per pasangan kolom.

## 5.3 WHERE sebelum GROUP BY

**Gagasan:** `WHERE` bekerja sebelum kelompoknya dibuat. Baris yang terbuang tidak ikut dihitung.

### Materi

**Permintaan.** Pemilik kedai mau tahu hari apa pesanan besar datang. Yang dihitung hanya pesanan 30.000 ke atas.

**Contoh yang bergerak.**

```sql
SELECT tanggal, COUNT(*) AS pesanan_besar
FROM pesanan
WHERE total >= 30000
GROUP BY tanggal
```

1. `FROM pesanan`: Sepuluh pesanan datang.
2. `WHERE total >= 30000`: Empat pesanan kecil terbuang ke kolam. Mereka tidak sempat naik nampan.
3. `GROUP BY tanggal`: Enam yang tersisa berkumpul menurut tanggalnya, lalu dihitung.
4. `SELECT tanggal, COUNT(*)`: Empat nampan menjadi empat baris.

Hasil: 4 baris (tanggal, pesanan_besar): 4 Jan · 2; 5 Jan · 2; 6 Jan · 1; 7 Jan · 1.

**Aturan menulisnya.**

- **WHERE ditulis sebelum GROUP BY.** Urutannya FROM, WHERE, GROUP BY. Kalau terbalik, database menolak.
  `SELECT kategori, COUNT(*) AS banyak_menu FROM menu WHERE harga < 20000 GROUP BY kategori`
  Hasil: 3 baris (kategori, banyak_menu): kopi · 2; makanan · 2; non-kopi · 2.
- **Kelompok yang kosong hilang.** Kalau semua barisnya terbuang, kelompoknya tidak muncul. Bukan 0.
  `SELECT tanggal, COUNT(*) AS banyak_pesanan FROM pesanan WHERE total >= 50000 GROUP BY tanggal`
  Hasil: 3 baris (tanggal, banyak_pesanan): 4 Jan · 1; 5 Jan · 1; 7 Jan · 1.
- **Semua syarat lama berlaku.** AND, IN, BETWEEN, LIKE, dan IS NULL tetap bisa dipakai.
  `SELECT bayar, SUM(total) AS penjualan FROM pesanan WHERE bayar IS NOT NULL GROUP BY bayar`
  Hasil: 2 baris (bayar, penjualan): qris · 205.000; tunai · 190.000.

**Coba sendiri.** Geser batas total. Baris yang tidak lolos masuk kolam lebih dulu, lalu sisanya berkumpul. Kelompok yang habis ikut hilang.

**Kelihatannya benar.** Penjualan selain tunai tanggal 6 seharusnya 48.000, tetapi yang keluar 30.000.

```sql
SELECT tanggal, SUM(total) AS penjualan
FROM pesanan
WHERE bayar != 'tunai'
GROUP BY tanggal
```

Hasil: 3 baris (tanggal, penjualan): 4 Jan · 75.000; 5 Jan · 100.000; 6 Jan · 30.000. Pesanan 17 belum dibayar, jadi `bayar` berisi NULL. Jawaban NULL untuk `!=` adalah tidak diketahui, dan barisnya terbuang sebelum dihitung.

Yang benar:

```sql
SELECT tanggal, SUM(total) AS penjualan
FROM pesanan
WHERE bayar != 'tunai' OR bayar IS NULL
GROUP BY tanggal
```

Hasil: 3 baris (tanggal, penjualan): 4 Jan · 75.000; 5 Jan · 100.000; 6 Jan · 48.000.

**Catatan ringkas.**

- WHERE ditulis dan dikerjakan sebelum GROUP BY.
- Baris yang terbuang tidak ikut dihitung.
- Kelompok yang semua barisnya terbuang hilang dari hasil, bukan menjadi 0.

### Soal

#### Soal 1. Laci tiap hari (Lengkapi)

Berapa uang tunai yang masuk tiap tanggal? Judulnya uang_tunai.

Isi awal editor:

```sql
SELECT tanggal, SUM(total) AS uang_tunai
FROM pesanan
GROUP BY tanggal
```

Jawaban:

```sql
SELECT tanggal, SUM(total) AS uang_tunai
FROM pesanan
WHERE bayar = 'tunai'
GROUP BY tanggal
```

Hasil: 3 baris (tanggal, uang_tunai): 4 Jan · 65.000; 6 Jan · 35.000; 7 Jan · 90.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| QRIS ikut terjumlah: `SELECT tanggal, SUM(total) AS uang_tunai FROM pesanan GROUP BY tanggal` | 4 baris (tanggal, uang_tunai): 4 Jan · 140.000; 5 Jan · 100.000; 6 Jan · 83.000; 7 Jan · 90.000 |

- **Petunjuk:** (1) Buang dulu pesanan yang bukan tunai. (2) Tulis WHERE di antara FROM dan GROUP BY.
- **Setelah benar:** Tanggal 5 hilang, karena hari itu tidak ada yang membayar tunai.

#### Soal 2. Menu untuk promo (Lengkapi)

Tiap kategori punya berapa menu yang harganya 16.000 ke atas? Judulnya banyak_menu.

Isi awal editor:

```sql
SELECT kategori, COUNT(*) AS banyak_menu
FROM menu
GROUP BY kategori
```

Jawaban:

```sql
SELECT kategori, COUNT(*) AS banyak_menu
FROM menu
WHERE harga >= 16000
GROUP BY kategori
```

Hasil: 3 baris (kategori, banyak_menu): kopi · 3; makanan · 2; non-kopi · 2.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Teh Susu tidak ikut: `SELECT kategori, COUNT(*) AS banyak_menu FROM menu WHERE harga > 16000 GROUP BY kategori` | 3 baris (kategori, banyak_menu): kopi · 3; makanan · 2; non-kopi · 1 |

- **Petunjuk:** (1) Syaratnya tentang harga tiap menu, jadi pakai WHERE. (2) “16.000 ke atas” mengikutkan 16.000.
- **Setelah benar:** Teh Susu tepat 16.000, dan ia ikut dihitung.

#### Soal 3. Kota yang jelas (Tulis sendiri)

Ada berapa pelanggan di tiap kota? Yang kotanya belum diisi jangan ditampilkan. Judulnya banyak_pelanggan.

Jawaban:

```sql
SELECT kota, COUNT(*) AS banyak_pelanggan
FROM pelanggan
WHERE kota IS NOT NULL
GROUP BY kota
```

Hasil: 3 baris (kota, banyak_pelanggan): Bantul · 2; Sleman · 3; Yogyakarta · 1.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Kelompok NULL masih ada: `SELECT kota, COUNT(*) AS banyak_pelanggan FROM pelanggan GROUP BY kota` | 4 baris (kota, banyak_pelanggan): Bantul · 2; Sleman · 3; Yogyakarta · 1; NULL · 2 |
| != NULL tidak pernah cocok: `SELECT kota, COUNT(*) AS banyak_pelanggan FROM pelanggan WHERE kota != NULL GROUP BY kota` | 0 baris |

- **Petunjuk:** (1) Kota yang belum diisi berisi NULL. (2) NULL diuji dengan IS NOT NULL.
- **Setelah benar:** Kelompok NULL hilang, karena barisnya terbuang sebelum berkumpul.

#### Soal 4. Dua hari pertama (Tulis sendiri)

Untuk 4 sampai 5 Januari 2027, berapa nilai pesanan terbesar di tiap cara bayar? Judulnya terbesar.

Jawaban:

```sql
SELECT bayar, MAX(total) AS terbesar
FROM pesanan
WHERE tanggal BETWEEN '2027-01-04' AND '2027-01-05'
GROUP BY bayar
```

Hasil: 2 baris (bayar, terbesar): qris · 75.000; tunai · 40.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Tanggal 4 tidak ikut: `SELECT bayar, MAX(total) AS terbesar FROM pesanan WHERE tanggal > '2027-01-04' AND tanggal <= '2027-01-05' GROUP BY bayar` | 1 baris (bayar, terbesar): qris · 60.000 |
| Lupa WHERE: `SELECT bayar, MAX(total) AS terbesar FROM pesanan GROUP BY bayar` | 3 baris (bayar, terbesar): qris · 75.000; tunai · 90.000; NULL · 18.000 |

- **Petunjuk:** (1) BETWEEN mengikutkan kedua tanggal batasnya. (2) Nilai terbesar di tiap kelompok dicari dengan MAX.
- **Setelah benar:** MAX hanya melihat baris yang lolos WHERE.

#### Soal 5. Urutan yang salah (Perbaiki)

Barista mau tahu banyaknya menu di tiap kategori minuman. Query ini ditolak.

Isi awal editor:

```sql
SELECT kategori, COUNT(*) AS banyak_menu
FROM menu
GROUP BY kategori
WHERE kategori != 'makanan'
```

Jawaban:

```sql
SELECT kategori, COUNT(*) AS banyak_menu
FROM menu
WHERE kategori != 'makanan'
GROUP BY kategori
```

Hasil: 2 baris (kategori, banyak_menu): kopi · 4; non-kopi · 3.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| WHERE ditulis setelah GROUP BY: `SELECT kategori, COUNT(*) AS banyak_menu FROM menu GROUP BY kategori WHERE kategori != 'makanan'` | Ditolak: `syntax error at or near "WHERE"` |

- **Petunjuk:** (1) Perintahnya benar semua, hanya letaknya yang salah. (2) WHERE selalu sebelum GROUP BY.
- **Setelah benar:** Urutan menulisnya sama dengan urutan kerjanya: saring dulu, baru kumpulkan.

#### Soal 6. Tiga pelanggan lama (Tantangan)

Untuk pelanggan 1, 2, dan 3, hitung pesanan yang nilainya 30.000 ke atas. Tampilkan pelanggan_id, banyak_pesanan, dan belanja.

Jawaban:

```sql
SELECT pelanggan_id, COUNT(*) AS banyak_pesanan, SUM(total) AS belanja
FROM pesanan
WHERE pelanggan_id IN (1, 2, 3) AND total >= 30000
GROUP BY pelanggan_id
```

Hasil: 2 baris (pelanggan_id, banyak_pesanan, belanja): 1 · 3 · 110.000; 2 · 2 · 165.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Pesanan tepat 30.000 tidak ikut: `SELECT pelanggan_id, COUNT(*) AS banyak_pesanan, SUM(total) AS belanja FROM pesanan WHERE pelanggan_id IN (1, 2, 3) AND total > 30000 GROUP BY pelanggan_id` | 2 baris (pelanggan_id, banyak_pesanan, belanja): 1 · 2 · 80.000; 2 · 2 · 165.000 |
| Pelanggan 5 ikut: `SELECT pelanggan_id, COUNT(*) AS banyak_pesanan, SUM(total) AS belanja FROM pesanan WHERE total >= 30000 GROUP BY pelanggan_id` | 3 baris (pelanggan_id, banyak_pesanan, belanja): 1 · 3 · 110.000; 2 · 2 · 165.000; 5 · 1 · 60.000 |

- **Petunjuk:** (1) Ada dua syarat untuk tiap baris: pelanggannya dan nilainya. (2) Pakai IN (1, 2, 3), lalu sambung dengan AND.
- **Setelah benar:** Pelanggan 3 hilang, bukan menjadi 0. Semua pesanannya di bawah 30.000.

**Layar selesai:** Kamu bisa memilih baris mana yang ikut dihitung.

## 5.4 HAVING, dan bedanya dengan WHERE

**Gagasan:** `WHERE` menguji baris sebelum berkumpul. `HAVING` menguji kelompok setelah dihitung.

### Materi

**Permintaan.** Pemilik kedai mau memberi bonus untuk hari yang penjualannya paling sedikit 100.000.

**Contoh yang bergerak.**

```sql
SELECT tanggal, SUM(total) AS penjualan
FROM pesanan
GROUP BY tanggal
HAVING SUM(total) >= 100000
```

1. `FROM pesanan`: Sepuluh pesanan datang.
2. `GROUP BY tanggal`: Semuanya berkumpul di empat nampan.
3. `HAVING SUM(total) >= 100000`: Tiap nampan diuji dengan totalnya. Tanggal 6 dan 7 terbuang bersama barisnya.
4. `SELECT tanggal, SUM(total)`: Dua nampan yang lolos menjadi dua baris.

Hasil: 2 baris (tanggal, penjualan): 4 Jan · 140.000; 5 Jan · 100.000.

**Aturan menulisnya.**

- **HAVING ditulis setelah GROUP BY.** Yang diuji hasil hitungan tiap kelompok.
  `SELECT kategori, COUNT(*) AS banyak_menu FROM menu GROUP BY kategori HAVING COUNT(*) > 3`
  Hasil: 1 baris (kategori, banyak_menu): kopi · 4.
- **Tulis lagi fungsinya.** Judul dari AS belum dikenal di HAVING. `HAVING penjualan < 100000` ditolak.
  `SELECT tanggal, SUM(total) AS penjualan FROM pesanan GROUP BY tanggal HAVING SUM(total) < 100000`
  Hasil: 2 baris (tanggal, penjualan): 6 Jan · 83.000; 7 Jan · 90.000.
- **Hitungannya tidak harus ditampilkan.** Boleh menguji COUNT sambil menampilkan SUM.
  `SELECT pelanggan_id, SUM(total) AS belanja FROM pesanan GROUP BY pelanggan_id HAVING COUNT(*) >= 2`
  Hasil: 3 baris (pelanggan_id, belanja): 1 · 110.000; 2 · 165.000; 3 · 45.000.
- **WHERE dan HAVING boleh bersama.** WHERE membuang barisnya dulu, HAVING membuang kelompoknya.
  `SELECT tanggal, SUM(total) AS uang_tunai FROM pesanan WHERE bayar = 'tunai' GROUP BY tanggal HAVING SUM(total) >= 50000`
  Hasil: 2 baris (tanggal, uang_tunai): 4 Jan · 65.000; 7 Jan · 90.000.

**Coba sendiri.** Satu syarat, dua tempat. Pilih batasnya, lalu pindahkan antara `WHERE total >=` dan `HAVING SUM(total) >=`. Hasilnya berdampingan: dengan batas 90.000, WHERE menyisakan 1 hari dan HAVING 3 hari.

**Kelihatannya benar.** Yang diminta hari dengan penjualan 90.000 ke atas. Hanya tanggal 7 yang keluar.

```sql
SELECT tanggal, SUM(total) AS penjualan
FROM pesanan
WHERE total >= 90000
GROUP BY tanggal
```

Hasil: 1 baris (tanggal, penjualan): 7 Jan · 90.000. WHERE menguji pesanan satu per satu. Tanggal 4 dan 5 terbuang, karena tidak ada satu pesanan pun yang nilainya 90.000. Totalnya belum sempat dihitung.

Yang benar:

```sql
SELECT tanggal, SUM(total) AS penjualan
FROM pesanan
GROUP BY tanggal
HAVING SUM(total) >= 90000
```

Hasil: 3 baris (tanggal, penjualan): 4 Jan · 140.000; 5 Jan · 100.000; 7 Jan · 90.000.

**Catatan ringkas.**

- WHERE menguji baris, HAVING menguji kelompok.
- Syarat yang memakai COUNT, SUM, AVG, MIN, atau MAX ditulis di HAVING.
- Di HAVING, tulis fungsinya lagi. Judul dari AS belum dikenal.

### Soal

#### Soal 1. Pelanggan setia (Lengkapi)

Pelanggan mana yang memesan lebih dari sekali? Tampilkan pelanggan_id dan banyak_pesanan.

Isi awal editor:

```sql
SELECT pelanggan_id, COUNT(*) AS banyak_pesanan
FROM pesanan
GROUP BY pelanggan_id
```

Jawaban:

```sql
SELECT pelanggan_id, COUNT(*) AS banyak_pesanan
FROM pesanan
GROUP BY pelanggan_id
HAVING COUNT(*) > 1
```

Hasil: 3 baris (pelanggan_id, banyak_pesanan): 1 · 3; 2 · 2; 3 · 2.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Yang sekali ikut lolos: `SELECT pelanggan_id, COUNT(*) AS banyak_pesanan FROM pesanan GROUP BY pelanggan_id HAVING COUNT(*) >= 1` | 6 baris (pelanggan_id, banyak_pesanan): 1 · 3; 2 · 2; 3 · 2; 4 · 1; 5 · 1; 8 · 1 |
| Memakai judul AS: `SELECT pelanggan_id, COUNT(*) AS banyak_pesanan FROM pesanan GROUP BY pelanggan_id HAVING banyak_pesanan > 1` | Ditolak: `column "banyak_pesanan" does not exist` |

- **Petunjuk:** (1) Yang diuji banyaknya pesanan di tiap kelompok. (2) Tambahkan HAVING COUNT(*) > 1 setelah GROUP BY.
- **Setelah benar:** Tiga pelanggan memesan lebih dari sekali.

#### Soal 2. Menu laris (Lengkapi)

Menu mana yang terjual 5 porsi ke atas? Tampilkan menu_id dan porsi.

Isi awal editor:

```sql
SELECT menu_id, SUM(jumlah) AS porsi
FROM item_pesanan
GROUP BY menu_id
HAVING COUNT(*) >= 5
```

Jawaban:

```sql
SELECT menu_id, SUM(jumlah) AS porsi
FROM item_pesanan
GROUP BY menu_id
HAVING SUM(jumlah) >= 5
```

Hasil: 2 baris (menu_id, porsi): 1 · 5; 2 · 7.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Yang diuji banyaknya baris: `SELECT menu_id, SUM(jumlah) AS porsi FROM item_pesanan GROUP BY menu_id HAVING COUNT(*) >= 5` | 0 baris |
| Tepat 5 porsi tidak ikut: `SELECT menu_id, SUM(jumlah) AS porsi FROM item_pesanan GROUP BY menu_id HAVING SUM(jumlah) > 5` | 1 baris (menu_id, porsi): 2 · 7 |

- **Petunjuk:** (1) COUNT(*) menghitung baris, padahal yang ditanya porsinya. (2) Uji SUM(jumlah), dan 5 porsi ikut lolos.
- **Setelah benar:** Kopi Susu tepat 5 porsi, dan ia ikut.

#### Soal 3. Hari dengan pesanan kecil (Tulis sendiri)

Tanggal berapa yang rata-rata pesanannya di bawah 50.000? Tampilkan tanggal dan rata_rata yang dibulatkan.

Jawaban:

```sql
SELECT tanggal, ROUND(AVG(total)) AS rata_rata
FROM pesanan
GROUP BY tanggal
HAVING AVG(total) < 50000
```

Hasil: 2 baris (tanggal, rata_rata): 4 Jan · 46.667; 6 Jan · 20.750.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Tanggal 5 tepat 50.000: `SELECT tanggal, ROUND(AVG(total)) AS rata_rata FROM pesanan GROUP BY tanggal HAVING AVG(total) <= 50000` | 3 baris (tanggal, rata_rata): 4 Jan · 46.667; 5 Jan · 50.000; 6 Jan · 20.750 |
| Barisnya yang disaring, bukan rata-ratanya: `SELECT tanggal, ROUND(AVG(total)) AS rata_rata FROM pesanan WHERE total < 50000 GROUP BY tanggal` | 3 baris (tanggal, rata_rata): 4 Jan · 32.500; 5 Jan · 40.000; 6 Jan · 20.750 |

- **Petunjuk:** (1) Yang diuji rata-rata satu hari, bukan satu pesanan. (2) Tulis HAVING AVG(total) < 50000.
- **Setelah benar:** Tanggal 5 rata-ratanya tepat 50.000, jadi tidak ikut.

#### Soal 4. Belanja 100 ribu (Tulis sendiri)

Pelanggan mana yang total belanjanya paling sedikit 100.000? Tampilkan pelanggan_id dan belanja.

Jawaban:

```sql
SELECT pelanggan_id, SUM(total) AS belanja
FROM pesanan
GROUP BY pelanggan_id
HAVING SUM(total) >= 100000
```

Hasil: 2 baris (pelanggan_id, belanja): 1 · 110.000; 2 · 165.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Tidak ada satu pesanan yang sebesar itu: `SELECT pelanggan_id, SUM(total) AS belanja FROM pesanan WHERE total >= 100000 GROUP BY pelanggan_id` | 0 baris |

- **Petunjuk:** (1) Tidak ada satu pesanan pun yang sampai 100.000. Jumlahkan dulu. (2) Syaratnya ditulis di HAVING dengan SUM(total).
- **Setelah benar:** Totalnya baru ada setelah barisnya berkumpul, jadi hanya HAVING yang bisa mengujinya.

#### Soal 5. Salah tempat (Perbaiki)

Barista mau tahu tanggal dengan 3 pesanan atau lebih. Query ini ditolak.

Isi awal editor:

```sql
SELECT tanggal, COUNT(*) AS banyak_pesanan
FROM pesanan
WHERE COUNT(*) >= 3
GROUP BY tanggal
```

Jawaban:

```sql
SELECT tanggal, COUNT(*) AS banyak_pesanan
FROM pesanan
GROUP BY tanggal
HAVING COUNT(*) >= 3
```

Hasil: 2 baris (tanggal, banyak_pesanan): 4 Jan · 3; 6 Jan · 4.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Hitungan di WHERE: `SELECT tanggal, COUNT(*) AS banyak_pesanan FROM pesanan WHERE COUNT(*) >= 3 GROUP BY tanggal` | Ditolak: `aggregate functions are not allowed in WHERE` |

- **Petunjuk:** (1) Saat WHERE bekerja, kelompoknya belum ada. (2) Pindahkan syaratnya ke HAVING, setelah GROUP BY.
- **Setelah benar:** Hitungan selalu diuji di HAVING.

#### Soal 6. Hadiah tunai (Tantangan)

Hanya hitung pesanan tunai. Pelanggan mana yang belanja tunainya 40.000 ke atas? Tampilkan pelanggan_id dan belanja.

Jawaban:

```sql
SELECT pelanggan_id, SUM(total) AS belanja
FROM pesanan
WHERE bayar = 'tunai'
GROUP BY pelanggan_id
HAVING SUM(total) >= 40000
```

Hasil: 3 baris (pelanggan_id, belanja): 1 · 40.000; 2 · 90.000; 3 · 45.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| QRIS ikut terjumlah: `SELECT pelanggan_id, SUM(total) AS belanja FROM pesanan GROUP BY pelanggan_id HAVING SUM(total) >= 40000` | 4 baris (pelanggan_id, belanja): 1 · 110.000; 2 · 165.000; 3 · 45.000; 5 · 60.000 |
| Pelanggan 3 hilang, padahal totalnya 45.000: `SELECT pelanggan_id, SUM(total) AS belanja FROM pesanan WHERE bayar = 'tunai' AND total >= 40000 GROUP BY pelanggan_id` | 2 baris (pelanggan_id, belanja): 1 · 40.000; 2 · 90.000 |

- **Petunjuk:** (1) Ada dua syarat: satu tentang baris, satu tentang total. (2) Tunai diuji di WHERE, 40.000 diuji di HAVING.
- **Setelah benar:** Pelanggan 3 lolos dari dua pesanan kecil yang dijumlahkan.

**Layar selesai:** Kamu bisa memilih kelompok, dan tahu kapan memakai WHERE atau HAVING.

## 5.5 ORDER BY dan LIMIT

**Gagasan:** Pengurutan dikerjakan setelah semua hitungan selesai, jadi hasil hitungannya bisa dipakai mengurutkan.

### Materi

**Permintaan.** Laporannya sudah benar, tetapi pemilik kedai mau hari terbaik ada di paling atas.

**Contoh yang bergerak.**

```sql
SELECT tanggal, SUM(total) AS penjualan
FROM pesanan
GROUP BY tanggal
ORDER BY penjualan DESC
```

1. `FROM pesanan`: Sepuluh pesanan datang.
2. `GROUP BY tanggal`: Semuanya berkumpul di empat nampan.
3. `SELECT tanggal, SUM(total)`: Empat baris ringkasan, urutannya belum diatur.
4. `ORDER BY penjualan DESC`: Barisnya bertukar tempat, penjualan terbesar naik ke atas.

Hasil: 4 baris (tanggal, penjualan): 4 Jan · 140.000; 5 Jan · 100.000; 7 Jan · 90.000; 6 Jan · 83.000.

**Aturan menulisnya.**

- **Tanpa ORDER BY, urutannya tidak dijamin.** Hari ini kebetulan rapi, besok bisa berubah.
  `SELECT kategori, COUNT(*) AS banyak_menu FROM menu GROUP BY kategori ORDER BY kategori`
  Hasil: 3 baris (kategori, banyak_menu): kopi · 4; makanan · 3; non-kopi · 3.
- **DESC untuk yang terbesar dulu.** Tanpa DESC, urutannya dari yang terkecil.
  `SELECT menu_id, SUM(jumlah) AS porsi FROM item_pesanan GROUP BY menu_id ORDER BY porsi DESC, menu_id`
  Hasil: 5 baris (menu_id, porsi): 2 · 7; 1 · 5; 4 · 4; 3 · 1; 8 · 1.
- **Judul AS boleh dipakai di sini.** ORDER BY dikerjakan setelah SELECT, jadi judulnya sudah dikenal. Beda dengan HAVING.
  `SELECT kategori, ROUND(AVG(harga)) AS rata_rata FROM menu GROUP BY kategori ORDER BY rata_rata DESC, kategori`
  Hasil: 3 baris (kategori, rata_rata): non-kopi · 19.333; kopi · 19.000; makanan · 19.000.
- **Kolom kedua untuk nilai yang sama.** Kalau yang pertama seri, kolom berikutnya yang menentukan.
  `SELECT kategori, COUNT(*) AS banyak_menu FROM menu GROUP BY kategori ORDER BY banyak_menu DESC, kategori`
  Hasil: 3 baris (kategori, banyak_menu): kopi · 4; makanan · 3; non-kopi · 3.
- **LIMIT mengambil beberapa teratas.** Dikerjakan paling akhir, setelah diurutkan.
  `SELECT tanggal, SUM(total) AS penjualan FROM pesanan GROUP BY tanggal ORDER BY penjualan DESC LIMIT 2`
  Hasil: 2 baris (tanggal, penjualan): 4 Jan · 140.000; 5 Jan · 100.000.

**Coba sendiri.** Pilih kolom pengurutnya (tanggal, banyak_pesanan, penjualan) dan arahnya. Barisnya bertukar tempat. Urutan teramai ternyata berbeda dengan urutan penjualan terbesar.

**Kelihatannya benar.** Pemilik kedai minta hari terbaik. Yang keluar justru hari terburuk.

```sql
SELECT tanggal, SUM(total) AS penjualan
FROM pesanan
GROUP BY tanggal
ORDER BY penjualan
LIMIT 1
```

Hasil: 1 baris (tanggal, penjualan): 6 Jan · 83.000. DESC lupa ditulis, jadi yang terkecil ada di atas. LIMIT hanya memotong urutan yang sudah ada.

Yang benar:

```sql
SELECT tanggal, SUM(total) AS penjualan
FROM pesanan
GROUP BY tanggal
ORDER BY penjualan DESC
LIMIT 1
```

Hasil: 1 baris (tanggal, penjualan): 4 Jan · 140.000.

**Catatan ringkas.**

- Tanpa ORDER BY, urutan hasil tidak dijamin.
- DESC dari yang terbesar, dan hanya berlaku untuk satu kolom di depannya.
- LIMIT dikerjakan paling akhir, jadi urutkan dulu baru dipotong.

### Soal

#### Soal 1. Pelanggan terbaik (Lengkapi)

Urutkan pelanggan dari belanja terbesar. Tampilkan pelanggan_id dan belanja.

Isi awal editor:

```sql
SELECT pelanggan_id, SUM(total) AS belanja
FROM pesanan
GROUP BY pelanggan_id
```

Jawaban:

```sql
SELECT pelanggan_id, SUM(total) AS belanja
FROM pesanan
GROUP BY pelanggan_id
ORDER BY belanja DESC
```

Hasil: 6 baris (pelanggan_id, belanja): 2 · 165.000; 1 · 110.000; 5 · 60.000; 3 · 45.000; 8 · 18.000; 4 · 15.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Lupa DESC: `SELECT pelanggan_id, SUM(total) AS belanja FROM pesanan GROUP BY pelanggan_id ORDER BY belanja` | 6 baris (pelanggan_id, belanja): 4 · 15.000; 8 · 18.000; 3 · 45.000; 5 · 60.000; 1 · 110.000; 2 · 165.000 |

- **Petunjuk:** (1) Hasil hitungannya sudah punya judul, yaitu belanja. (2) Tambahkan ORDER BY belanja DESC.
- **Setelah benar:** Tanpa DESC, pelanggan dengan belanja terkecil yang ada di atas.

#### Soal 2. Kategori terbanyak (Lengkapi)

Urutkan kategori dari menu terbanyak. Kalau sama banyak, urutkan menurut abjad. Tampilkan kategori dan banyak_menu.

Isi awal editor:

```sql
SELECT kategori, COUNT(*) AS banyak_menu
FROM menu
GROUP BY kategori
ORDER BY banyak_menu
```

Jawaban:

```sql
SELECT kategori, COUNT(*) AS banyak_menu
FROM menu
GROUP BY kategori
ORDER BY banyak_menu DESC, kategori
```

Hasil: 3 baris (kategori, banyak_menu): kopi · 4; makanan · 3; non-kopi · 3.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| DESC hanya berlaku untuk satu kolom: `SELECT kategori, COUNT(*) AS banyak_menu FROM menu GROUP BY kategori ORDER BY banyak_menu DESC, kategori DESC` | 3 baris (kategori, banyak_menu): kopi · 4; non-kopi · 3; makanan · 3 |

- **Petunjuk:** (1) Terbanyak dulu berarti DESC. (2) Tambahkan kategori sebagai kolom kedua, tanpa DESC.
- **Setelah benar:** Makanan dan non-kopi sama-sama tiga, jadi abjad yang menentukan.

#### Soal 3. Hari paling ramai (Tulis sendiri)

Urutkan tanggal dari yang pesanannya paling banyak. Tampilkan tanggal dan banyak_pesanan.

Jawaban:

```sql
SELECT tanggal, COUNT(*) AS banyak_pesanan
FROM pesanan
GROUP BY tanggal
ORDER BY banyak_pesanan DESC
```

Hasil: 4 baris (tanggal, banyak_pesanan): 6 Jan · 4; 4 Jan · 3; 5 Jan · 2; 7 Jan · 1.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Diurutkan menurut uang, bukan keramaian: `SELECT tanggal, COUNT(*) AS banyak_pesanan FROM pesanan GROUP BY tanggal ORDER BY SUM(total) DESC` | 4 baris (tanggal, banyak_pesanan): 4 Jan · 3; 5 Jan · 2; 7 Jan · 1; 6 Jan · 4 |

- **Petunjuk:** (1) Ramai diukur dari banyaknya pesanan, bukan uangnya. (2) Hitung dengan COUNT(*), lalu urutkan dengan DESC.
- **Setelah benar:** Tanggal 6 paling ramai, padahal penjualannya paling kecil.

#### Soal 4. Tiga terlaris (Tulis sendiri)

Tampilkan tiga menu dengan porsi terjual terbanyak, dari yang terbanyak. Judulnya menu_id dan porsi.

Jawaban:

```sql
SELECT menu_id, SUM(jumlah) AS porsi
FROM item_pesanan
GROUP BY menu_id
ORDER BY porsi DESC
LIMIT 3
```

Hasil: 3 baris (menu_id, porsi): 2 · 7; 1 · 5; 4 · 4.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Tiga yang paling sepi: `SELECT menu_id, SUM(jumlah) AS porsi FROM item_pesanan GROUP BY menu_id ORDER BY porsi LIMIT 3` | 3 baris (menu_id, porsi): 3 · 1; 8 · 1; 4 · 4 |
| Lupa LIMIT: `SELECT menu_id, SUM(jumlah) AS porsi FROM item_pesanan GROUP BY menu_id ORDER BY porsi DESC` | 5 baris (menu_id, porsi): 2 · 7; 1 · 5; 4 · 4; 3 · 1; 8 · 1 |

- **Petunjuk:** (1) Urutkan dulu, baru ambil tiga. (2) LIMIT 3 ditulis paling akhir.
- **Setelah benar:** LIMIT memotong hasil yang sudah diurutkan.

#### Soal 5. Urutan tertutup tanggal (Perbaiki)

Penjualan terbesar harusnya di atas, tetapi hasilnya masih urut tanggal.

Isi awal editor:

```sql
SELECT tanggal, SUM(total) AS penjualan
FROM pesanan
GROUP BY tanggal
ORDER BY tanggal, penjualan DESC
```

Jawaban:

```sql
SELECT tanggal, SUM(total) AS penjualan
FROM pesanan
GROUP BY tanggal
ORDER BY penjualan DESC
```

Hasil: 4 baris (tanggal, penjualan): 4 Jan · 140.000; 5 Jan · 100.000; 7 Jan · 90.000; 6 Jan · 83.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Tanggal tidak pernah seri, jadi kolom kedua tidak terpakai: `SELECT tanggal, SUM(total) AS penjualan FROM pesanan GROUP BY tanggal ORDER BY tanggal, penjualan DESC` | 4 baris (tanggal, penjualan): 4 Jan · 140.000; 5 Jan · 100.000; 6 Jan · 83.000; 7 Jan · 90.000 |

- **Petunjuk:** (1) Kolom kedua hanya dipakai kalau kolom pertama nilainya sama. (2) Hapus tanggal dari ORDER BY.
- **Setelah benar:** Tiap tanggal hanya muncul sekali, jadi kolom kedua tidak pernah dipakai.

#### Soal 6. Jawara QRIS (Tantangan)

Hanya hitung pesanan QRIS. Tampilkan pelanggan yang belanjanya 70.000 ke atas, dari yang terbesar. Judulnya pelanggan_id dan belanja.

Jawaban:

```sql
SELECT pelanggan_id, SUM(total) AS belanja
FROM pesanan
WHERE bayar = 'qris'
GROUP BY pelanggan_id
HAVING SUM(total) >= 70000
ORDER BY belanja DESC
```

Hasil: 2 baris (pelanggan_id, belanja): 2 · 75.000; 1 · 70.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Tepat 70.000 tidak ikut: `SELECT pelanggan_id, SUM(total) AS belanja FROM pesanan WHERE bayar = 'qris' GROUP BY pelanggan_id HAVING SUM(total) > 70000 ORDER BY belanja DESC` | 1 baris (pelanggan_id, belanja): 2 · 75.000 |
| Lupa WHERE: `SELECT pelanggan_id, SUM(total) AS belanja FROM pesanan GROUP BY pelanggan_id HAVING SUM(total) >= 70000 ORDER BY belanja DESC` | 2 baris (pelanggan_id, belanja): 2 · 165.000; 1 · 110.000 |

- **Petunjuk:** (1) Urutannya: WHERE, GROUP BY, HAVING, ORDER BY. (2) QRIS diuji di WHERE, 70.000 diuji di HAVING.
- **Setelah benar:** Kamu memakai semua perintah bab ini dalam satu query.

**Layar selesai:** Kamu bisa menyusun laporan dengan yang terpenting di atas.

## 5.6 Tantangan akhir

**Gagasan:** Memilih perintah sendiri dari pertanyaan pemilik kedai. Tanpa Materi, hanya halaman pembuka dan catatan kata.

### Halaman pembuka

Hari ini pemilik kedai punya enam pertanyaan tentang penjualan minggu ini. Tidak ada yang menyebut nama perintahnya.

- Tentukan dulu satu baris hasil mewakili apa. Itulah GROUP BY-nya.
- Tanyakan: yang disaring barisnya atau totalnya? Baris pakai WHERE, total pakai HAVING.
- Periksa nilai batas, NULL, dan arah urutannya.

**Catatan kata**, bisa dibuka lagi dari setiap soal.

| Kata di pertanyaan | Biasanya |
|---|---|
| “tiap”, “per”, “masing-masing” | `GROUP BY` |
| “berapa banyak”, “berapa kali” | `COUNT(*)` |
| “total”, “jumlah uang” | `SUM` |
| “rata-rata” | `AVG` |
| “termurah”, “pertama kali” | `MIN` |
| “termahal”, “terakhir kali” | `MAX` |
| “hanya pesanan yang ...” | `WHERE` |
| “yang totalnya ...”, “lebih dari sekali” | `HAVING` |
| “dari yang terbesar”, “tiga teratas” | `ORDER BY`, `LIMIT` |

### Soal

#### Soal 1. Lama tidak datang (Tulis sendiri)

Kapan tiap pelanggan terakhir memesan? Urutkan dari yang paling lama tidak datang. Kalau tanggalnya sama, urutkan menurut pelanggan_id. Tampilkan pelanggan_id dan terakhir.

Jawaban:

```sql
SELECT pelanggan_id, MAX(tanggal) AS terakhir
FROM pesanan
GROUP BY pelanggan_id
ORDER BY terakhir, pelanggan_id
```

Hasil: 6 baris (pelanggan_id, terakhir): 5 · 5 Jan; 1 · 6 Jan; 3 · 6 Jan; 4 · 6 Jan; 8 · 6 Jan; 2 · 7 Jan.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Yang keluar pesanan pertama: `SELECT pelanggan_id, MIN(tanggal) AS terakhir FROM pesanan GROUP BY pelanggan_id ORDER BY terakhir, pelanggan_id` | 6 baris (pelanggan_id, terakhir): 1 · 4 Jan; 2 · 4 Jan; 3 · 4 Jan; 5 · 5 Jan; 4 · 6 Jan; 8 · 6 Jan |
| Urutannya terbalik: `SELECT pelanggan_id, MAX(tanggal) AS terakhir FROM pesanan GROUP BY pelanggan_id ORDER BY terakhir DESC, pelanggan_id` | 6 baris (pelanggan_id, terakhir): 2 · 7 Jan; 1 · 6 Jan; 3 · 6 Jan; 4 · 6 Jan; 8 · 6 Jan; 5 · 5 Jan |

- **Petunjuk:** (1) “Terakhir” untuk tanggal berarti yang paling besar. (2) Yang paling lama tidak datang ada di atas, jadi tanpa DESC.
- **Setelah benar:** MAX juga bekerja untuk tanggal.

#### Soal 2. Tujuan kurir (Tulis sendiri)

Kota mana yang punya lebih dari satu pelanggan? Yang belum diisi jangan ikut. Tampilkan kota dan banyak_pelanggan.

Jawaban:

```sql
SELECT kota, COUNT(*) AS banyak_pelanggan
FROM pelanggan
WHERE kota IS NOT NULL
GROUP BY kota
HAVING COUNT(*) > 1
```

Hasil: 2 baris (kota, banyak_pelanggan): Bantul · 2; Sleman · 3.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Kelompok NULL ikut: `SELECT kota, COUNT(*) AS banyak_pelanggan FROM pelanggan GROUP BY kota HAVING COUNT(*) > 1` | 3 baris (kota, banyak_pelanggan): Bantul · 2; Sleman · 3; NULL · 2 |

- **Petunjuk:** (1) Ada dua syarat: kotanya terisi, dan pelanggannya lebih dari satu. (2) Yang pertama di WHERE, yang kedua di HAVING.
- **Setelah benar:** Tanpa WHERE, kelompok NULL ikut lolos karena isinya juga dua.

#### Soal 3. Jajan kecil (Tulis sendiri)

Berapa kali tiap pelanggan membuat pesanan di bawah 30.000? Tampilkan pelanggan_id dan banyak_pesanan.

Jawaban:

```sql
SELECT pelanggan_id, COUNT(*) AS banyak_pesanan
FROM pesanan
WHERE total < 30000
GROUP BY pelanggan_id
```

Hasil: 3 baris (pelanggan_id, banyak_pesanan): 3 · 2; 4 · 1; 8 · 1.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Tepat 30.000 ikut: `SELECT pelanggan_id, COUNT(*) AS banyak_pesanan FROM pesanan WHERE total <= 30000 GROUP BY pelanggan_id` | 4 baris (pelanggan_id, banyak_pesanan): 1 · 1; 3 · 2; 4 · 1; 8 · 1 |
| Totalnya yang disaring: `SELECT pelanggan_id, COUNT(*) AS banyak_pesanan FROM pesanan GROUP BY pelanggan_id HAVING SUM(total) < 30000` | 2 baris (pelanggan_id, banyak_pesanan): 4 · 1; 8 · 1 |

- **Petunjuk:** (1) Yang disaring tiap pesanan, bukan total belanjanya. (2) “Di bawah 30.000” tidak mengikutkan 30.000.
- **Setelah benar:** Syaratnya tentang satu pesanan, jadi tempatnya di WHERE.

#### Soal 4. Dua kesalahan (Perbaiki)

Laporan ini harus berisi tanggal yang rata-rata pesanannya di atas 45.000, dari yang tertinggi. Ada dua kesalahan.

Isi awal editor:

```sql
SELECT tanggal, ROUND(AVG(total)) AS rata_rata
FROM pesanan
WHERE total > 45000
GROUP BY tanggal
ORDER BY rata_rata
```

Jawaban:

```sql
SELECT tanggal, ROUND(AVG(total)) AS rata_rata
FROM pesanan
GROUP BY tanggal
HAVING AVG(total) > 45000
ORDER BY rata_rata DESC
```

Hasil: 3 baris (tanggal, rata_rata): 7 Jan · 90.000; 5 Jan · 50.000; 4 Jan · 46.667.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Baru satu yang diperbaiki: `SELECT tanggal, ROUND(AVG(total)) AS rata_rata FROM pesanan WHERE total > 45000 GROUP BY tanggal ORDER BY rata_rata DESC` | 3 baris (tanggal, rata_rata): 7 Jan · 90.000; 4 Jan · 75.000; 5 Jan · 60.000 |
| Baru satu yang diperbaiki: `SELECT tanggal, ROUND(AVG(total)) AS rata_rata FROM pesanan GROUP BY tanggal HAVING AVG(total) > 45000 ORDER BY rata_rata` | 3 baris (tanggal, rata_rata): 4 Jan · 46.667; 5 Jan · 50.000; 7 Jan · 90.000 |

- **Petunjuk:** (1) Yang diuji rata-rata satu hari. Apakah WHERE bisa mengujinya? (2) Pindahkan syaratnya ke HAVING, lalu periksa arah urutannya.
- **Setelah benar:** Kamu menemukan dua kesalahan yang tidak memunculkan pesan error.

#### Soal 5. Dua menu andalan (Tulis sendiri)

Tampilkan dua menu dengan porsi terbanyak, lengkap dengan berapa kali menu itu dipesan. Judulnya menu_id, kali, dan porsi.

Jawaban:

```sql
SELECT menu_id, COUNT(*) AS kali, SUM(jumlah) AS porsi
FROM item_pesanan
GROUP BY menu_id
ORDER BY porsi DESC
LIMIT 2
```

Hasil: 2 baris (menu_id, kali, porsi): 2 · 3 · 7; 1 · 3 · 5.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Lupa DESC: `SELECT menu_id, COUNT(*) AS kali, SUM(jumlah) AS porsi FROM item_pesanan GROUP BY menu_id ORDER BY porsi LIMIT 2` | 2 baris (menu_id, kali, porsi): 3 · 1 · 1; 8 · 1 · 1 |

- **Petunjuk:** (1) Yang dihitung ada dua: berapa barisnya, dan berapa porsinya. (2) Urutkan porsi dengan DESC, lalu LIMIT 2.
- **Setelah benar:** Keduanya dipesan tiga kali, tetapi porsinya berbeda.

#### Soal 6. Laporan minggu ini (Tulis sendiri)

Buat laporan akhir: tiap tanggal dan cara bayar, tampilkan banyak_pesanan dan uang. Pesanan di bawah 20.000 tidak dihitung. Tampilkan hanya yang uangnya 30.000 ke atas, dari yang terbesar.

Jawaban:

```sql
SELECT tanggal, bayar, COUNT(*) AS banyak_pesanan, SUM(total) AS uang
FROM pesanan
WHERE total >= 20000
GROUP BY tanggal, bayar
HAVING SUM(total) >= 30000
ORDER BY uang DESC
```

Hasil: 5 baris (tanggal, bayar, banyak_pesanan, uang): 5 Jan · qris · 2 · 100.000; 7 Jan · tunai · 1 · 90.000; 4 Jan · qris · 1 · 75.000; 4 Jan · tunai · 2 · 65.000; 6 Jan · qris · 1 · 30.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Lupa WHERE, tunai tanggal 6 ikut: `SELECT tanggal, bayar, COUNT(*) AS banyak_pesanan, SUM(total) AS uang FROM pesanan GROUP BY tanggal, bayar HAVING SUM(total) >= 30000 ORDER BY uang DESC` | 6 baris (tanggal, bayar, banyak_pesanan, uang): 5 Jan · qris · 2 · 100.000; 7 Jan · tunai · 1 · 90.000; 4 Jan · qris · 1 · 75.000; 4 Jan · tunai · 2 · 65.000; 6 Jan · tunai · 2 · 35.000; 6 Jan · qris · 1 · 30.000 |
| Tepat 30.000 tidak ikut: `SELECT tanggal, bayar, COUNT(*) AS banyak_pesanan, SUM(total) AS uang FROM pesanan WHERE total >= 20000 GROUP BY tanggal, bayar HAVING SUM(total) > 30000 ORDER BY uang DESC` | 4 baris (tanggal, bayar, banyak_pesanan, uang): 5 Jan · qris · 2 · 100.000; 7 Jan · tunai · 1 · 90.000; 4 Jan · qris · 1 · 75.000; 4 Jan · tunai · 2 · 65.000 |

- **Petunjuk:** (1) Satu baris hasil adalah satu tanggal dengan satu cara bayar. (2) 20.000 diuji per pesanan, 30.000 diuji per kelompok.
- **Setelah benar:** Laporan ini memakai WHERE, GROUP BY, HAVING, dan ORDER BY sekaligus.

**Layar selesai:** Kamu bisa membuat laporan penjualan dari satu tabel.

## Hasil uji

Semua solusi dinilai benar, isi awal editor belum benar, dan semua kesalahan yang dipancing ditolak.
Ini baru diuji pada data yang terlihat. Data tersembunyi belum dibuat, dan harus menolak jawaban yang
cocok karena kebetulan. Contohnya di 5.5 Soal 2: `ORDER BY kategori` saja sudah cocok dengan data di atas.

## Yang harus dibuat di aplikasi

- **HAVING.** Mesin sudah bisa menilainya, tetapi animasinya belum ada. Query lain di dokumen
  ini sudah bisa dibaca langkah demi langkah oleh mesin.
- **Panggung nampan.** Panggung "Hasilmu" sekarang hanya mengenal satu tabel yang disaring.
- **Lima "coba sendiri"** yang baru, satu untuk tiap pelajaran.
- **Penjelasan pesan error** dalam bahasa Indonesia, terutama kolom yang lupa dikelompokkan.
- **Data awal baru** dan data tersembunyinya.
- **Peta enam pulau.** Bab "Menyaring baris" punya tujuh.
- **Angka rata-rata** tanpa ROUND, yang dari database datang dengan banyak nol di belakang koma.
