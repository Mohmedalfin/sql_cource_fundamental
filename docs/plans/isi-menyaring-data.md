# Isi bab "Menyaring baris"

Draf untuk direview, 29 Des 2026. Belum ada yang masuk ke aplikasi.

Bab ini satu kartu di beranda, dan di dalamnya ada tujuh pelajaran. Pelajaran 3.1 sampai
3.6 masing-masing punya materi enam bagian dan enam soal. Pelajaran 3.7 hanya berisi
soal, dengan satu halaman pembuka.

| Pelajaran | Yang dipelajari | Jebakan utamanya |
|---|---|---|
| 3.1 SELECT dan FROM | Memilih tabel dan kolom | Lupa koma |
| 3.2 WHERE dan pembanding | Satu syarat | Nilai batas, huruf besar |
| 3.3 AND, OR, dan NOT | Beberapa syarat | AND dikerjakan sebelum OR |
| 3.4 BETWEEN dan IN | Rentang dan daftar | Batas terbalik |
| 3.5 LIKE | Pola teks | Pola dengan tanda = |
| 3.6 NULL | Data yang belum diisi | = NULL, dan baris yang hilang diam-diam |
| 3.7 Tantangan akhir | Memilih perintah sendiri | Semua di atas |

Jenis soal di 3.1 sampai 3.6 selalu sama: dua melengkapi, dua menulis dari kosong, satu
memperbaiki query yang salah, dan satu tantangan. Mulai 3.2, tantangannya memakai
pelajaran sebelumnya.

Semua hasil di dokumen ini keluar dari mesin, bukan ditulis dengan tangan.

## Data yang dipakai

Enam menu terlalu sedikit untuk melatih `LIKE` dan `IN`. Bab ini memakai data yang sama
dengan sekarang, ditambah baris yang bertanda **baru**. Bab lain tetap memakai data lama.

| id | menu | kategori | harga | |
|---|---|---|---|---|
| 1 | Kopi Susu | kopi | 20.000 | |
| 2 | Matcha | non-kopi | 30.000 | |
| 3 | Croissant | makanan | 25.000 | |
| 4 | Americano | kopi | 15.000 | |
| 5 | Kopi Susu Gula Aren | kopi | 23.000 | |
| 6 | Teh Melati | non-kopi | 12.000 | |
| 7 | Es Kopi Hitam | kopi | 18.000 | **baru**, kata Kopi di tengah |
| 8 | Roti Bakar | makanan | 18.000 | **baru** |
| 9 | Donat Kopi | makanan | 14.000 | **baru**, bernama Kopi tetapi makanan |
| 10 | Teh Susu | non-kopi | 16.000 | **baru** |

| id | pelanggan | kota | |
|---|---|---|---|
| 1 | Ayu | Sleman | |
| 2 | Bima | Sleman | |
| 3 | Citra | Bantul | |
| 4 | Dimas | NULL | |
| 5 | Eka | Yogyakarta | |
| 6 | Dimaz | Bantul | **baru**, mirip Dimas |
| 7 | Dimas Aji | Sleman | **baru**, mirip Dimas |
| 8 | Fitri | NULL | **baru** |

| pesanan | pelanggan | tanggal | total | |
|---|---|---|---|---|
| 1 | Ayu | 2026-12-01 | 75.000 | |
| 2 | Bima | 2026-12-01 | 40.000 | |
| 3 | Citra | 2026-12-02 | 30.000 | |
| 4 | Ayu | 2026-12-03 | 15.000 | **baru** |
| 5 | Eka | 2026-12-05 | 55.000 | **baru** |
| 6 | Dimaz | 2026-12-07 | 40.000 | **baru** |
| 7 | Citra | 2026-12-08 | 90.000 | **baru** |
| 8 | Dimas Aji | 2026-12-10 | 23.000 | **baru** |

## 3.1 SELECT dan FROM

**Gagasan:** `FROM` memilih tabelnya, `SELECT` memilih kolomnya. Jumlah barisnya tidak berubah.

### Materi

**1. Permintaan.** Pemilik kedai mau mencetak papan menu. Tabel menu punya empat kolom, tetapi papannya hanya butuh nama dan harga.

**2. Cara kerjanya.** Contoh yang bergerak:

```sql
SELECT nama, harga
FROM menu
```

1. `FROM menu`: Semua baris di tabel menu datang, lengkap dengan keempat kolomnya.
2. `SELECT nama, harga`: Kolom id dan kategori dilepas. Barisnya masih sepuluh.

Hasil: 10 baris, kolom nama, harga.

**3. Aturan menulisnya.**

**Beberapa kolom.** Pisahkan nama kolom dengan koma. Setelah kolom terakhir tidak ada koma.

```sql
SELECT nama, kategori
FROM menu
```

Hasil: 10 baris, kolom nama, kategori.

**Urutan kolom.** Hasilnya mengikuti urutan yang kamu tulis, bukan urutan di tabel.

```sql
SELECT harga, nama
FROM menu
```

Hasil: 10 baris, kolom harga, nama.

**Semua kolom.** Tanda * berarti semua kolom. Cocok untuk mengintip isi tabel. Untuk laporan, sebut kolomnya satu per satu.

```sql
SELECT *
FROM pelanggan
```

Hasil: 8 baris: Ayu, Bima, Citra, Dimas, Eka, Dimaz, Dimas Aji, Fitri.

**Nama baru dengan AS.** AS mengganti judul kolom di hasil. Tabel aslinya tidak berubah.

```sql
SELECT nama AS menu, harga
FROM menu
```

Hasil: 10 baris, kolom menu, harga.

**Kolom yang dihitung.** Kolom angka bisa dihitung. Beri nama dengan AS supaya judulnya jelas.

```sql
SELECT nama, harga * 2 AS harga_dua
FROM menu
```

Hasil: 10 baris, kolom nama, harga_dua.

**4. Coba sendiri.** Empat tombol: id, nama, kategori, harga. Menekannya menyalakan atau mematikan kolom. Query dan tabelnya ikut berubah, dan urutan kolom mengikuti urutan menekan.

**5. Kelihatannya benar.** Query ini jalan tanpa pesan error, tetapi harganya hilang.

```sql
SELECT nama harga
FROM menu
```

Hasil: 10 baris, kolom harga. Komanya lupa ditulis. SQL membaca `harga` sebagai nama baru untuk kolom nama, sama seperti `nama AS harga`. Hasilnya satu kolom berjudul harga yang isinya nama menu.

Yang benar:

```sql
SELECT nama, harga
FROM menu
```

Hasil: 10 baris, kolom nama, harga.

**6. Catatan ringkas.**

- FROM menentukan tabelnya, SELECT menentukan kolomnya.
- Nama kolom dipisah koma. Lupa koma bisa mengubah judul kolom tanpa pesan error.
- Tanda * untuk mengintip, nama kolom untuk laporan.

### Soal

#### Soal 1. Papan menu (Lengkapi)

Papan menu di depan kedai butuh nama, kategori, dan harga. Lengkapi query-nya.

Isi awal editor:

```sql
SELECT nama, harga
FROM menu
```

Jawaban:

```sql
SELECT nama, kategori, harga
FROM menu
```

Hasil: 10 baris, kolom nama, kategori, harga.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `SELECT nama, kategori harga FROM menu` | Kolomnya beda, yang muncul: nama, harga |

- **Petunjuk:** (1) Kolom baru ditulis di antara nama dan harga. (2) Tiap kolom dipisah koma.
- **Setelah benar:** Kamu menambah satu kolom, dan jumlah barisnya tetap sepuluh.

#### Soal 2. Kota dulu (Lengkapi)

Kurir mau daftar pelanggan dengan kota di kolom pertama, lalu namanya. Ubah urutannya.

Isi awal editor:

```sql
SELECT nama, kota
FROM pelanggan
```

Jawaban:

```sql
SELECT kota, nama
FROM pelanggan
```

Hasil: 8 baris: Ayu, Bima, Citra, Dimas, Eka, Dimaz, Dimas Aji, Fitri.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `SELECT nama, kota FROM pelanggan` | Barisnya benar, urutan kolomnya terbalik |

- **Petunjuk:** (1) Urutan kolom di hasil mengikuti urutan setelah SELECT.
- **Setelah benar:** Urutan kolom kamu yang menentukan, bukan tabelnya.

#### Soal 3. Intip pesanan (Tulis sendiri)

Kamu belum pernah melihat tabel pesanan. Tampilkan semua kolomnya.

Jawaban:

```sql
SELECT *
FROM pesanan
```

Hasil: 8 baris: pesanan 1, 2, 3, 4, 5, 6, 7, 8.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `SELECT id, tanggal, total FROM pesanan` | Kolomnya beda, yang muncul: id, tanggal, total |

- **Petunjuk:** (1) Ada satu tanda yang berarti semua kolom. (2) Tandanya *, ditulis setelah SELECT.
- **Setelah benar:** Dengan * kamu bisa mengenal tabel yang belum pernah dibuka.

#### Soal 4. Rekap kasir (Tulis sendiri)

Kasir hanya butuh tanggal dan total dari setiap pesanan.

Jawaban:

```sql
SELECT tanggal, total
FROM pesanan
```

Hasil: 8 baris, kolom tanggal, total.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `SELECT tanggal, total FROM menu` | Pesan error: `column "tanggal" does not exist` |

- **Petunjuk:** (1) Cari dulu tabel yang punya kolom tanggal. (2) Tabelnya pesanan.
- **Setelah benar:** Kolom hanya bisa diambil dari tabel yang memang memilikinya.

#### Soal 5. Kolom yang hilang (Perbaiki)

Laporan ini seharusnya punya dua kolom, nama dan kategori. Yang muncul hanya satu. Perbaiki.

Isi awal editor:

```sql
SELECT nama kategori
FROM menu
```

Jawaban:

```sql
SELECT nama, kategori
FROM menu
```

Hasil: 10 baris, kolom nama, kategori.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `SELECT nama AS kategori FROM menu` | Kolomnya beda, yang muncul: kategori |

- **Petunjuk:** (1) Baca judul kolomnya, lalu lihat isinya. Cocok? (2) Ada satu tanda yang hilang di antara dua nama kolom.
- **Setelah benar:** Satu koma membedakan dua kolom dengan satu kolom yang berganti nama.

#### Soal 6. Harga ojek online (Tantangan)

Di aplikasi ojek online, setiap menu lebih mahal 2.000. Tampilkan nama, harga, dan harga barunya dengan judul harga_online.

Jawaban:

```sql
SELECT nama, harga, harga + 2000 AS harga_online
FROM menu
```

Hasil: 10 baris, kolom nama, harga, harga_online.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `SELECT nama, harga, harga + 2000 FROM menu` | Kolomnya beda, yang muncul: nama, harga, kolom tanpa judul |
| `SELECT nama, harga, harga AS harga_online FROM menu` | Kolomnya ada, tetapi isinya belum ditambah |

- **Petunjuk:** (1) Kolom angka bisa langsung ditambah, misalnya harga + 500. (2) Beri judul dengan AS harga_online.
- **Setelah benar:** Kolom di hasil boleh berupa hitungan, dan tabel menunya tidak ikut berubah.

**Layar selesai:** Sekarang kamu bisa mengambil kolom yang kamu butuhkan.

## 3.2 WHERE dan pembanding

**Gagasan:** Setiap baris diuji satu per satu. Yang tidak cocok terbuang dari hasil.

### Materi

**1. Permintaan.** Barista mau daftar minuman kopi saja. Sepuluh baris terlalu banyak, jadi yang bukan kopi harus disaring.

**2. Cara kerjanya.** Contoh yang bergerak:

```sql
SELECT nama, harga
FROM menu
WHERE kategori = 'kopi'
```

1. `FROM menu`: Sepuluh baris datang dulu. Belum ada yang dibuang.
2. `WHERE kategori = 'kopi'`: Empat baris lolos, enam terbuang ke kolam.
3. `SELECT nama, harga`: Tinggal kolom nama dan harga. Kategori tetap bisa dipakai menyaring walau tidak ditampilkan.

Hasil: 4 baris: Kopi Susu, Americano, Kopi Susu Gula Aren, Es Kopi Hitam.

**3. Aturan menulisnya.**

**Sama dan tidak sama.** Tanda = untuk sama, != untuk tidak sama. Tanda <> artinya sama dengan !=.

```sql
SELECT nama, kategori
FROM menu
WHERE kategori != 'kopi'
```

Hasil: 6 baris: Matcha, Croissant, Teh Melati, Roti Bakar, Donat Kopi, Teh Susu.

**Lebih dan kurang.** Tanda > dan < tidak mengikutkan angka batasnya.

```sql
SELECT nama, harga
FROM menu
WHERE harga > 20000
```

Hasil: 3 baris: Matcha, Croissant, Kopi Susu Gula Aren.

**Batasnya ikut.** Tanda >= dan <= mengikutkan angka batasnya. “Ke atas” dan “paling banyak” biasanya berarti tanda ini.

```sql
SELECT nama, harga
FROM menu
WHERE harga >= 20000
```

Hasil: 4 baris: Kopi Susu, Matcha, Croissant, Kopi Susu Gula Aren.

**Menulis nilai.** Teks dan tanggal dijepit petik tunggal. Angka ditulis langsung, tanpa petik dan tanpa titik ribuan.

```sql
SELECT id, total
FROM pesanan
WHERE tanggal = '2026-12-01'
```

Hasil: 2 baris: pesanan 1, 2.

**4. Coba sendiri.** Bagian “Ganti tandanya” yang sudah ada: enam tombol tanda dengan batas 20.000, dan baris yang ikut langsung berubah.

**5. Kelihatannya benar.** Etalase makanan kosong, padahal ada tiga makanan di tabel.

```sql
SELECT nama, harga
FROM menu
WHERE kategori = 'Makanan'
```

Hasil: 0 baris. Di tabel tertulis `makanan` dengan huruf kecil. Di PostgreSQL, huruf besar dan kecil di dalam teks dianggap berbeda. Perintah SQL sendiri bebas, jadi `where` dan `WHERE` sama saja.

Yang benar:

```sql
SELECT nama, harga
FROM menu
WHERE kategori = 'makanan'
```

Hasil: 3 baris: Croissant, Roti Bakar, Donat Kopi.

**6. Catatan ringkas.**

- WHERE menguji setiap baris. Yang terbuang tetap ada di tabelnya.
- Tanda >= dan <= mengikutkan angka batasnya. Tanda > dan < tidak.
- Teks dan tanggal pakai petik tunggal, dan huruf besar kecilnya harus sama.

### Soal

#### Soal 1. Menu untuk promo (Lengkapi)

Kedai Senja mau membuat promo untuk menu yang harganya 15.000 ke atas. Menu mana saja yang ikut?

Isi awal editor:

```sql
SELECT nama, harga
FROM menu
```

Jawaban:

```sql
SELECT nama, harga
FROM menu
WHERE harga >= 15000
```

Hasil: 8 baris: Kopi Susu, Matcha, Croissant, Americano, Kopi Susu Gula Aren, Es Kopi Hitam, Roti Bakar, Teh Susu.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE harga > 15000` | Americano hilang |

- **Petunjuk:** (1) Pakai WHERE untuk membuang baris yang tidak diminta. (2) “15.000 ke atas” berarti harga 15.000 juga ikut.
- **Setelah benar:** Harga yang tepat 15.000 juga ikut, dan itu bedanya >= dengan >.

#### Soal 2. Menu hemat (Lengkapi)

Pemilik kedai mau memasang papan menu hemat. Isinya semua menu yang harganya di bawah 20.000.

Isi awal editor:

```sql
SELECT nama, harga
FROM menu
```

Jawaban:

```sql
SELECT nama, harga
FROM menu
WHERE harga < 20000
```

Hasil: 6 baris: Americano, Teh Melati, Es Kopi Hitam, Roti Bakar, Donat Kopi, Teh Susu.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE harga <= 20000` | Kopi Susu ikut lolos |

- **Petunjuk:** (1) Cari menu yang harganya tepat 20.000. Apakah itu termasuk “di bawah 20.000”? (2) Tanda < berarti kurang dari, dan angka batasnya tidak ikut.
- **Setelah benar:** Kopi Susu harganya tepat 20.000, jadi tidak ikut.

#### Soal 3. Selain kopi (Tulis sendiri)

Ada pelanggan yang tidak minum kopi. Tampilkan nama dan kategori semua menu yang kategorinya bukan kopi.

Jawaban:

```sql
SELECT nama, kategori
FROM menu
WHERE kategori != 'kopi'
```

Hasil: 6 baris: Matcha, Croissant, Teh Melati, Roti Bakar, Donat Kopi, Teh Susu.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE kategori = 'non-kopi'` | Croissant, Roti Bakar, Donat Kopi hilang |

- **Petunjuk:** (1) Selain kopi, ada berapa kategori di tabel menu? (2) Tanda != berarti tidak sama dengan.
- **Setelah benar:** Makanan juga bukan kopi. Tanda != mengambil semua kategori lain, tidak hanya non-kopi.

#### Soal 4. Pesanan kecil (Tulis sendiri)

Pemilik kedai mau melihat nomor dan total pesanan yang totalnya 40.000 ke bawah.

Jawaban:

```sql
SELECT id, total
FROM pesanan
WHERE total <= 40000
```

Hasil: 5 baris: pesanan 2, 3, 4, 6, 8.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE total < 40000` | pesanan 2, pesanan 6 hilang |

- **Petunjuk:** (1) Kali ini datanya ada di tabel pesanan. (2) “40.000 ke bawah” berarti 40.000 juga ikut.
- **Setelah benar:** Kata “ke bawah” mengikutkan angka batasnya, sama seperti “ke atas” di Soal 1.

#### Soal 5. Etalase kosong (Perbaiki)

Query ini seharusnya menampilkan minuman non-kopi, tetapi hasilnya kosong. Perbaiki.

Isi awal editor:

```sql
SELECT nama, harga
FROM menu
WHERE kategori = 'Non-Kopi'
```

Jawaban:

```sql
SELECT nama, harga
FROM menu
WHERE kategori = 'non-kopi'
```

Hasil: 3 baris: Matcha, Teh Melati, Teh Susu.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE kategori = 'non kopi'` | 0 baris, Matcha, Teh Melati, Teh Susu hilang |

- **Petunjuk:** (1) Bandingkan tulisanmu dengan isi kolom kategori, huruf demi huruf.
- **Setelah benar:** Kalau hasilnya kosong, cek dulu ejaan dan huruf besarnya.

#### Soal 6. Kurir ke Bantul (Tantangan)

Kurir mau berangkat ke Bantul dan hanya butuh nama pelanggannya, tanpa kolom kota.

Jawaban:

```sql
SELECT nama
FROM pelanggan
WHERE kota = 'Bantul'
```

Hasil: 2 baris: Citra, Dimaz.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE kota = Bantul` | Pesan error: `column "bantul" does not exist` |
| `SELECT nama, kota FROM pelanggan WHERE kota = 'Bantul'` | Kolomnya beda, yang muncul: nama, kota |

- **Petunjuk:** (1) Kolom di WHERE tidak harus ditampilkan di SELECT. (2) Bantul adalah teks, jadi pakai petik tunggal.
- **Setelah benar:** Kamu menyaring dengan kolom yang tidak ikut ditampilkan.

**Layar selesai:** Sekarang kamu bisa menyaring baris.

## 3.3 AND, OR, dan NOT

**Gagasan:** Beberapa syarat bisa digabung. `AND` butuh semuanya cocok, `OR` cukup salah satu, `NOT` membalik jawabannya.

### Materi

**1. Permintaan.** Mahasiswa sering bertanya, “Ada kopi yang di bawah 20.000?” Pertanyaan itu punya dua syarat sekaligus.

**2. Cara kerjanya.** Contoh yang bergerak:

```sql
SELECT nama, harga
FROM menu
WHERE kategori = 'kopi' AND harga < 20000
```

1. `FROM menu`: Sepuluh baris datang.
2. `WHERE … AND …`: Tiap baris menjawab dua pertanyaan. Hanya yang dua-duanya cocok yang lolos.
3. `SELECT nama, harga`: Tersisa dua kopi.

Hasil: 2 baris: Americano, Es Kopi Hitam.

**3. Aturan menulisnya.**

**AND, semua harus cocok.** Syarat tambahan dengan AND hanya bisa mengurangi baris, tidak pernah menambah.

```sql
SELECT nama, harga
FROM menu
WHERE kategori = 'makanan' AND harga < 20000
```

Hasil: 2 baris: Roti Bakar, Donat Kopi.

**OR, cukup salah satu.** Tulis syaratnya lengkap di kedua sisi. `kategori = 'kopi' OR 'makanan'` ditolak.

```sql
SELECT nama, kategori
FROM menu
WHERE kategori = 'kopi' OR kategori = 'makanan'
```

Hasil: 7 baris: Kopi Susu, Croissant, Americano, Kopi Susu Gula Aren, Es Kopi Hitam, Roti Bakar, Donat Kopi.

**NOT, dibalik.** Yang tadinya lolos jadi terbuang, dan sebaliknya.

```sql
SELECT nama, kategori
FROM menu
WHERE NOT kategori = 'kopi'
```

Hasil: 6 baris: Matcha, Croissant, Teh Melati, Roti Bakar, Donat Kopi, Teh Susu.

**Tanda kurung.** Isi kurung dikerjakan lebih dulu. Tanpa kurung, urutannya NOT, AND, lalu OR.

```sql
SELECT nama, harga
FROM menu
WHERE NOT (kategori = 'kopi' OR harga > 20000)
```

Hasil: 4 baris: Teh Melati, Roti Bakar, Donat Kopi, Teh Susu.

**4. Coba sendiri.** Dua syarat, “kopi” dan “di bawah 20.000”, dengan tombol AND, OR, dan NOT. Sepuluh baris berpindah antara yang ikut dan yang terbuang, dan tiap baris menunjukkan jawaban untuk masing-masing syarat.

**5. Kelihatannya benar.** Pemilik minta kopi atau makanan yang harganya di atas 20.000. Kenapa Americano yang 15.000 ikut?

```sql
SELECT nama, harga
FROM menu
WHERE kategori = 'kopi' OR kategori = 'makanan' AND harga > 20000
```

Hasil: 5 baris: Kopi Susu, Croissant, Americano, Kopi Susu Gula Aren, Es Kopi Hitam. `AND` dikerjakan sebelum `OR`. Jadi syarat harga hanya berlaku untuk makanan, dan semua kopi lolos berapa pun harganya.

Yang benar:

```sql
SELECT nama, harga
FROM menu
WHERE (kategori = 'kopi' OR kategori = 'makanan') AND harga > 20000
```

Hasil: 2 baris: Croissant, Kopi Susu Gula Aren.

**6. Catatan ringkas.**

- AND butuh semua syarat cocok, OR cukup salah satu.
- Tulis syarat lengkap di kedua sisi OR.
- Kalau AND dan OR dipakai bersama, pakai tanda kurung.

### Soal

#### Soal 1. Makanan ringan (Lengkapi)

Tampilkan makanan yang harganya 18.000 ke bawah. Syarat pertamanya sudah ditulis.

Isi awal editor:

```sql
SELECT nama, harga
FROM menu
WHERE kategori = 'makanan'
```

Jawaban:

```sql
SELECT nama, harga
FROM menu
WHERE kategori = 'makanan' AND harga <= 18000
```

Hasil: 2 baris: Roti Bakar, Donat Kopi.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE kategori = 'makanan' OR harga <= 18000` | Croissant, Americano, Teh Melati, Es Kopi Hitam, Teh Susu ikut lolos |
| `WHERE kategori = 'makanan' AND harga < 18000` | Roti Bakar hilang |

- **Petunjuk:** (1) Barisnya harus memenuhi dua syarat sekaligus. (2) “18.000 ke bawah” mengikutkan 18.000.
- **Setelah benar:** Dengan AND, baris yang gagal di satu syarat saja sudah terbuang.

#### Soal 2. Dua kota (Lengkapi)

Promo gratis antar berlaku untuk pelanggan di Sleman atau Yogyakarta. Lengkapi query-nya.

Isi awal editor:

```sql
SELECT nama, kota
FROM pelanggan
WHERE kota = 'Sleman'
```

Jawaban:

```sql
SELECT nama, kota
FROM pelanggan
WHERE kota = 'Sleman' OR kota = 'Yogyakarta'
```

Hasil: 4 baris: Ayu, Bima, Eka, Dimas Aji.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE kota = 'Sleman' AND kota = 'Yogyakarta'` | 0 baris, Ayu, Bima, Eka, Dimas Aji hilang |
| `WHERE kota = 'Sleman' OR 'Yogyakarta'` | Pesan error: `invalid input syntax for type boolean: "Yogyakarta"` |

- **Petunjuk:** (1) Bisakah satu orang tinggal di dua kota di tabel ini? (2) Tulis kota = lagi di sisi kanan OR.
- **Setelah benar:** Satu baris hanya punya satu kota, jadi AND tidak akan pernah cocok.

#### Soal 3. Minuman murah (Tulis sendiri)

Tampilkan nama dan harga minuman yang harganya 16.000 ke bawah. Minuman berarti semua menu selain makanan.

Jawaban:

```sql
SELECT nama, harga
FROM menu
WHERE kategori != 'makanan' AND harga <= 16000
```

Hasil: 3 baris: Americano, Teh Melati, Teh Susu.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE harga <= 16000` | Donat Kopi ikut lolos |

- **Petunjuk:** (1) Ada dua syarat: soal kategori dan soal harga. (2) “Selain makanan” bisa ditulis dengan != atau NOT.
- **Setelah benar:** Donat Kopi memang murah, tetapi bukan minuman.

#### Soal 4. Pesanan untuk dicek (Tulis sendiri)

Tampilkan nomor, tanggal, dan total pesanan yang dibuat tanggal 1 Desember 2026, atau yang totalnya 75.000 ke atas.

Jawaban:

```sql
SELECT id, tanggal, total
FROM pesanan
WHERE tanggal = '2026-12-01' OR total >= 75000
```

Hasil: 3 baris: pesanan 1, 2, 7.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE tanggal = '2026-12-01' AND total >= 75000` | pesanan 2, pesanan 7 hilang |

- **Petunjuk:** (1) Cukup salah satu syarat yang cocok. (2) Tanggal ditulis '2026-12-01', dengan petik tunggal.
- **Setelah benar:** Pesanan 1 memenuhi dua syarat, tetapi tetap muncul satu kali.

#### Soal 5. Terlalu banyak yang lolos (Perbaiki)

Pemilik minta kopi atau non-kopi yang harganya di bawah 16.000. Query ini meloloskan terlalu banyak menu. Perbaiki.

Isi awal editor:

```sql
SELECT nama, harga
FROM menu
WHERE kategori = 'kopi' OR kategori = 'non-kopi' AND harga < 16000
```

Jawaban:

```sql
SELECT nama, harga
FROM menu
WHERE (kategori = 'kopi' OR kategori = 'non-kopi') AND harga < 16000
```

Hasil: 2 baris: Americano, Teh Melati.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE kategori = 'kopi' OR (kategori = 'non-kopi' AND harga < 16000)` | Kopi Susu, Kopi Susu Gula Aren, Es Kopi Hitam ikut lolos |

- **Petunjuk:** (1) Syarat harga seharusnya berlaku untuk kedua kategori. (2) Beri tanda kurung di bagian yang harus dikerjakan lebih dulu.
- **Setelah benar:** Tanda kurung membuat syarat harga berlaku untuk semua minuman.

#### Soal 6. Kecuali kopi mahal (Tantangan)

Diskon berlaku untuk semua menu, kecuali kopi yang harganya di atas 20.000. Tampilkan nama dan harga menu yang dapat diskon.

Jawaban:

```sql
SELECT nama, harga
FROM menu
WHERE NOT (kategori = 'kopi' AND harga > 20000)
```

Hasil: 9 baris: Kopi Susu, Matcha, Croissant, Americano, Teh Melati, Es Kopi Hitam, Roti Bakar, Donat Kopi, Teh Susu.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE NOT kategori = 'kopi' AND harga > 20000` | Kopi Susu, Americano, Teh Melati, Es Kopi Hitam, Roti Bakar, Donat Kopi, Teh Susu hilang |
| `WHERE kategori != 'kopi' AND harga <= 20000` | Kopi Susu, Matcha, Croissant, Americano, Es Kopi Hitam hilang |

- **Petunjuk:** (1) Tulis dulu syarat untuk menu yang dikecualikan. (2) Bungkus syarat itu dengan tanda kurung, lalu beri NOT di depannya.
- **Setelah benar:** Hanya Kopi Susu Gula Aren yang tidak dapat diskon.

**Layar selesai:** Sekarang kamu bisa menggabungkan beberapa syarat.

## 3.4 BETWEEN dan IN

**Gagasan:** `BETWEEN` untuk rentang, `IN` untuk daftar. Keduanya menyingkat syarat yang sudah kamu kenal.

### Materi

**1. Permintaan.** Papan “menu tengah” berisi menu dari 15.000 sampai 20.000. Dengan dua pembanding bisa, tetapi ada cara yang lebih singkat.

**2. Cara kerjanya.** Contoh yang bergerak:

```sql
SELECT nama, harga
FROM menu
WHERE harga BETWEEN 15000 AND 20000
```

1. `FROM menu`: Sepuluh baris datang.
2. `WHERE harga BETWEEN …`: Lima baris ada di dalam rentang. Americano 15.000 dan Kopi Susu 20.000 ikut, karena kedua batasnya dihitung.
3. `SELECT nama, harga`: Tersisa nama dan harga.

Hasil: 5 baris: Kopi Susu, Americano, Es Kopi Hitam, Roti Bakar, Teh Susu.

**3. Aturan menulisnya.**

**BETWEEN, kedua batas ikut.** Sama dengan `harga >= 15000 AND harga <= 20000`.

```sql
SELECT nama, harga
FROM menu
WHERE harga BETWEEN 15000 AND 20000
```

Hasil: 5 baris: Kopi Susu, Americano, Es Kopi Hitam, Roti Bakar, Teh Susu.

**Rentang tanggal.** Tanggal awal dan akhir ikut. Tulis tahun, bulan, lalu hari.

```sql
SELECT id, tanggal
FROM pesanan
WHERE tanggal BETWEEN '2026-12-02' AND '2026-12-05'
```

Hasil: 3 baris: pesanan 3, 4, 5.

**IN, daftar pilihan.** Sama dengan dua syarat `kota =` yang digabung OR. Tiap teks punya petiknya sendiri.

```sql
SELECT nama, kota
FROM pelanggan
WHERE kota IN ('Sleman', 'Bantul')
```

Hasil: 5 baris: Ayu, Bima, Citra, Dimaz, Dimas Aji.

**Kebalikannya.** NOT BETWEEN mengambil yang di luar rentang, NOT IN yang di luar daftar.

```sql
SELECT nama, harga
FROM menu
WHERE harga NOT BETWEEN 15000 AND 20000
```

Hasil: 5 baris: Matcha, Croissant, Kopi Susu Gula Aren, Teh Melati, Donat Kopi.

**4. Coba sendiri.** Garis harga dari 10.000 sampai 30.000 dengan dua batas yang bisa digeser, juga dengan tombol panah. Menu di dalam rentang ikut menyala. Kalau batasnya terbalik, tidak ada yang menyala.

**5. Kelihatannya benar.** Rentangnya terlihat benar, tetapi hasilnya nol baris.

```sql
SELECT nama, harga
FROM menu
WHERE harga BETWEEN 20000 AND 15000
```

Hasil: 0 baris. Angka kecil harus ditulis lebih dulu. Query ini mencari harga yang paling sedikit 20.000 dan sekaligus paling banyak 15.000, dan itu tidak mungkin.

Yang benar:

```sql
SELECT nama, harga
FROM menu
WHERE harga BETWEEN 15000 AND 20000
```

Hasil: 5 baris: Kopi Susu, Americano, Es Kopi Hitam, Roti Bakar, Teh Susu.

**6. Catatan ringkas.**

- BETWEEN mengikutkan kedua batasnya, dan angka kecil ditulis lebih dulu.
- IN menggantikan banyak OR untuk kolom yang sama.
- Untuk “di antara, tidak termasuk batasnya”, pakai > dan <.

### Soal

#### Soal 1. Paket hadiah (Lengkapi)

Paket hadiah berisi menu dengan harga 18.000 sampai 25.000. Menu mana saja yang bisa masuk?

Isi awal editor:

```sql
SELECT nama, harga
FROM menu
```

Jawaban:

```sql
SELECT nama, harga
FROM menu
WHERE harga BETWEEN 18000 AND 25000
```

Hasil: 5 baris: Kopi Susu, Croissant, Kopi Susu Gula Aren, Es Kopi Hitam, Roti Bakar.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE harga > 18000 AND harga < 25000` | Croissant, Es Kopi Hitam, Roti Bakar hilang |
| `WHERE harga BETWEEN 25000 AND 18000` | 0 baris, Kopi Susu, Croissant, Kopi Susu Gula Aren, Es Kopi Hitam, Roti Bakar hilang |

- **Petunjuk:** (1) Kata “sampai” mengikutkan kedua batasnya. (2) Tulis BETWEEN, angka kecil, AND, lalu angka besar.
- **Setelah benar:** Harga yang tepat 18.000 dan 25.000 juga masuk.

#### Soal 2. Rute kurir (Lengkapi)

Kurir hari ini mengantar ke Bantul dan Yogyakarta. Siapa saja pelanggannya?

Isi awal editor:

```sql
SELECT nama, kota
FROM pelanggan
```

Jawaban:

```sql
SELECT nama, kota
FROM pelanggan
WHERE kota IN ('Bantul', 'Yogyakarta')
```

Hasil: 3 baris: Citra, Eka, Dimaz.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE kota IN ('Bantul, Yogyakarta')` | 0 baris, Citra, Eka, Dimaz hilang |

- **Petunjuk:** (1) Daftarnya ditulis di dalam kurung. (2) Setiap kota punya petik sendiri, dan dipisah koma.
- **Setelah benar:** Dua kota berarti dua teks, jadi petiknya dua pasang.

#### Soal 3. Minggu pertama (Tulis sendiri)

Tampilkan nomor, tanggal, dan total pesanan dari 1 sampai 7 Desember 2026.

Jawaban:

```sql
SELECT id, tanggal, total
FROM pesanan
WHERE tanggal BETWEEN '2026-12-01' AND '2026-12-07'
```

Hasil: 6 baris: pesanan 1, 2, 3, 4, 5, 6.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE tanggal > '2026-12-01' AND tanggal < '2026-12-07'` | pesanan 1, pesanan 2, pesanan 6 hilang |

- **Petunjuk:** (1) Tanggal juga punya rentang, sama seperti harga. (2) Tulis tanggalnya seperti '2026-12-01'.
- **Setelah benar:** Pesanan tanggal 1 dan tanggal 7 sama-sama ikut.

#### Soal 4. Pemenang undian (Tulis sendiri)

Pelanggan nomor 1, 3, dan 5 menang undian. Tampilkan nomor dan namanya.

Jawaban:

```sql
SELECT id, nama
FROM pelanggan
WHERE id IN (1, 3, 5)
```

Hasil: 3 baris: Ayu, Citra, Eka.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE id BETWEEN 1 AND 5` | Bima, Dimas ikut lolos |

- **Petunjuk:** (1) Nomor 2 dan 4 tidak menang. Ini rentang atau daftar? (2) Nomor adalah angka, jadi tanpa petik.
- **Setelah benar:** IN untuk nilai tertentu, BETWEEN untuk semua yang ada di antaranya.

#### Soal 5. Rentang yang kosong (Perbaiki)

Query ini mencari pesanan dengan total 30.000 sampai 60.000, tetapi hasilnya kosong. Perbaiki.

Isi awal editor:

```sql
SELECT id, tanggal, total
FROM pesanan
WHERE total BETWEEN 60000 AND 30000
```

Jawaban:

```sql
SELECT id, tanggal, total
FROM pesanan
WHERE total BETWEEN 30000 AND 60000
```

Hasil: 4 baris: pesanan 2, 3, 5, 6.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE total > 30000 AND total < 60000` | pesanan 3 hilang |

- **Petunjuk:** (1) Perhatikan urutan kedua angkanya.
- **Setelah benar:** BETWEEN tidak membalik batasnya untukmu, dan tidak memberi pesan error.

#### Soal 6. Di luar kelas tengah (Tantangan)

Tampilkan nama dan harga minuman kopi dan non-kopi yang harganya di luar rentang 15.000 sampai 20.000.

Jawaban:

```sql
SELECT nama, harga
FROM menu
WHERE kategori IN ('kopi', 'non-kopi') AND harga NOT BETWEEN 15000 AND 20000
```

Hasil: 3 baris: Matcha, Kopi Susu Gula Aren, Teh Melati.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE kategori IN ('kopi', 'non-kopi') AND harga < 15000 AND harga > 20000` | 0 baris, Matcha, Kopi Susu Gula Aren, Teh Melati hilang |
| `WHERE harga NOT BETWEEN 15000 AND 20000` | Croissant, Donat Kopi ikut lolos |

- **Petunjuk:** (1) Ada dua syarat: daftar kategori, dan rentang harga yang dibalik. (2) Gabungkan IN dan NOT BETWEEN dengan AND.
- **Setelah benar:** Kamu menggabungkan daftar, rentang, dan AND dalam satu query.

**Layar selesai:** Sekarang kamu bisa menyaring dengan rentang dan daftar.

## 3.5 LIKE

**Gagasan:** `LIKE` mencocokkan pola, bukan teks yang persis sama. `%` berarti apa saja, `_` berarti tepat satu huruf.

### Materi

**1. Permintaan.** Pelanggan bertanya, “Ada menu apa saja yang namanya diawali Kopi?” Tanda = tidak bisa menjawabnya, karena ia mencari teks yang persis sama.

**2. Cara kerjanya.** Contoh yang bergerak:

```sql
SELECT nama, harga
FROM menu
WHERE nama LIKE 'Kopi%'
```

1. `FROM menu`: Sepuluh baris datang.
2. `WHERE nama LIKE 'Kopi%'`: Nama harus dimulai dengan Kopi. Setelah itu boleh apa saja, termasuk tidak ada. Dua baris lolos.
3. `SELECT nama, harga`: Es Kopi Hitam tidak ikut, karena namanya dimulai dengan Es.

Hasil: 2 baris: Kopi Susu, Kopi Susu Gula Aren.

**3. Aturan menulisnya.**

**Diawali.** Tanda % di belakang: awalnya tetap, akhirnya bebas.

```sql
SELECT nama
FROM menu
WHERE nama LIKE 'Teh%'
```

Hasil: 2 baris: Teh Melati, Teh Susu.

**Diakhiri.** Tanda % di depan: awalnya bebas, akhirnya tetap.

```sql
SELECT nama
FROM menu
WHERE nama LIKE '%Kopi'
```

Hasil: 1 baris: Donat Kopi.

**Mengandung.** Tanda % di dua sisi: katanya boleh di mana saja.

```sql
SELECT nama
FROM menu
WHERE nama LIKE '%Kopi%'
```

Hasil: 4 baris: Kopi Susu, Kopi Susu Gula Aren, Es Kopi Hitam, Donat Kopi.

**Tepat satu huruf.** Tanda _ diisi tepat satu huruf, tidak kurang dan tidak lebih.

```sql
SELECT nama
FROM pelanggan
WHERE nama LIKE '_yu'
```

Hasil: 1 baris: Ayu.

**Kebalikannya.** NOT LIKE mengambil yang polanya tidak cocok.

```sql
SELECT nama
FROM menu
WHERE nama NOT LIKE '%Susu%'
```

Hasil: 7 baris: Matcha, Croissant, Americano, Teh Melati, Es Kopi Hitam, Roti Bakar, Donat Kopi.

**Tanpa peduli huruf besar.** LIKE membedakan huruf besar dan kecil. ILIKE tidak. Perintah ini ada di PostgreSQL, tetapi tidak di semua database.

```sql
SELECT nama
FROM menu
WHERE nama ILIKE '%kopi%'
```

Hasil: 4 baris: Kopi Susu, Kopi Susu Gula Aren, Es Kopi Hitam, Donat Kopi.

**4. Coba sendiri.** Pilih kata (Kopi, Susu, Teh) dan letaknya (di awal, di akhir, di mana saja). Polanya tertulis sendiri, dan bagian nama yang cocok disorot di tiap baris.

**5. Kelihatannya benar.** Polanya sudah benar, tetapi tidak ada yang lolos.

```sql
SELECT nama, harga
FROM menu
WHERE nama = '%Kopi%'
```

Hasil: 0 baris. Tanda = tidak mengenal pola. Query ini mencari menu yang namanya benar-benar tertulis %Kopi%, lengkap dengan tanda persennya.

Yang benar:

```sql
SELECT nama, harga
FROM menu
WHERE nama LIKE '%Kopi%'
```

Hasil: 4 baris: Kopi Susu, Kopi Susu Gula Aren, Es Kopi Hitam, Donat Kopi.

**6. Catatan ringkas.**

- Tanda % boleh diisi apa saja, tanda _ tepat satu huruf.
- Pola hanya dikenal LIKE, bukan tanda =.
- LIKE membedakan huruf besar dan kecil.

### Soal

#### Soal 1. Pencinta teh (Lengkapi)

Tampilkan menu yang namanya diawali Teh.

Isi awal editor:

```sql
SELECT nama, harga
FROM menu
```

Jawaban:

```sql
SELECT nama, harga
FROM menu
WHERE nama LIKE 'Teh%'
```

Hasil: 2 baris: Teh Melati, Teh Susu.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE nama LIKE 'teh%'` | 0 baris, Teh Melati, Teh Susu hilang |
| `WHERE nama LIKE 'Teh'` | 0 baris, Teh Melati, Teh Susu hilang |

- **Petunjuk:** (1) Bagian awalnya tetap, sisanya bebas. (2) Taruh tanda % di belakang Teh.
- **Setelah benar:** Tanda % di belakang membuat sisa namanya bebas.

#### Soal 2. Ada susunya (Lengkapi)

Barista kehabisan susu. Tampilkan semua menu yang namanya mengandung kata Susu.

Isi awal editor:

```sql
SELECT nama, harga
FROM menu
```

Jawaban:

```sql
SELECT nama, harga
FROM menu
WHERE nama LIKE '%Susu%'
```

Hasil: 3 baris: Kopi Susu, Kopi Susu Gula Aren, Teh Susu.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE nama LIKE '%Susu'` | Kopi Susu Gula Aren hilang |

- **Petunjuk:** (1) Kata Susu bisa ada di tengah nama. (2) Pakai tanda % di kedua sisi.
- **Setelah benar:** Kopi Susu Gula Aren punya kata Susu di tengah, jadi butuh % di dua sisi.

#### Soal 3. Dimas atau Dimaz (Tulis sendiri)

Tulisan kasir tidak jelas: bisa Dimas, bisa Dimaz. Cari nama dan kota pelanggan yang namanya Dima ditambah satu huruf.

Jawaban:

```sql
SELECT nama, kota
FROM pelanggan
WHERE nama LIKE 'Dima_'
```

Hasil: 2 baris: Dimas, Dimaz.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE nama LIKE 'Dima%'` | Dimas Aji ikut lolos |

- **Petunjuk:** (1) Yang tidak jelas hanya satu huruf terakhir. (2) Pakai tanda _ untuk satu huruf.
- **Setelah benar:** Dimas Aji tidak ikut, karena tanda _ hanya diisi satu huruf.

#### Soal 4. Bebas susu (Tulis sendiri)

Seorang pelanggan alergi susu. Tampilkan nama dan kategori menu yang namanya tidak mengandung kata Susu.

Jawaban:

```sql
SELECT nama, kategori
FROM menu
WHERE nama NOT LIKE '%Susu%'
```

Hasil: 7 baris: Matcha, Croissant, Americano, Teh Melati, Es Kopi Hitam, Roti Bakar, Donat Kopi.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE nama NOT LIKE 'Susu%'` | Kopi Susu, Kopi Susu Gula Aren, Teh Susu ikut lolos |

- **Petunjuk:** (1) Ini kebalikan dari Soal 2. (2) Taruh NOT di depan LIKE.
- **Setelah benar:** Query hanya membaca nama. Croissant mungkin saja mengandung susu, dan tabel ini tidak mencatatnya.

#### Soal 5. Pencarian macet (Perbaiki)

Kotak pencarian menu tidak menemukan apa pun untuk kata Kopi, padahal ada empat menu. Perbaiki.

Isi awal editor:

```sql
SELECT nama, harga
FROM menu
WHERE nama = '%Kopi%'
```

Jawaban:

```sql
SELECT nama, harga
FROM menu
WHERE nama LIKE '%Kopi%'
```

Hasil: 4 baris: Kopi Susu, Kopi Susu Gula Aren, Es Kopi Hitam, Donat Kopi.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE nama LIKE '%kopi%'` | 0 baris, Kopi Susu, Kopi Susu Gula Aren, Es Kopi Hitam, Donat Kopi hilang |
| `WHERE kategori = 'kopi'` | Donat Kopi hilang, dan Americano ikut lolos |

- **Petunjuk:** (1) Tanda persen hanya berarti untuk satu perintah.
- **Setelah benar:** Nama dan kategori berbeda. Donat Kopi ada kata Kopi-nya, tetapi kategorinya makanan.

#### Soal 6. Minuman bernama Kopi (Tantangan)

Tampilkan nama dan harga menu yang namanya mengandung Kopi, bukan makanan, dan harganya 20.000 ke bawah.

Jawaban:

```sql
SELECT nama, harga
FROM menu
WHERE nama LIKE '%Kopi%' AND kategori != 'makanan' AND harga <= 20000
```

Hasil: 2 baris: Kopi Susu, Es Kopi Hitam.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE nama LIKE '%Kopi%' AND harga <= 20000` | Donat Kopi ikut lolos |
| `WHERE kategori = 'kopi' AND harga <= 20000` | Americano ikut lolos |

- **Petunjuk:** (1) Ada tiga syarat. Tulis satu per satu, lalu gabungkan. (2) Ketiganya harus cocok, jadi pakai AND.
- **Setelah benar:** Americano memang kopi, tetapi namanya tidak mengandung kata Kopi.

**Layar selesai:** Sekarang kamu bisa mencari teks dengan pola.

## 3.6 NULL

**Gagasan:** `NULL` berarti nilainya belum diketahui. Kalau dibandingkan dengan apa pun, jawabannya “tidak diketahui”, dan `WHERE` hanya meloloskan yang pasti cocok.

### Materi

**1. Permintaan.** Ada promo untuk pelanggan di luar Sleman. Ada delapan pelanggan, dan tiga di antaranya dari Sleman. Seharusnya sisa lima, tetapi yang muncul hanya tiga.

**2. Cara kerjanya.** Contoh yang bergerak:

```sql
SELECT nama, kota
FROM pelanggan
WHERE kota != 'Sleman'
```

1. `FROM pelanggan`: Delapan orang datang. Kota Dimas dan Fitri belum diisi, jadi tertulis NULL.
2. `WHERE kota != 'Sleman'`: Apakah kota Dimas bukan Sleman? Tidak diketahui. Yang tidak pasti ikut terbuang.
3. `SELECT nama, kota`: Tersisa tiga orang. Dimas dan Fitri hilang tanpa pesan apa pun.

Hasil: 3 baris: Citra, Eka, Dimaz.

**3. Aturan menulisnya.**

**Mencari yang kosong.** IS NULL bertanya langsung: apakah nilainya belum diisi? Jawabannya selalu ya atau tidak.

```sql
SELECT nama
FROM pelanggan
WHERE kota IS NULL
```

Hasil: 2 baris: Dimas, Fitri.

**Mencari yang terisi.** Kebalikan dari IS NULL.

```sql
SELECT nama, kota
FROM pelanggan
WHERE kota IS NOT NULL
```

Hasil: 6 baris: Ayu, Bima, Citra, Eka, Dimaz, Dimas Aji.

**Mengikutkan yang kosong.** Kalau yang belum diisi juga diminta, sebutkan dengan jelas.

```sql
SELECT nama, kota
FROM pelanggan
WHERE kota != 'Sleman' OR kota IS NULL
```

Hasil: 5 baris: Citra, Dimas, Eka, Dimaz, Fitri.

**NULL bukan nol.** NULL juga bukan teks kosong. Teks kosong berarti sudah diisi, tetapi isinya tidak ada. Query ini menghasilkan nol baris.

```sql
SELECT nama, kota
FROM pelanggan
WHERE kota = ''
```

Hasil: 0 baris.

**4. Coba sendiri.** Empat syarat yang bisa ditekan: `= 'Sleman'`, `!= 'Sleman'`, `= NULL`, dan `IS NULL`. Delapan pelanggan menjawab cocok, tidak cocok, atau tidak diketahui.

**5. Kelihatannya benar.** Cara yang terasa wajar untuk mencari kota yang kosong, tetapi hasilnya selalu nol baris.

```sql
SELECT nama, kota
FROM pelanggan
WHERE kota = NULL
```

Hasil: 0 baris. Apakah sesuatu yang tidak diketahui sama dengan sesuatu yang tidak diketahui? Jawabannya tetap tidak diketahui, bahkan untuk Dimas. Tidak ada baris yang lolos, dan tidak ada pesan error.

Yang benar:

```sql
SELECT nama, kota
FROM pelanggan
WHERE kota IS NULL
```

Hasil: 2 baris: Dimas, Fitri.

**6. Catatan ringkas.**

- NULL berarti belum diketahui, bukan nol dan bukan teks kosong.
- Cari dengan IS NULL atau IS NOT NULL, jangan dengan = atau !=.
- Syarat != dan NOT IN ikut membuang baris yang nilainya NULL.

### Soal

#### Soal 1. Kota yang kosong (Lengkapi)

Dua pelanggan belum mengisi kotanya. Siapa yang harus dihubungi?

Isi awal editor:

```sql
SELECT nama, kota
FROM pelanggan
```

Jawaban:

```sql
SELECT nama, kota
FROM pelanggan
WHERE kota IS NULL
```

Hasil: 2 baris: Dimas, Fitri.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE kota = NULL` | 0 baris, Dimas, Fitri hilang |
| `WHERE kota = 'NULL'` | 0 baris, Dimas, Fitri hilang |

- **Petunjuk:** (1) Tanda = tidak bisa dipakai untuk NULL. (2) Tulis IS NULL setelah nama kolomnya.
- **Setelah benar:** IS NULL selalu punya jawaban pasti, jadi Dimas dan Fitri lolos.

#### Soal 2. Siap dikirim (Lengkapi)

Kurir hanya bisa mengantar ke pelanggan yang kotanya sudah diisi. Lengkapi query-nya.

Isi awal editor:

```sql
SELECT nama, kota
FROM pelanggan
```

Jawaban:

```sql
SELECT nama, kota
FROM pelanggan
WHERE kota IS NOT NULL
```

Hasil: 6 baris: Ayu, Bima, Citra, Eka, Dimaz, Dimas Aji.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE kota != NULL` | 0 baris, Ayu, Bima, Citra, Eka, Dimaz, Dimas Aji hilang |

- **Petunjuk:** (1) Ini kebalikan dari Soal 1.
- **Setelah benar:** Enam orang punya kota. Dengan != NULL, tidak ada satu pun yang lolos.

#### Soal 3. Dimas yang mana (Tulis sendiri)

Ada beberapa pelanggan yang namanya diawali Dima. Tampilkan nama dan kota yang kotanya belum diisi.

Jawaban:

```sql
SELECT nama, kota
FROM pelanggan
WHERE nama LIKE 'Dima%' AND kota IS NULL
```

Hasil: 1 baris: Dimas.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE nama LIKE 'Dima%'` | Dimaz, Dimas Aji ikut lolos |
| `WHERE nama LIKE 'Dima%' OR kota IS NULL` | Dimaz, Dimas Aji, Fitri ikut lolos |

- **Petunjuk:** (1) Ada dua syarat: pola nama, dan kota yang kosong. (2) Keduanya harus cocok.
- **Setelah benar:** IS NULL bisa digabung dengan syarat lain seperti biasa.

#### Soal 4. Bantul atau belum diisi (Tulis sendiri)

Tampilkan nama dan kota pelanggan dari Bantul, ditambah yang kotanya belum diisi.

Jawaban:

```sql
SELECT nama, kota
FROM pelanggan
WHERE kota = 'Bantul' OR kota IS NULL
```

Hasil: 4 baris: Citra, Dimas, Dimaz, Fitri.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE kota IN ('Bantul', NULL)` | Dimas, Fitri hilang |

- **Petunjuk:** (1) NULL di dalam daftar IN tidak menemukan apa pun. (2) Tulis dua syarat, lalu gabungkan dengan OR.
- **Setelah benar:** IN membandingkan dengan tanda =, jadi NULL di daftarnya tidak pernah cocok.

#### Soal 5. Dua orang hilang (Perbaiki)

Promo ini untuk semua pelanggan di luar Bantul, termasuk yang kotanya belum diisi. Dimas dan Fitri tidak muncul. Perbaiki.

Isi awal editor:

```sql
SELECT nama, kota
FROM pelanggan
WHERE kota != 'Bantul'
```

Jawaban:

```sql
SELECT nama, kota
FROM pelanggan
WHERE kota != 'Bantul' OR kota IS NULL
```

Hasil: 6 baris: Ayu, Bima, Dimas, Eka, Dimas Aji, Fitri.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE kota != 'Bantul' OR kota = NULL` | Dimas, Fitri hilang |

- **Petunjuk:** (1) Apa jawaban untuk Dimas saat ditanya “kotamu bukan Bantul?” (2) Tambahkan syarat kedua untuk yang belum diisi.
- **Setelah benar:** Kalau baris hilang diam-diam setelah !=, cek apakah kolomnya berisi NULL.

#### Soal 6. Di luar dua kota (Tantangan)

Tampilkan nama dan kota semua pelanggan yang tidak tercatat di Sleman atau Bantul, termasuk yang kotanya belum diisi.

Jawaban:

```sql
SELECT nama, kota
FROM pelanggan
WHERE kota NOT IN ('Sleman', 'Bantul') OR kota IS NULL
```

Hasil: 3 baris: Dimas, Eka, Fitri.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE kota NOT IN ('Sleman', 'Bantul')` | Dimas, Fitri hilang |
| `WHERE kota NOT IN ('Sleman', 'Bantul', NULL)` | 0 baris, Dimas, Eka, Fitri hilang |

- **Petunjuk:** (1) NOT IN juga membuang yang tidak diketahui. (2) Tambahkan OR kota IS NULL.
- **Setelah benar:** Memasukkan NULL ke dalam NOT IN malah membuang semua baris.

**Layar selesai:** Sekarang kamu tahu cara menangani data yang belum diisi.

## 3.7 Tantangan akhir

**Gagasan:** Tidak ada perintah baru. Pemilik kedai bertanya dengan bahasa sehari-hari, dan kamu yang memilih perintahnya.

### Halaman pembuka

Pembukanya: “Hari ini pemilik kedai punya enam pertanyaan. Tidak ada yang menyebut nama
perintahnya.” Di bawahnya ada catatan yang bisa dibuka lagi dari setiap soal:

| Kata di pertanyaan | Perintah yang biasanya cocok |
|---|---|
| “ke atas”, “paling sedikit” | `>=` |
| “di atas”, “lebih dari” | `>` |
| “ke bawah”, “paling banyak” | `<=` |
| “di bawah”, “kurang dari” | `<` |
| “dari … sampai …” | `BETWEEN` |
| “salah satu dari” | `IN` |
| “diawali”, “mengandung” | `LIKE` |
| “belum diisi” | `IS NULL` |
| “selain”, “kecuali” | `!=`, `NOT IN`, `NOT` |

**Catatan ringkas.**

- Cari dulu tabelnya, lalu kolomnya, baru syaratnya.
- Periksa nilai batas, huruf besar kecil, dan NULL.
- Kalau AND dan OR bertemu, pakai tanda kurung.

### Soal

#### Soal 1. Promo sore (Tulis sendiri)

Promo sore untuk minuman yang harganya 15.000 sampai 20.000. Tampilkan nama dan harganya.

Jawaban:

```sql
SELECT nama, harga
FROM menu
WHERE kategori != 'makanan' AND harga BETWEEN 15000 AND 20000
```

Hasil: 4 baris: Kopi Susu, Americano, Es Kopi Hitam, Teh Susu.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE harga BETWEEN 15000 AND 20000` | Roti Bakar ikut lolos |
| `WHERE kategori != 'makanan' AND harga > 15000 AND harga < 20000` | Kopi Susu, Americano hilang |

- **Petunjuk:** (1) Minuman berarti semua menu selain makanan. (2) “Sampai” mengikutkan kedua batasnya.
- **Setelah benar:** Empat minuman ikut, dan Roti Bakar tidak.

#### Soal 2. Pesanan sepi (Tulis sendiri)

Dari tanggal 1 sampai 5 Desember 2026, pesanan mana yang totalnya di bawah 40.000? Tampilkan nomor, tanggal, dan totalnya.

Jawaban:

```sql
SELECT id, tanggal, total
FROM pesanan
WHERE tanggal BETWEEN '2026-12-01' AND '2026-12-05' AND total < 40000
```

Hasil: 2 baris: pesanan 3, 4.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE tanggal BETWEEN '2026-12-01' AND '2026-12-05' AND total <= 40000` | pesanan 2 ikut lolos |
| `WHERE total < 40000` | pesanan 8 ikut lolos |

- **Petunjuk:** (1) Ada rentang tanggal dan batas total. (2) “Di bawah 40.000” tidak mengikutkan 40.000.
- **Setelah benar:** BETWEEN punya AND sendiri, dan AND berikutnya menyambung syarat kedua.

#### Soal 3. Merapikan data (Tulis sendiri)

Admin mau memeriksa pelanggan yang namanya diawali Dima, dan juga semua yang kotanya belum diisi. Tampilkan nama dan kotanya.

Jawaban:

```sql
SELECT nama, kota
FROM pelanggan
WHERE nama LIKE 'Dima%' OR kota IS NULL
```

Hasil: 4 baris: Dimas, Dimaz, Dimas Aji, Fitri.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE nama LIKE 'Dima%' AND kota IS NULL` | Dimaz, Dimas Aji, Fitri hilang |

- **Petunjuk:** (1) Kata “dan juga” di sini menambah orang, bukan mempersempit. (2) Cukup salah satu syarat yang cocok.
- **Setelah benar:** “Dan” dalam bahasa sehari-hari kadang berarti OR di SQL.

#### Soal 4. Dua kesalahan (Perbaiki)

Pemilik minta minuman yang namanya tanpa kata Susu dan harganya 18.000 ke bawah. Ada dua kesalahan di query ini. Perbaiki.

Isi awal editor:

```sql
SELECT nama, harga
FROM menu
WHERE nama NOT LIKE '%susu%' AND kategori != 'makanan' AND harga < 18000
```

Jawaban:

```sql
SELECT nama, harga
FROM menu
WHERE nama NOT LIKE '%Susu%' AND kategori != 'makanan' AND harga <= 18000
```

Hasil: 3 baris: Americano, Teh Melati, Es Kopi Hitam.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE nama NOT LIKE '%Susu%' AND kategori != 'makanan' AND harga < 18000` | Es Kopi Hitam hilang |
| `WHERE nama NOT LIKE '%susu%' AND kategori != 'makanan' AND harga <= 18000` | Teh Susu ikut lolos |

- **Petunjuk:** (1) Teh Susu seharusnya tidak ada di hasil. Kenapa ia lolos? (2) Es Kopi Hitam harganya tepat 18.000.
- **Setelah benar:** Kamu menemukan dua kesalahan yang sama-sama tidak memunculkan pesan error.

#### Soal 5. Undangan (Tulis sendiri)

Undangan dikirim ke semua pelanggan yang tidak tercatat di Sleman, termasuk yang kotanya belum diisi. Citra sudah diundang, jadi jangan ikutkan. Tampilkan nama dan kotanya.

Jawaban:

```sql
SELECT nama, kota
FROM pelanggan
WHERE (kota != 'Sleman' OR kota IS NULL) AND nama != 'Citra'
```

Hasil: 4 baris: Dimas, Eka, Dimaz, Fitri.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE kota != 'Sleman' OR kota IS NULL AND nama != 'Citra'` | Citra ikut lolos |
| `WHERE kota != 'Sleman' AND nama != 'Citra'` | Dimas, Fitri hilang |

- **Petunjuk:** (1) Kota yang belum diisi butuh syarat sendiri. (2) Citra harus dikecualikan dari kedua kelompok, jadi pakai tanda kurung.
- **Setelah benar:** Kamu menggabungkan !=, IS NULL, OR, AND, dan tanda kurung dalam satu query.

#### Soal 6. Harga mulai besok (Tulis sendiri)

Mulai besok semua minuman naik 2.000. Tampilkan nama, harga, dan harga_baru untuk minuman yang harga barunya di atas 20.000.

Jawaban:

```sql
SELECT nama, harga, harga + 2000 AS harga_baru
FROM menu
WHERE kategori != 'makanan' AND harga + 2000 > 20000
```

Hasil: 3 baris: Kopi Susu, Matcha, Kopi Susu Gula Aren.

| Kesalahan yang dipancing | Yang terlihat |
|---|---|
| `WHERE kategori != 'makanan' AND harga > 20000` | Kopi Susu hilang |
| `WHERE kategori != 'makanan' AND harga_baru > 20000` | Pesan error: `column "harga_baru" does not exist` |

- **Petunjuk:** (1) Hitungan juga boleh ditulis di WHERE. (2) WHERE dikerjakan sebelum SELECT, jadi judul harga_baru belum dikenal di sana.
- **Setelah benar:** Kopi Susu ikut, karena harganya menjadi 22.000.

**Layar selesai:** Kamu bisa menjawab pertanyaan pemilik kedai dari satu tabel.

## Yang harus dibuat di aplikasi

Semua query di atas sudah dijalankan. Semua solusinya dinilai benar dan bisa dianimasikan,
dan semua kesalahan yang dipancing ditolak. Yang belum ada:

- **Halaman bab** berisi daftar tujuh pelajaran, dan kemajuan di kartu beranda.
- **Materi enam bagian.** Halaman Materi sekarang hanya punya contoh bergerak, “Ganti
  tandanya”, dan cara menulis nilai.
- **Bagian “Coba sendiri”** yang berbeda untuk 3.1, 3.3, 3.4, 3.5, dan 3.6. Untuk 3.2 sudah ada.
- **Kalimat di gerbang.** OR, NOT, BETWEEN, IN, LIKE, dan IS NULL sekarang hanya berkata
  “Syaratnya cocok”. Harus menyebut alasannya, misalnya “20.000 ada di antara 15.000 dan 25.000”.
- **Jawaban “tidak diketahui”** untuk NULL. Sekarang ditulis “Tidak cocok”.
- **Tanda `!=`** ditampilkan mesin sebagai `<>`. Harus sama dengan yang ditulis user.
- **Data baru** dan data tersembunyi untuk menilainya. Jawaban yang hanya cocok karena
  kebetulan belum diuji.
- **Tampilan sepuluh baris** di laptop kecil dan ponsel.

Aturan di `isi-belajar.md`, “Materi paling banyak dua paragraf pendek dan satu contoh yang
bergerak”, diganti dengan susunan enam bagian di atas. Peta modul di PRD juga ikut
disesuaikan setelah draf ini disetujui, karena `NULL` pindah ke bab ini, sedangkan
`ORDER BY`, `LIMIT`, dan `DISTINCT` keluar.
