# Garis besar enam pelajaran (tahap 3)

Ceritanya: kamu membantu pemilik Kedai Senja. Mulai dari tabel kosong, lalu
menjawab pertanyaannya, sampai menemukan laporan yang angkanya salah dan
memperbaikinya.

Aturan isi:

- Satu pelajaran satu gagasan. Susunan Materi dan enam jenis soalnya mengikuti
  `isi-menyaring-data.md`.
- Hanya memakai perintah yang sudah muncul di pelajaran sebelumnya.
- Setiap soal memancing satu kesalahan yang wajar. Animasinya harus bisa
  menunjukkan di mana kesalahan itu terjadi.
- Soal 1 dan 2 sudah diisi sebagian, Soal 3 dan 4 ditulis dari kosong. Kecuali 6.5, lihat di
  bawah.

## 1.2 CREATE TABLE: menyiapkan buku kedai

**Gagasan:** tabel adalah bentuk dan aturan, sebelum ada isinya.

| Soal | Permintaan pemilik kedai | Kesalahan yang dipancing | Yang terlihat |
|---|---|---|---|
| 1 | Lengkapi tabel `menu` dengan kolom `harga` | `harga` dibuat `text` | "tiga puluh ribu" ikut masuk |
| 2 | Buat tabel `pelanggan`: id, nama, kota | `kota` dibuat `integer` | Semua nama kota terpental |
| 3 | Perbaiki tabel `pesanan`, tanggalnya berantakan | `tanggal` tetap `text` | "kemarin" dan 2026-12-32 ikut masuk |
| 4 | Tantangan: buat `item_pesanan` dari kosong | Menyimpan nama menu, bukan `menu_id` | Kolomnya tidak cocok dengan yang diminta |

Setelah Jalankan, aplikasi mencoba memasukkan beberapa baris contoh. Baris yang
melanggar tipe kolom terpental.

## 3.2 WHERE: menyaring baris

Diganti bab tujuh pelajaran di `isi-menyaring-data.md`. Yang di bawah ini versi pertamanya,
di `content/modules/03-select/02-where.ts`.

**Gagasan:** setiap baris diuji satu per satu. Yang tidak lolos terbuang.

| Soal | Permintaan pemilik kedai | Syarat yang benar | Kesalahan yang dipancing | Yang terlihat |
|---|---|---|---|---|
| 1 | Menu untuk promo, harga 15.000 ke atas | `harga >= 15000` | `>` | Americano terbuang |
| 2 | Menu di bawah 20.000 | `harga < 20000` | `<=` | Kopi Susu ikut lolos |
| 3 | Semua menu selain kopi | `kategori <> 'kopi'` | `= 'non-kopi'` | Croissant terbuang |
| 4 | Tantangan: pesanan dengan total 40.000 ke bawah | `total <= 40000` | `<` | Pesanan 2 terbuang |

## 5.2 GROUP BY: meringkas penjualan

Penggantinya, enam pelajaran yang sudah disetujui, ada di `isi-meringkas-penjualan.md`.

**Gagasan:** baris berkumpul ke wadah, lalu tiap wadah menjadi satu baris.
Materi juga memperkenalkan `COUNT`, `SUM`, dan `AS`.

| Soal | Permintaan pemilik kedai | Hasil | Kesalahan yang dipancing | Yang terlihat |
|---|---|---|---|---|
| 1 | Ada berapa menu di tiap kategori? | kopi 3, non-kopi 2, makanan 1 | Lupa `GROUP BY` | Pesan error yang dijelaskan |
| 2 | Berapa penjualan tiap hari? | 115.000 dan 30.000 | Ikut mengelompokkan `id` | Satu hari pecah menjadi dua wadah |
| 3 | Berapa porsi terjual tiap menu? | Kopi Susu 3, Americano 2 | `COUNT(*)` | Baris berisi 2 porsi dihitung 1 |
| 4 | Tantangan: per kategori, ada berapa menu 15.000 ke atas? | kopi 3, non-kopi 1, makanan 1 | Lupa menyaring | Teh Melati ikut masuk wadah |

## 6.2 INNER JOIN: menggabungkan tabel

Penggantinya, enam pelajaran yang menunggu persetujuan, ada di `isi-menggabungkan-tabel.md`.

**Gagasan:** baris dipasangkan kalau kuncinya cocok. Materi juga menjelaskan arti
`menu_id` dan nama pendek tabel seperti `i` dan `m`.

| Soal | Permintaan pemilik kedai | Hasil | Kesalahan yang dipancing | Yang terlihat |
|---|---|---|---|---|
| 1 | Tulis nama menu untuk tiap item | 6 baris | `m.id = i.id` | Garisnya menyambung ke menu yang salah |
| 2 | Siapa memesan berapa? | 3 baris | `p.id = o.id` | Pesanan menempel ke orang yang salah |
| 3 | Berapa penjualan tiap kota? | Sleman 115.000, Bantul 30.000 | Ikut mengelompokkan nama | Sleman pecah menjadi dua |
| 4 | Tantangan: berapa porsi terjual tiap kategori? | kopi 5, non-kopi 1, makanan 1 | `COUNT(*)` | Kopi hanya terhitung 4 |

Soal 3 sengaja menghasilkan Sleman 115.000. Angka itu menjadi patokan di 6.5.

## 6.5 Kenapa totalnya dobel?

**Gagasan:** JOIN tidak membagi nilai. Ia menyalin seluruh baris untuk setiap
pasangan yang cocok.

Pembuka: laporan kota kemarin benar, Sleman 115.000. Pemilik minta ditambah jumlah
porsi, dan tiba-tiba Sleman menjadi 265.000. Tidak ada pesan error.

Soal di sini mengikuti cara mencari kesalahan, dari melihat sampai memperbaiki.

| Soal | Yang dikerjakan | Hasil | Kesalahan yang dipancing |
|---|---|---|---|
| 1 | Tampilkan baris sebelum dijumlahkan | 6 baris, pesanan 1 muncul 3 kali | `i.id = o.id` |
| 2 | Hitung berapa kali tiap pesanan muncul | 3, 1, 2 | Menjumlahkan porsi, bukan menghitung baris |
| 3 | Hitung porsi tiap kota saja | Sleman 5, Bantul 2 | `COUNT(*)` |
| 4 | Tantangan: perbaiki laporannya, kerangka `WITH` sudah ada | Sleman 115.000 dan 5 porsi | Item belum diringkas, Sleman tetap 265.000 |

Soal 3 menunjukkan bahwa kolom porsi aman, karena baris item tidak tersalin.

## 8.3 CTE: ringkas dulu, baru gabungkan

**Gagasan:** `WITH` memberi nama pada hasil sementara, lalu hasil itu dipakai
seperti tabel biasa.

| Soal | Yang dikerjakan | Hasil | Kesalahan yang dipancing |
|---|---|---|---|
| 1 | Ringkas item menjadi satu baris per pesanan | 3 baris | Belum diringkas, masih 6 baris |
| 2 | Pasangkan ringkasan itu ke tabel pesanan | 3 baris, total tidak berubah | Meringkas per `id` item |
| 3 | Laporan penjualan dan porsi tiap hari | 115.000 dan 5, lalu 30.000 dan 2 | Langsung JOIN, totalnya dobel |
| 4 | Tantangan: laporan kota lengkap dari kosong | Sleman 115.000 dan 5, Bantul 30.000 dan 2 | Langsung JOIN, totalnya dobel |

Penutup cerita: laporan pemilik kedai akhirnya benar.

## Hasil uji di mesin (29 Des 2026)

Semua solusi SELECT dinilai benar pada data terlihat dan data tersembunyi. Semua
kesalahan di atas ditolak, kecuali dua yang perlu diperbaiki lebih dulu:

- [ ] **6.2 Soal 2:** `p.id = o.id` tampak benar di data yang terlihat, karena
  pesanan 1, 2, 3 kebetulan milik pelanggan 1, 2, 3. Tukar pemilik pesanan 1 dan
  2 (keduanya dari Sleman), jadi total per kota tidak berubah.
- [ ] **6.5 Soal 4:** `SUM(DISTINCT o.total)` dinilai benar, padahal salah kalau dua
  pesanan nilainya sama. Tambahkan pesanan Sleman bernilai sama di data
  tersembunyi.
- [ ] **Istilah:** contoh animasi menyebut "gelas", padahal Croissant ikut dihitung.
  Ganti menjadi "porsi".

## Yang masih harus dibuat di mesin

| Pelajaran | Yang belum ada |
|---|---|
| 1.2 | Penilaian dan animasi `CREATE TABLE`, serta baris yang terpental |
| 3.2, 5.2, 6.2 | Langkah animasinya sudah ada. Tinggal tampilannya dan penanda penyebab salah |
| 6.5 | `FANOUT_SUM` otomatis, dan animasi `WITH` untuk Soal 4 |
| 8.3 | Animasi `WITH` |

Karena itu, urutan coding yang disarankan: 3.2, 5.2, 6.2, 6.5, 8.3, lalu 1.2.
Urutan belajar untuk user tidak berubah.
