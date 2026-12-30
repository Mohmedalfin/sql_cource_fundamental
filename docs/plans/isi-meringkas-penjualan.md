# Isi bab "Meringkas penjualan"

**Usulan, menunggu persetujuan pemilik proyek.** Belum ada yang dibuat di aplikasi.

Dua belas materi yang diminta dibagi menjadi delapan pelajaran. Pelajaran 5.1 sampai 5.7
punya Materi enam bagian dan enam soal, sama seperti bab "Menyaring baris". Pelajaran 5.8
hanya berisi soal, dengan satu halaman pembuka.

| Pelajaran | Materi yang diminta | Jebakan utamanya |
|---|---|---|
| 5.1 COUNT, SUM, dan AS | 2, 3, 7 | COUNT tertukar dengan SUM |
| 5.2 GROUP BY | 1 | Kelompok terlalu kecil, lupa GROUP BY |
| 5.3 AVG, MIN, dan MAX | 4, 5, 6 | Mengira MAX membawa nama menunya |
| 5.4 GROUP BY beberapa kolom | 8 | Kolom kelompok tidak ditampilkan |
| 5.5 WHERE sebelum GROUP BY | 9 | Baris NULL hilang sebelum dihitung |
| 5.6 HAVING, dan bedanya dengan WHERE | 10, 11 | Syarat total ditulis di WHERE |
| 5.7 ORDER BY dan LIMIT | 12 | Lupa DESC |
| 5.8 Tantangan akhir | semuanya | Memilih perintah sendiri |

## Kenapa dibagi begini

- **Fungsi tidak dijadikan satu pelajaran masing-masing.** Cara menulis AVG, MIN, dan MAX sama,
  yang berbeda hanya hitungannya. Enam soal yang hanya memakai MIN akan terasa berulang.
- **COUNT dan SUM datang sebelum GROUP BY.** User melihat semua baris menjadi satu angka dulu,
  lalu GROUP BY memecahnya per kelompok. GROUP BY tanpa hitungan belum terasa gunanya.
- **AS masuk 5.1, bukan pelajaran sendiri.** Dasarnya sudah diajarkan di 3.1. Di sini gunanya
  menjadi jelas, karena tanpa AS judul kolomnya hanya `count` atau `sum`.
- **WHERE dan HAVING dipisah menjadi dua pelajaran.** Ini bagian yang paling sering tertukar. 5.5
  memperlihatkan baris yang terbuang sebelum berkumpul, 5.6 kelompok yang terbuang setelahnya.
- **LIMIT ditambahkan di 5.7.** Tidak ada di daftar permintaan, tetapi pertanyaan "tiga menu
  terlaris" membutuhkannya. ORDER BY juga diajarkan dari awal di sini, karena belum ada di bab lain.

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
- Tanggal 5 tepat 100.000, untuk menguji bedanya `>` dan `>=`.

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

Semua hasil di bawah keluar dari database, bukan ditulis dengan tangan. Kalau query-nya tidak memakai
ORDER BY, urutan baris di dokumen ini dirapikan supaya mudah dibaca. Hasil aslinya bisa berbeda urutan.

## 5.1 COUNT, SUM, dan AS

**Gagasan:** Banyak baris diringkas menjadi satu angka. `COUNT` menghitung barisnya, `SUM` menjumlahkan isinya.

### Materi

**Permintaan.** Pemilik kedai menutup buku minggu pertama Januari. Ia hanya mau dua angka: ada berapa pesanan, dan berapa uangnya.

**Contoh yang bergerak.**

```sql
SELECT COUNT(*) AS banyak_pesanan, SUM(total) AS penjualan
FROM pesanan
```

Hasil: 1 baris (banyak_pesanan, penjualan): 10 · 413.000.

**Aturan menulisnya.**

- **COUNT(*) menghitung baris.** Isi barisnya tidak dilihat.
  `SELECT COUNT(*) AS banyak_pelanggan FROM pelanggan`
  Hasil: 1 baris (banyak_pelanggan): 8.
- **COUNT(kolom) melewati NULL.** Yang dihitung hanya baris yang kolomnya terisi.
  `SELECT COUNT(kota) AS kota_terisi FROM pelanggan`
  Hasil: 1 baris (kota_terisi): 6.
- **SUM untuk kolom angka.** Semua angkanya dijumlahkan. NULL dilewati.
  `SELECT SUM(jumlah) AS porsi FROM item_pesanan`
  Hasil: 1 baris (porsi): 18.
- **AS memberi judul.** Tanpa AS, judul kolomnya hanya `count` atau `sum`.
  `SELECT COUNT(*) FROM menu`
  Hasil: 1 baris (count): 10.

**Coba sendiri.** Tiga tombol: `COUNT(*)`, `COUNT(bayar)`, `SUM(total)`. Baris yang ikut dihitung menyala, dan angkanya naik satu per satu. Pesanan 17 yang belum dibayar padam di `COUNT(bayar)`.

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

### Soal

#### Soal 1. Isi papan menu (Lengkapi)

Ada berapa menu di papan? Beri judul banyak_menu.

Isi awal editor:

```sql
SELECT nama
FROM menu
```

Jawaban:

```sql
SELECT COUNT(*) AS banyak_menu
FROM menu
```

Hasil: 1 baris (banyak_menu): 10.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Lupa AS: `SELECT COUNT(*) FROM menu` | 1 baris (count): 10 |

#### Soal 2. Uang satu minggu (Lengkapi)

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

#### Soal 3. Tutup buku (Tulis sendiri)

Tampilkan banyaknya baris dan banyaknya porsi di item_pesanan. Judulnya baris dan porsi.

Jawaban:

```sql
SELECT COUNT(*) AS baris, SUM(jumlah) AS porsi
FROM item_pesanan
```

Hasil: 1 baris (baris, porsi): 11 · 18.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Porsinya ikut dihitung dengan COUNT: `SELECT COUNT(*) AS baris, COUNT(jumlah) AS porsi FROM item_pesanan` | 1 baris (baris, porsi): 11 · 11 |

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

#### Soal 6. Isi laci kasir (Tantangan)

Hitung uang di laci: hanya pesanan tunai. Tampilkan banyaknya sebagai banyak_pesanan, dan uangnya sebagai uang_tunai.

Jawaban:

```sql
SELECT COUNT(*) AS banyak_pesanan, SUM(total) AS uang_tunai
FROM pesanan
WHERE bayar = 'tunai'
```

Hasil: 1 baris (banyak_pesanan, uang_tunai): 5 · 190.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Lupa WHERE: `SELECT COUNT(*) AS banyak_pesanan, SUM(total) AS uang_tunai FROM pesanan` | 1 baris (banyak_pesanan, uang_tunai): 10 · 413.000 |
| Huruf besar: `SELECT COUNT(*) AS banyak_pesanan, SUM(total) AS uang_tunai FROM pesanan WHERE bayar = 'Tunai'` | 1 baris (banyak_pesanan, uang_tunai): 0 · NULL |

## 5.2 GROUP BY

**Gagasan:** Baris yang isinya sama berkumpul menjadi satu kelompok, lalu tiap kelompok menjadi satu baris hasil.

### Materi

**Permintaan.** Satu angka untuk seminggu terlalu kasar. Pemilik kedai mau tahu penjualan tiap hari.

**Contoh yang bergerak.**

```sql
SELECT tanggal, SUM(total) AS penjualan
FROM pesanan
GROUP BY tanggal
```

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
- **Kelompoknya boleh tidak ditampilkan.** Tetapi hasilnya jadi sulit dibaca, jadi tampilkan kolomnya.
  `SELECT COUNT(*) AS banyak_menu FROM menu GROUP BY kategori`
  Hasil: 3 baris (banyak_menu): 3; 3; 4.

**Coba sendiri.** Pilih kolom pengelompoknya: tanggal, bayar, atau pelanggan_id. Sepuluh pesanan yang sama berpindah ke kelompok barunya, dan jumlah baris hasil ikut berubah.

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

#### Soal 2. Tunai atau QRIS (Lengkapi)

Berapa penjualan untuk tiap cara bayar? Judulnya penjualan.

Isi awal editor:

```sql
SELECT bayar, COUNT(*) AS penjualan
FROM pesanan
GROUP BY bayar
```

Jawaban:

```sql
SELECT bayar, SUM(total) AS penjualan
FROM pesanan
GROUP BY bayar
```

Hasil: 3 baris (bayar, penjualan): qris · 205.000; tunai · 190.000; NULL · 18.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| COUNT tertukar dengan SUM: `SELECT bayar, COUNT(*) AS penjualan FROM pesanan GROUP BY bayar` | 3 baris (bayar, penjualan): qris · 4; tunai · 5; NULL · 1 |

#### Soal 3. Hari yang ramai (Tulis sendiri)

Ada berapa pesanan tiap tanggal? Judulnya banyak_pesanan.

Jawaban:

```sql
SELECT tanggal, COUNT(*) AS banyak_pesanan
FROM pesanan
GROUP BY tanggal
```

Hasil: 4 baris (tanggal, banyak_pesanan): 4 Jan · 3; 5 Jan · 2; 6 Jan · 4; 7 Jan · 1.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Yang belum dibayar tidak terhitung: `SELECT tanggal, COUNT(bayar) AS banyak_pesanan FROM pesanan GROUP BY tanggal` | 4 baris (tanggal, banyak_pesanan): 4 Jan · 3; 5 Jan · 2; 6 Jan · 3; 7 Jan · 1 |

#### Soal 4. Stok dapur (Tulis sendiri)

Berapa porsi yang terjual untuk tiap menu? Tampilkan menu_id dan porsi.

Jawaban:

```sql
SELECT menu_id, SUM(jumlah) AS porsi
FROM item_pesanan
GROUP BY menu_id
```

Hasil: 5 baris (menu_id, porsi): 1 · 5; 2 · 7; 3 · 1; 4 · 4; 8 · 1.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Baris berisi tiga porsi dihitung satu: `SELECT menu_id, COUNT(*) AS porsi FROM item_pesanan GROUP BY menu_id` | 5 baris (menu_id, porsi): 1 · 3; 2 · 3; 3 · 1; 4 · 3; 8 · 1 |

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

#### Soal 6. Kartu pelanggan (Tantangan)

Untuk tiap pelanggan_id, tampilkan banyaknya pesanan dan uang yang dibelanjakan. Judulnya banyak_pesanan dan belanja.

Jawaban:

```sql
SELECT pelanggan_id, COUNT(*) AS banyak_pesanan, SUM(total) AS belanja
FROM pesanan
GROUP BY pelanggan_id
```

Hasil: 6 baris (pelanggan_id, banyak_pesanan, belanja): 1 · 3 · 110.000; 2 · 2 · 165.000; 3 · 2 · 45.000; 4 · 1 · 15.000; 5 · 1 · 60.000; 8 · 1 · 18.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Pelanggan yang sama pecah per hari: `SELECT pelanggan_id, COUNT(*) AS banyak_pesanan, SUM(total) AS belanja FROM pesanan GROUP BY pelanggan_id, tanggal` | 10 baris (pelanggan_id, banyak_pesanan, belanja): 1 · 1 · 30.000; 1 · 1 · 40.000; 1 · 1 · 40.000; 2 · 1 · 75.000; 2 · 1 · 90.000; 3 · 1 · 20.000; 3 · 1 · 25.000; 4 · 1 · 15.000; 5 · 1 · 60.000; 8 · 1 · 18.000 |

## 5.3 AVG, MIN, dan MAX

**Gagasan:** Satu kelompok bisa menjawab beberapa pertanyaan: rata-ratanya, yang terkecil, dan yang terbesar.

### Materi

**Permintaan.** Pemilik kedai mau menambah menu baru. Ia butuh harga termurah, rata-rata, dan termahal di tiap kategori.

**Contoh yang bergerak.**

```sql
SELECT kategori, MIN(harga) AS termurah, ROUND(AVG(harga)) AS rata_rata, MAX(harga) AS termahal
FROM menu
GROUP BY kategori
```

Hasil: 3 baris (kategori, termurah, rata_rata, termahal): kopi · 15.000 · 19.000 · 23.000; makanan · 14.000 · 19.000 · 25.000; non-kopi · 12.000 · 19.333 · 30.000.

**Aturan menulisnya.**

- **AVG menghitung rata-rata.** Sama dengan SUM dibagi COUNT kolom itu.
  `SELECT AVG(total) AS rata_rata FROM pesanan`
  Hasil: 1 baris (rata_rata): 41.300.
- **ROUND membulatkan.** Rata-rata sering punya banyak angka di belakang koma.
  `SELECT kategori, ROUND(AVG(harga)) AS rata_rata FROM menu GROUP BY kategori`
  Hasil: 3 baris (kategori, rata_rata): kopi · 19.000; makanan · 19.000; non-kopi · 19.333.
- **MIN dan MAX juga untuk tanggal.** MIN memberi yang paling awal, MAX yang paling akhir.
  `SELECT MIN(tanggal) AS pertama, MAX(tanggal) AS terakhir FROM pesanan`
  Hasil: 1 baris (pertama, terakhir): 4 Jan · 7 Jan.
- **Hasilnya boleh dihitung lagi.** Misalnya selisih yang terbesar dan terkecil.
  `SELECT MAX(harga) - MIN(harga) AS selisih FROM menu`
  Hasil: 1 baris (selisih): 18.000.

**Coba sendiri.** Garis harga berisi menu satu kategori, dengan tiga penanda: MIN, AVG, MAX. Tekan sebuah menu untuk mengeluarkannya, lalu lihat penanda mana yang bergeser.

**Kelihatannya benar.** Pemilik kedai mau harga termahal di tiap kategori. Nama menunya ikut ditulis, lalu yang keluar malah semua menu.

```sql
SELECT kategori, nama, MAX(harga) AS termahal
FROM menu
GROUP BY kategori, nama
```

Hasil: 10 baris (kategori, nama, termahal): kopi · Americano · 15.000; kopi · Es Kopi Hitam · 18.000; kopi · Kopi Susu Gula Aren · 23.000; kopi · Kopi Susu · 20.000; makanan · Croissant · 25.000; makanan · Donat Kopi · 14.000; makanan · Roti Bakar · 18.000; non-kopi · Matcha · 30.000; non-kopi · Teh Melati · 12.000; non-kopi · Teh Susu · 16.000. Menambah `nama` membuat tiap menu menjadi kelompok sendiri. MAX memberi nilai terbesar, bukan baris pemiliknya. Mencari pemiliknya butuh cara lain, di luar bab ini.

Yang benar:

```sql
SELECT kategori, MAX(harga) AS termahal
FROM menu
GROUP BY kategori
```

Hasil: 3 baris (kategori, termahal): kopi · 23.000; makanan · 25.000; non-kopi · 30.000.

### Soal

#### Soal 1. Paling hemat (Lengkapi)

Berapa harga termurah di tiap kategori? Judulnya termurah.

Isi awal editor:

```sql
SELECT kategori, MAX(harga) AS termurah
FROM menu
GROUP BY kategori
```

Jawaban:

```sql
SELECT kategori, MIN(harga) AS termurah
FROM menu
GROUP BY kategori
```

Hasil: 3 baris (kategori, termurah): kopi · 15.000; makanan · 14.000; non-kopi · 12.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| MIN tertukar dengan MAX: `SELECT kategori, MAX(harga) AS termurah FROM menu GROUP BY kategori` | 3 baris (kategori, termurah): kopi · 23.000; makanan · 25.000; non-kopi · 30.000 |

#### Soal 2. Rata-rata belanja (Lengkapi)

Berapa rata-rata nilai pesanan untuk tiap cara bayar? Bulatkan, dan beri judul rata_rata.

Isi awal editor:

```sql
SELECT bayar, SUM(total) AS rata_rata
FROM pesanan
GROUP BY bayar
```

Jawaban:

```sql
SELECT bayar, ROUND(AVG(total)) AS rata_rata
FROM pesanan
GROUP BY bayar
```

Hasil: 3 baris (bayar, rata_rata): qris · 51.250; tunai · 38.000; NULL · 18.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Total, belum rata-rata: `SELECT bayar, SUM(total) AS rata_rata FROM pesanan GROUP BY bayar` | 3 baris (bayar, rata_rata): qris · 205.000; tunai · 190.000; NULL · 18.000 |

#### Soal 3. Kecil dan besar (Tulis sendiri)

Tiap tanggal, berapa nilai pesanan terkecil dan terbesarnya? Judulnya terkecil dan terbesar.

Jawaban:

```sql
SELECT tanggal, MIN(total) AS terkecil, MAX(total) AS terbesar
FROM pesanan
GROUP BY tanggal
```

Hasil: 4 baris (tanggal, terkecil, terbesar): 4 Jan · 25.000 · 75.000; 5 Jan · 40.000 · 60.000; 6 Jan · 15.000 · 30.000; 7 Jan · 90.000 · 90.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Judul dan isinya tertukar: `SELECT tanggal, MAX(total) AS terkecil, MIN(total) AS terbesar FROM pesanan GROUP BY tanggal` | 4 baris (tanggal, terkecil, terbesar): 4 Jan · 75.000 · 25.000; 5 Jan · 60.000 · 40.000; 6 Jan · 30.000 · 15.000; 7 Jan · 90.000 · 90.000 |

#### Soal 4. Terakhir datang (Tulis sendiri)

Kapan tiap pelanggan terakhir memesan? Tampilkan pelanggan_id dan terakhir.

Jawaban:

```sql
SELECT pelanggan_id, MAX(tanggal) AS terakhir
FROM pesanan
GROUP BY pelanggan_id
```

Hasil: 6 baris (pelanggan_id, terakhir): 1 · 6 Jan; 2 · 7 Jan; 3 · 6 Jan; 4 · 6 Jan; 5 · 5 Jan; 8 · 6 Jan.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Yang keluar pesanan pertama: `SELECT pelanggan_id, MIN(tanggal) AS terakhir FROM pesanan GROUP BY pelanggan_id` | 6 baris (pelanggan_id, terakhir): 1 · 4 Jan; 2 · 4 Jan; 3 · 4 Jan; 4 · 6 Jan; 5 · 5 Jan; 8 · 6 Jan |

#### Soal 5. Harga jadi nama (Perbaiki)

Pemilik kedai minta harga termahal tiap kategori, tetapi yang keluar nama menu.

Isi awal editor:

```sql
SELECT kategori, MAX(nama) AS termahal
FROM menu
GROUP BY kategori
```

Jawaban:

```sql
SELECT kategori, MAX(harga) AS termahal
FROM menu
GROUP BY kategori
```

Hasil: 3 baris (kategori, termahal): kopi · 23.000; makanan · 25.000; non-kopi · 30.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| MAX pada teks mengambil urutan abjad terakhir: `SELECT kategori, MAX(nama) AS termahal FROM menu GROUP BY kategori` | 3 baris (kategori, termahal): kopi · Kopi Susu Gula Aren; makanan · Roti Bakar; non-kopi · Teh Susu |

#### Soal 6. Jarak harga (Tantangan)

Tiap kategori, tampilkan banyaknya menu dan selisih harga termahal dengan termurahnya. Judulnya banyak_menu dan selisih.

Jawaban:

```sql
SELECT kategori, COUNT(*) AS banyak_menu, MAX(harga) - MIN(harga) AS selisih
FROM menu
GROUP BY kategori
```

Hasil: 3 baris (kategori, banyak_menu, selisih): kopi · 4 · 8.000; makanan · 3 · 11.000; non-kopi · 3 · 18.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Selisihnya minus: `SELECT kategori, COUNT(*) AS banyak_menu, MIN(harga) - MAX(harga) AS selisih FROM menu GROUP BY kategori` | 3 baris (kategori, banyak_menu, selisih): kopi · 4 · -8.000; makanan · 3 · -11.000; non-kopi · 3 · -18.000 |

## 5.4 GROUP BY beberapa kolom

**Gagasan:** Dua kolom di `GROUP BY` membuat satu kelompok untuk tiap pasangan nilai yang ada.

### Materi

**Permintaan.** Kasir harus menyetor uang. Tiap tanggal, berapa yang tunai dan berapa yang QRIS?

**Contoh yang bergerak.**

```sql
SELECT tanggal, bayar, SUM(total) AS setoran
FROM pesanan
GROUP BY tanggal, bayar
```

Hasil: 7 baris (tanggal, bayar, setoran): 4 Jan · qris · 75.000; 4 Jan · tunai · 65.000; 5 Jan · qris · 100.000; 6 Jan · qris · 30.000; 6 Jan · tunai · 35.000; 6 Jan · NULL · 18.000; 7 Jan · tunai · 90.000.

**Aturan menulisnya.**

- **Pisahkan dengan koma.** Baris masuk kelompok yang sama hanya kalau semua kolomnya sama.
  `SELECT tanggal, bayar, COUNT(*) AS banyak_pesanan FROM pesanan GROUP BY tanggal, bayar`
  Hasil: 7 baris (tanggal, bayar, banyak_pesanan): 4 Jan · qris · 1; 4 Jan · tunai · 2; 5 Jan · qris · 2; 6 Jan · qris · 1; 6 Jan · tunai · 2; 6 Jan · NULL · 1; 7 Jan · tunai · 1.
- **Urutannya tidak mengubah kelompok.** `bayar, tanggal` menghasilkan kelompok yang sama.
  `SELECT tanggal, bayar, COUNT(*) AS banyak_pesanan FROM pesanan GROUP BY bayar, tanggal`
  Hasil: 7 baris (tanggal, bayar, banyak_pesanan): 4 Jan · qris · 1; 4 Jan · tunai · 2; 5 Jan · qris · 2; 6 Jan · qris · 1; 6 Jan · tunai · 2; 6 Jan · NULL · 1; 7 Jan · tunai · 1.
- **Pasangan yang tidak ada tidak muncul.** Tanggal 5 tidak punya pembayaran tunai, jadi barisnya tidak ada. Hasilnya bukan 0.
  `SELECT bayar, COUNT(*) AS banyak_pesanan FROM pesanan WHERE tanggal = '2027-01-05' GROUP BY bayar`
  Hasil: 1 baris (bayar, banyak_pesanan): qris · 2.

**Coba sendiri.** Nyalakan kolom satu per satu: tanpa kolom, tanggal, bayar, pelanggan_id. Kelompoknya pecah dari 1, 4, 7, sampai 10.

**Kelihatannya benar.** Setoran tanggal 4 tertulis dua kali, dan tidak jelas bedanya.

```sql
SELECT tanggal, SUM(total) AS setoran
FROM pesanan
GROUP BY tanggal, bayar
```

Hasil: 7 baris (tanggal, setoran): 4 Jan · 65.000; 4 Jan · 75.000; 5 Jan · 100.000; 6 Jan · 18.000; 6 Jan · 30.000; 6 Jan · 35.000; 7 Jan · 90.000. Kelompoknya memang dibedakan oleh `bayar`, tetapi kolomnya tidak ditampilkan.

Yang benar:

```sql
SELECT tanggal, bayar, SUM(total) AS setoran
FROM pesanan
GROUP BY tanggal, bayar
```

Hasil: 7 baris (tanggal, bayar, setoran): 4 Jan · qris · 75.000; 4 Jan · tunai · 65.000; 5 Jan · qris · 100.000; 6 Jan · qris · 30.000; 6 Jan · tunai · 35.000; 6 Jan · NULL · 18.000; 7 Jan · tunai · 90.000.

### Soal

#### Soal 1. Antrean kasir (Lengkapi)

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

#### Soal 2. Kebiasaan bayar (Lengkapi)

Tiap pelanggan belanja berapa dengan tiap cara bayar? Tampilkan pelanggan_id, bayar, dan belanja.

Isi awal editor:

```sql
SELECT pelanggan_id, SUM(total) AS belanja
FROM pesanan
GROUP BY pelanggan_id
```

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

#### Soal 3. Pesanan terbesar (Tulis sendiri)

Tiap tanggal dan cara bayar, berapa nilai pesanan terbesarnya? Judulnya terbesar.

Jawaban:

```sql
SELECT tanggal, bayar, MAX(total) AS terbesar
FROM pesanan
GROUP BY tanggal, bayar
```

Hasil: 7 baris (tanggal, bayar, terbesar): 4 Jan · qris · 75.000; 4 Jan · tunai · 40.000; 5 Jan · qris · 60.000; 6 Jan · qris · 30.000; 6 Jan · tunai · 20.000; 6 Jan · NULL · 18.000; 7 Jan · tunai · 90.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Total kelompok, bukan yang terbesar: `SELECT tanggal, bayar, SUM(total) AS terbesar FROM pesanan GROUP BY tanggal, bayar` | 7 baris (tanggal, bayar, terbesar): 4 Jan · qris · 75.000; 4 Jan · tunai · 65.000; 5 Jan · qris · 100.000; 6 Jan · qris · 30.000; 6 Jan · tunai · 35.000; 6 Jan · NULL · 18.000; 7 Jan · tunai · 90.000 |

#### Soal 4. Ukuran pesanan (Tulis sendiri)

Dapur mau tahu tiap menu biasanya dipesan berapa porsi sekaligus. Hitung barisnya untuk tiap menu_id dan jumlah. Judulnya kali.

Jawaban:

```sql
SELECT menu_id, jumlah, COUNT(*) AS kali
FROM item_pesanan
GROUP BY menu_id, jumlah
```

Hasil: 8 baris (menu_id, jumlah, kali): 1 · 1 · 1; 1 · 2 · 2; 2 · 2 · 2; 2 · 3 · 1; 3 · 1 · 1; 4 · 1 · 2; 4 · 2 · 1; 8 · 1 · 1.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Porsinya dijumlahkan, bukan dikelompokkan: `SELECT menu_id, SUM(jumlah) AS jumlah, COUNT(*) AS kali FROM item_pesanan GROUP BY menu_id` | 5 baris (menu_id, jumlah, kali): 1 · 5 · 3; 2 · 7 · 3; 3 · 1 · 1; 4 · 4 · 3; 8 · 1 · 1 |

#### Soal 5. Setoran yang pecah (Perbaiki)

Kasir mau satu baris untuk tiap tanggal dan cara bayar. Tunai tanggal 4 malah muncul dua kali.

Isi awal editor:

```sql
SELECT tanggal, bayar, SUM(total) AS setoran
FROM pesanan
GROUP BY tanggal, bayar, pelanggan_id
```

Jawaban:

```sql
SELECT tanggal, bayar, SUM(total) AS setoran
FROM pesanan
GROUP BY tanggal, bayar
```

Hasil: 7 baris (tanggal, bayar, setoran): 4 Jan · qris · 75.000; 4 Jan · tunai · 65.000; 5 Jan · qris · 100.000; 6 Jan · qris · 30.000; 6 Jan · tunai · 35.000; 6 Jan · NULL · 18.000; 7 Jan · tunai · 90.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Satu kolom kelebihan: `SELECT tanggal, bayar, SUM(total) AS setoran FROM pesanan GROUP BY tanggal, bayar, pelanggan_id` | 10 baris (tanggal, bayar, setoran): 4 Jan · qris · 75.000; 4 Jan · tunai · 25.000; 4 Jan · tunai · 40.000; 5 Jan · qris · 40.000; 5 Jan · qris · 60.000; 6 Jan · qris · 30.000; 6 Jan · tunai · 15.000; 6 Jan · tunai · 20.000; 6 Jan · NULL · 18.000; 7 Jan · tunai · 90.000 |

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

## 5.5 WHERE sebelum GROUP BY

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

#### Soal 4. Dua hari pertama (Tulis sendiri)

Untuk 4 sampai 5 Januari 2027, berapa penjualan tiap cara bayar? Judulnya penjualan.

Jawaban:

```sql
SELECT bayar, SUM(total) AS penjualan
FROM pesanan
WHERE tanggal BETWEEN '2027-01-04' AND '2027-01-05'
GROUP BY bayar
```

Hasil: 2 baris (bayar, penjualan): qris · 175.000; tunai · 65.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Tanggal 4 tidak ikut: `SELECT bayar, SUM(total) AS penjualan FROM pesanan WHERE tanggal > '2027-01-04' AND tanggal <= '2027-01-05' GROUP BY bayar` | 1 baris (bayar, penjualan): qris · 100.000 |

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

## 5.6 HAVING, dan bedanya dengan WHERE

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

## 5.7 ORDER BY dan LIMIT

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

## 5.8 Tantangan akhir

**Gagasan:** Memilih perintah sendiri dari pertanyaan pemilik kedai. Tanpa Materi, hanya halaman pembuka dan catatan kata.

### Catatan kata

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

#### Soal 1. Cara bayar favorit (Tulis sendiri)

Cara bayar mana yang paling banyak menghasilkan uang? Urutkan dari yang terbesar. Tampilkan bayar dan penjualan.

Jawaban:

```sql
SELECT bayar, SUM(total) AS penjualan
FROM pesanan
GROUP BY bayar
ORDER BY penjualan DESC
```

Hasil: 3 baris (bayar, penjualan): qris · 205.000; tunai · 190.000; NULL · 18.000.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| Tunai lebih sering, tetapi QRIS lebih besar: `SELECT bayar, SUM(total) AS penjualan FROM pesanan GROUP BY bayar ORDER BY COUNT(*) DESC` | 3 baris (bayar, penjualan): tunai · 190.000; qris · 205.000; NULL · 18.000 |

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

## Yang belum ditulis

Petunjuk tiap soal, kalimat setelah jawaban benar, catatan ringkas, dan kalimat layar selesai ditulis
setelah susunan ini disetujui.

## Hasil uji

Semua solusi dinilai benar, isi awal editor belum benar, dan semua kesalahan yang dipancing ditolak.
Ini baru diuji pada data yang terlihat. Data tersembunyi belum dibuat, dan harus menolak jawaban yang
cocok karena kebetulan. Contohnya di 5.7 Soal 2: `ORDER BY kategori` saja sudah cocok dengan data di atas.

## Yang harus dibuat di aplikasi

- **HAVING.** Mesin sudah bisa menilainya, tetapi animasinya belum ada. Query lain di dokumen
  ini sudah bisa dibaca langkah demi langkah oleh mesin.
- **Panggung nampan.** Panggung "Hasilmu" sekarang hanya mengenal satu tabel yang disaring.
- **Tujuh "coba sendiri"** yang baru, satu untuk tiap pelajaran.
- **Penjelasan pesan error** dalam bahasa Indonesia, terutama kolom yang lupa dikelompokkan.
- **Data awal baru** dan data tersembunyinya.
- **Peta delapan pulau.** Bab "Menyaring baris" punya tujuh.
- **Angka rata-rata** tanpa ROUND, yang dari database datang dengan banyak nol di belakang koma.
