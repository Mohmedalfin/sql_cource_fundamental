# PRD BarisSQL: belajar SQL lewat animasi

28 Des 2026 · @Januar Agung Samapta

BarisSQL (nama kerja) mengajarkan SQL dari membuat tabel sampai CTE.
User menulis query sendiri, lalu melihat baris datanya bergerak langkah
demi langkah sesuai query itu.

## Tujuan

Pemula bisa menjawab pertanyaan bisnis dengan query buatannya sendiri,
dan tahu kenapa angkanya salah saat hasilnya salah.

BarisSQL adalah proyek portofolio. Semua isinya gratis, tanpa daftar.
Kualitas lebih penting daripada jumlah pelajaran.

**Dua orang yang harus puas:**

- **Mahasiswa yang baru belajar SQL**, yang memakai aplikasinya.

- **Perekrut atau calon klien**, yang mungkin hanya membuka sebentar.
  Animasinya harus terlihat di layar pertama.

**Yang membedakan produk ini:**

- Animasi mengikuti query yang ditulis user, termasuk query yang salah.

- User membangun sendiri tabel di modul awal, lalu memakai tabel yang
  sama sampai modul akhir.

- Penjelasan dan kasusnya berbahasa Indonesia.

**Tanda berhasil:** lima orang menyelesaikan pelajaran JOIN tanpa bantuan
dan bisa menjelaskan dengan kata sendiri kenapa total bisa dobel.

**Tidak dibuat:** akun, pembayaran, paket harga, kelas untuk dosen,
aplikasi mobile, tutor AI, forum, sertifikat, koneksi ke database milik
user, dan dialek selain PostgreSQL.

## Cara belajar

Setiap pelajaran selalu memakai susunan yang sama. Lamanya diukur saat
uji coba:

1.  **Materi.** Satu gagasan dalam enam bagian: permintaan pemilik kedai,
    contoh yang bergerak, aturan menulisnya, bagian yang bisa dicoba, query
    yang kelihatannya benar tapi salah, dan catatan ringkas.

2.  **Soal 1 sampai 6.** Setiap soal berisi pertanyaan dari kedai, isi
    tabelnya, editor, dan hasil yang diminta. Dua melengkapi, dua menulis
    dari kosong, satu memperbaiki query yang salah, dan satu tantangan.

3.  **Lihat penyebabnya.** Query user sendiri dianimasikan. Kalau
    hasilnya salah, animasi berhenti di langkah yang menyebabkannya.

4.  **Selesai.** Ringkasan, catatan untuk diingat, dan pelajaran
    berikutnya.

“Lihat penyebabnya” adalah inti produk. Kalau waktu terbatas, bagian
lain boleh sederhana, tapi bagian ini tidak boleh dipotong.

## Hubungan dengan web contoh

[System Design karya Dilum
Sanjaya](https://designed-to-scale.vercel.app) memakai satu panggung
animasi, langkah pendek, dan angka yang berubah. Pola belajar itu
dipakai di sini, dengan isi SQL.

| Di web contoh                                       | Di BarisSQL                                                                                        |
|-----------------------------------------------------|----------------------------------------------------------------------------------------------------|
| Titik request berjalan dari laptop ke server        | Baris data berjalan dari tabel ke hasil                                                            |
| Server, DNS, dan database sebagai benda di panggung | Tabel, saringan, kelompok, dan tabel sementara                                                     |
| Panel waktu: DNS 20 ms, Connect 60 ms, Total 135 ms | Panel angka: baris masuk, baris tersisa, jumlah kelompok, total                                    |
| Kotak “What changed” di tiap langkah                | “Yang berubah”: +3 baris, 1 baris terbuang, 2 kelompok                                             |
| 10 langkah mengikuti perjalanan request             | Langkah mengikuti urutan logis query: FROM, JOIN, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT |
| Pembuka berupa masalah: toko terasa lambat          | Pembuka berupa pertanyaan pemilik kedai                                                            |
| Alamat halaman berbeda untuk tiap langkah           | Sama, supaya satu langkah bisa dibagikan                                                           |

**Perbedaan utama:** isi web contoh ditentukan pembuatnya. Di BarisSQL,
user mengetik query dan panggungnya ikut berubah.

Yang dipinjam hanya pola belajarnya. Ilustrasi, warna, teks, dan kode
dibuat sendiri. Panggungnya memakai tabel datar dari depan, bukan
isometrik, karena isi sel harus terbaca.

## Peta modul

Beranda berisi enam bab yang menjadi satu cerita: dari tabel kosong sampai
menemukan dan memperbaiki laporan yang salah. Satu bab bisa berisi beberapa
pelajaran. Yang dibuat lebih dulu sampai utuh adalah bab "Menyaring baris",
isinya tujuh pelajaran. Lima bab lain bertanda Segera.

| Bab                                 | Yang dilakukan user                        |
|-------------------------------------|--------------------------------------------|
| 1.2 CREATE TABLE                    | Membuat tabel kedai sendiri                |
| 3 Menyaring baris                   | Menjawab pertanyaan dari satu tabel        |
| 5.2 GROUP BY                        | Meringkas penjualan                        |
| 6 Menggabungkan tabel (JOIN)        | Menggabungkan tabel                        |
| 6.7 Kenapa totalnya dobel?          | Menemukan laporan yang salah dan sebabnya  |
| 8.3 Memperbaiki total dobel dengan CTE | Memperbaiki laporan itu                 |

Peta lengkap di bawah berisi 13 modul dan 51 pelajaran. Selain yang ada di
enam bab di atas, semuanya masih rencana dan baru dibuat kalau aplikasinya
sudah dipakai orang.

### Level 1: Fondasi (modul 1–4)

| Modul                         | Pelajaran                                                                                                                         | Hasil akhir user                        |
|-------------------------------|-----------------------------------------------------------------------------------------------------------------------------------|-----------------------------------------|
| 1\. Membuat tabel             | 1.1 Tabel, baris, kolom · 1.2 CREATE TABLE dan tipe data · 1.3 PRIMARY KEY, NOT NULL, UNIQUE, CHECK, DEFAULT · 1.4 ALTER dan DROP | Tabel menu dan pelanggan buatan sendiri |
| 2\. Mengisi dan mengubah data | 2.1 INSERT · 2.2 INSERT yang ditolak aturan tabel · 2.3 UPDATE dan bahaya lupa WHERE · 2.4 DELETE dan ROLLBACK                    | Kedai punya data awal                   |
| 3\. Menyaring baris          | 3.1 SELECT dan FROM · 3.2 WHERE dan pembanding · 3.3 AND, OR, NOT · 3.4 BETWEEN dan IN · 3.5 LIKE · 3.6 NULL · 3.7 Tantangan akhir | Menjawab pertanyaan dari satu tabel     |
| 4\. Merapikan hasil           | 4.1 ORDER BY dan LIMIT · 4.2 DISTINCT · 4.3 CASE · 4.4 Fungsi teks dan tanggal                                                    | Data siap dianalisis                    |

### Level 2: Data analyst (modul 5–10)

| Modul                    | Pelajaran                                                                                           | Hasil akhir user                          |
|--------------------------|-----------------------------------------------------------------------------------------------------|-------------------------------------------|
| 5\. Meringkas data       | 5.1 COUNT, SUM, AVG, MIN, MAX · 5.2 GROUP BY · 5.3 WHERE sebelum GROUP BY · 5.4 HAVING · 5.5 ORDER BY dan LIMIT · 5.6 Tantangan akhir | Laporan penjualan per kategori            |
| 6\. Menggabungkan tabel  | 6.1 INNER JOIN dan ON · 6.2 Alias dan JOIN banyak tabel · 6.3 LEFT JOIN dan RIGHT JOIN · 6.4 JOIN dengan WHERE dan GROUP BY · 6.5 FULL, CROSS, dan SELF JOIN · 6.6 Tantangan akhir · lalu 6.7 bab Kenapa totalnya dobel? | Laporan per kota yang angkanya benar      |
| 7\. Query di dalam query | 7.1 Subquery satu nilai · 7.2 IN dan EXISTS · 7.3 UNION, INTERSECT, EXCEPT                          | Mencari pelanggan yang belum pernah pesan |
| 8\. CTE                  | 8.1 CTE pertama · 8.2 CTE berantai · 8.3 Memperbaiki total dobel dengan CTE                         | Query panjang yang mudah dibaca           |
| 9\. Window function      | 9.1 ROW_NUMBER dan RANK · 9.2 PARTITION BY · 9.3 Total berjalan · 9.4 LAG untuk pertumbuhan         | Menu terlaris per kota dan tren harian    |
| 10\. Studi kasus analis  | 10.1 Produk terlaris · 10.2 Pelanggan kembali · 10.3 Laporan bulanan lengkap                        | Tiga karya untuk portofolio               |

### Level 3: Data engineer (modul 11–13)

| Modul               | Pelajaran                                                                                             | Hasil akhir user                        |
|---------------------|-------------------------------------------------------------------------------------------------------|-----------------------------------------|
| 11\. Query cepat    | 11.1 Cara database mencari baris · 11.2 Index · 11.3 Membaca EXPLAIN                                  | Bisa menjelaskan kenapa query lambat    |
| 12\. Merancang data | 12.1 Normalisasi · 12.2 Transaksi · 12.3 Tabel fakta dan dimensi                                      | Skema laporan untuk kedai               |
| 13\. Alur data      | 13.1 Tabel staging · 13.2 Membuang duplikat · 13.3 Upsert dengan ON CONFLICT · 13.4 Cek kualitas data | Alur harian dari data mentah ke laporan |

Semua pelajaran terbuka sejak awal. Halaman bab menyarankan urutannya
dan menandai pelajaran pertama dengan “Mulai dari sini”. Tiap pelajaran
punya data awal yang lengkap, jadi user bisa melompat ke mana saja.

## Data latihan: Kedai Senja

Semua modul memakai satu kedai kopi fiktif, supaya user tidak perlu
memahami tabel baru di tiap pelajaran.

| Tabel        | Kolom                            | Mulai dipakai        |
|--------------|----------------------------------|----------------------|
| menu         | id, nama, kategori, harga        | Modul 1, dibuat user |
| pelanggan    | id, nama, kota                   | Modul 1, dibuat user |
| pesanan      | id, pelanggan_id, tanggal, total | Modul 5              |
| item_pesanan | id, pesanan_id, menu_id, jumlah  | Modul 6              |

- **Data kecil untuk animasi:** 3–12 baris per tabel, supaya semuanya
  muat di layar.

- **Data besar untuk tantangan:** ratusan baris dari generator dengan
  seed tetap. Hasilnya ditampilkan sebagai tabel biasa.

- **Data jebakan disengaja:** kota kosong, pelanggan tanpa pesanan,
  pesanan dengan beberapa item, dan nama menu yang mirip.

- **Titik simpan:** tiap modul punya data awal yang lengkap. User yang
  melompat atau merusak tabel tetap bisa lanjut.

## Animasi

Satu baris data selalu menjadi satu benda yang sama dari awal sampai
akhir. User bisa mengikuti ke mana baris itu pergi, menempel, atau
terbuang.

<img src="./media/image1.png" style="width:6.5in;height:3.04687in"
alt="Pelajaran 6.7 · satu langkah animasi JOIN" />

Contoh di atas adalah pelajaran 6.7. Pemilik kedai meminta total
penjualan dan jumlah gelas per kota. Query berjalan tanpa error, tetapi
Sleman tertulis 265.000 padahal seharusnya 115.000. Animasi berhenti
saat pesanan \#1 berubah menjadi tiga baris.

### Gerakan untuk tiap perintah

| Perintah        | Yang terlihat                                                                           | Yang dipahami user                            |
|-----------------|-----------------------------------------------------------------------------------------|-----------------------------------------------|
| CREATE TABLE    | Kerangka tabel terbentuk kolom demi kolom. Tiap kolom diberi label tipe dan ikon aturan | Tabel adalah bentuk dan aturan, belum ada isi |
| INSERT          | Baris masuk melewati gerbang aturan. Baris yang melanggar terpental dengan alasannya    | Database menolak data yang salah              |
| UPDATE          | Baris yang cocok menyala, lalu nilai lama berganti di tempat                            | WHERE menentukan baris yang berubah           |
| DELETE          | Baris yang cocok menyala, lalu keluar dari tabel                                        | Tanpa WHERE, semua baris hilang               |
| SELECT          | Kolom yang dipilih maju, kolom lain memudar                                             | Tabel asli tidak berubah                      |
| WHERE           | Tiap baris diperiksa: benar, salah, atau tidak diketahui                                | NULL tidak lolos saringan                     |
| ORDER BY, LIMIT | Baris bertukar posisi, lalu garis potong muncul                                         | Potong dilakukan setelah urut                 |
| GROUP BY        | Baris berkumpul ke wadah, lalu tiap wadah menjadi satu baris                            | Detail baris hilang setelah diringkas         |
| HAVING          | Wadah yang tidak memenuhi syarat dibuang                                                | Bedanya dengan WHERE                          |
| JOIN            | Garis menghubungkan kunci yang cocok, baris bisa tergandakan                            | Jumlah baris bisa bertambah                   |
| LEFT JOIN       | Baris tanpa pasangan tetap ikut dengan sel NULL                                         | Tidak ada data kiri yang hilang               |
| CTE             | Hasil tiap WITH menjadi meja sementara bernama, lalu dipakai langkah berikutnya         | Query panjang dipecah jadi bagian kecil       |
| Window function | Bingkai bergeser di atas baris, nilai baru menempel di kolom tambahan                   | Baris tetap utuh, berbeda dari GROUP BY       |

### Aturan gerak

- Satu langkah menyampaikan satu perubahan dan selesai dalam 0,4–1,2
  detik.

- Warna punya arti tetap: hijau lolos, abu-abu terbuang, merah
  bermasalah, biru sedang dilihat. Ikon atau teks selalu menemani warna.

- User mengendalikan langkah. Tidak ada animasi yang berjalan otomatis
  tanpa tombol jeda.

- Kalau perangkat meminta gerak dikurangi, perpindahan diganti gambar
  sebelum dan sesudah.

## Mesin animasi

Mesin mengubah query menjadi daftar langkah (Trace), lalu tampilan
memutar daftar itu. Uji kecil pada 28 Desember 2026 berhasil memecah
query JOIN tiga tabel dengan GROUP BY dan menemukan baris yang
tergandakan. Logika pemecahannya diuji di Node. Database dan parser-nya
sudah diuji berjalan di Chrome.

### Cara kerja

1.  **Baca query.** Parser PostgreSQL mengubah teks SQL menjadi pohon
    perintah.

2.  **Cek cakupan.** Kalau ada perintah yang belum didukung, tampilkan
    hasilnya saja dan jelaskan alasannya.

3.  **Pecah per langkah.** Buat query bantu untuk FROM/JOIN, WHERE,
    GROUP BY, dan seterusnya.

4.  **Beri identitas baris.** Sisipkan ctid dari tiap tabel di query
    bantu, supaya asal setiap baris diketahui.

5.  **Jalankan.** Semua query bantu dan query asli berjalan di database
    dalam browser user.

6.  **Bandingkan.** Hasil langkah terakhir harus sama dengan hasil query
    asli. Kalau berbeda, animasi tidak ditampilkan.

7.  **Kirim ke panggung.** Tampilan hanya membaca Trace dan tidak
    menghitung SQL sendiri.

Untuk CTE, tiap bagian WITH disimpan ke tabel sementara dan dipecah
sendiri, lalu query utama membaca tabel itu.

Perintah tulis seperti INSERT dan UPDATE memakai cara lain: bandingkan
isi tabel sebelum dan sesudah berdasarkan PRIMARY KEY. Pesan error
database dibaca dari kode error dan nama aturannya.

### Bentuk data

type RowRef = { table: string; rid: string };  
type TraceRow = { key: string; sources: RowRef\[\]; cells:
Record\<string, unknown\> };  
  
type Step = {  
id: string;  
kind:  
\| "create" \| "insert" \| "update" \| "delete" \| "reject"  
\| "scan" \| "join" \| "filter" \| "group" \| "having"  
\| "window" \| "project" \| "distinct" \| "setop" \| "sort" \| "limit"
\| "cte";  
sqlRange: \[number, number\]; // bagian query yang disorot  
rowsIn: TraceRow\[\];  
rowsOut: TraceRow\[\];  
dropped: { key: string; reason: "false" \| "unknown" \| "no_match" \|
"cut" }\[\];  
groups?: { key: string; label: string; members: string\[\] }\[\];  
stats: { rowsIn: number; rowsOut: number; groups?: number };  
issues: Issue\[\];  
};  
  
type Issue = { code: string; severity: "error" \| "warning"; rows:
string\[\]; message: string };  
  
type Trace = {  
sql: string;  
steps: Step\[\];  
result: { columns: string\[\]; rows: unknown\[\]\[\] };  
coverage: "full" \| "result_only";  
unsupported?: string;  
};

### Batas cakupan

| Cakupan                       | Isi                                                                              |
|-------------------------------|----------------------------------------------------------------------------------|
| Dianimasikan di versi pertama | Semua perintah di enam bab, sampai 4 tabel, dan paling banyak 50 baris per langkah |
| Dianimasikan nanti            | Perintah lain di peta lengkap, termasuk window function dan EXPLAIN              |
| Hasil saja                    | WITH RECURSIVE, LATERAL, GROUPING SETS, fungsi buatan sendiri                    |

Database berjalan di Web Worker. Query yang lebih dari 3 detik
dihentikan dengan menutup worker dan membuat database baru dari titik
simpan.

## Pemeriksa jawaban

Jawaban dinilai dari hasilnya, bukan dari kemiripan teks query. Dua
query yang berbeda sama-sama benar kalau hasilnya sama.

- Query dijalankan pada dua kumpulan data: yang terlihat user dan yang
  tersembunyi. Ini mencegah jawaban yang ditulis langsung.

- Urutan baris hanya dinilai kalau soal meminta urutan.

- Untuk CREATE TABLE, yang dinilai adalah kolom, tipe, dan aturannya.

- Petunjuk terbuka bertahap: arah berpikir, bagian yang salah, lalu
  contoh jawaban.

### Kesalahan yang dikenali otomatis

| Kode           | Gejala                            | Cara mengenali                                                      | Pelajaran |
|----------------|-----------------------------------|---------------------------------------------------------------------|-----------|
| FANOUT_SUM     | Total membesar setelah JOIN       | Satu baris asal muncul lebih dari sekali, lalu kolomnya dijumlahkan | 6.7, 8.3  |
| LEFT_JOIN_LOST | LEFT JOIN kehilangan baris kiri   | Baris berisi NULL dari kanan terbuang di WHERE                      | 6.4       |
| NULL_EQUALS    | = NULL tidak menghasilkan apa pun | Perbandingan dengan NULL di pohon query                             | 4.1       |
| NO_WHERE_WRITE | Semua baris berubah atau terhapus | UPDATE atau DELETE tanpa WHERE                                      | 2.3, 2.4  |
| CROSS_JOIN     | Jumlah baris meledak              | Dua tabel tanpa syarat penghubung                                   | 6.5       |
| GROUP_MISSING  | Error kolom belum dikelompokkan   | Kode error PostgreSQL 42803                                         | 5.2       |
| EMPTY_AT       | Hasil kosong                      | Langkah pertama yang menyisakan 0 baris                             | 3.2       |

Pesan ditulis sebagai fakta dan arah, bukan jawaban. Contoh: “Pesanan
\#1 muncul 3 kali setelah JOIN, jadi totalnya ikut dijumlahkan 3 kali.
Apa yang harus diringkas lebih dulu?”

Peringatan tidak otomatis berarti salah. Kalau hasil user benar,
FANOUT_SUM tidak ditampilkan.

## Layar

Alur user terdiri dari lima layar. Layar soal adalah layar utama, dan
layar lain mengantar user ke sana.

| Urutan | Layar         | Isi                                                                              |
|--------|---------------|----------------------------------------------------------------------------------|
| 1      | Landing page  | Baris data berjalan melewati WHERE yang syaratnya bisa diubah, tombol Mulai Belajar. Di bawahnya enam bab, animasi “Kenapa totalnya dobel?”, dan kaki halaman dengan nama pembuatnya |
| 2      | Halaman bab   | Daftar pelajaran di satu bab, semua terbuka, dengan tanda yang selesai           |
| 3      | Materi        | Satu gagasan dalam enam bagian, dari permintaan pemilik kedai sampai catatan ringkas |
| 4      | Soal 1 sampai 6 | Soal, data, editor, hasil, dan animasi penyebab salah                          |
| 5      | Selesai       | Ringkasan, tombol ke pelajaran berikutnya, dan “Traktir kopi”                    |

Tempat coba dan Rangkuman modul dibuat setelah versi pertama.

### Siang dan malam

Siang atau malam dipilih di menu Pengaturan, di kanan atas setiap layar. Di
beranda tombolnya tetap terlihat saat halaman digulir. Saat berganti, dalam
sekitar satu detik matahari berganti bulan, langit melewati senja, dan lentera
di meja kedai menyala. Kunjungan pertama selalu siang, dan pilihan user
diingat di browser. Rinciannya di docs/plans/mode-malam.md.

### Pengaturan

Menu Pengaturan mengatur tokoh baris (Balok, Kucing, Bebek, Roti, Robot), warna
baris (Kedai, Permen, Hutan, Kontras), teman di kedai, kecepatan animasi, dan
suasana. Badan tokohnya selalu balok panjang, supaya isi baris terbaca. Semua pilihan gratis dan terbuka sejak awal,
karena tidak memengaruhi pelajaran. Rinciannya di docs/plans/pengaturan.md.

### Susunan peta bab

- **Jalur:** satu pulau untuk tiap pelajaran, disambung jalur putus-putus yang
  berakhir di bendera. Di laptop semuanya muat satu layar. Di
  ponsel jalurnya turun, dan pulaunya bergantian di kiri dan kanan.

- **Tiap pulau:** gambar kecil tentang perintahnya, judul, dan keadaannya: “Mulai dari sini”, “Mulai”, “Lanjutkan, Soal 2 dari 6”, “Selesai”, atau
  “Segera”. Baris di pulau yang belum jadi masih tidur. Hanya pelajaran yang
  disarankan yang punya kalimat penjelas dan tombol biru, supaya jelas mana
  yang ditekan. Tombolnya polos: putih sebelum dimulai, biru di
  pelajaran yang disarankan, hijau dan bercentang setelah selesai.

- **Kemajuan:** jumlah pelajaran yang selesai tampil di atas peta dan di kartu
  bab di landing page.

### Susunan layar pelajaran

- **Kiri:** soal, editor SQL, tombol Jalankan, hasil penilaian, dan
  petunjuk.

- **Kanan:** satu panel dengan tiga tampilan: data kedai, tabel yang
  diminta, dan hasil user. Hasil user tampil sebagai prosesnya, langkah
  demi langkah. Tabel lain dibuka dengan satu klik.

- **Hasil salah:** baris yang hilang atau berlebih tetap terlihat di hasil
  user, diberi warna dan keterangan, dan ada tombol ke langkah penyebabnya.

- **Sorotan dua arah:** langkah WHERE di panggung menyalakan teks WHERE
  di editor. Klik bagian query membawa panggung ke langkahnya.

- **Di ponsel:** dua tab, yaitu Soal dan query, dan Data.

### Susunan layar Materi

- **Kiri:** permintaan dari kedai, disampaikan kucingnya. Di bawahnya judul,
  query contoh dengan nomor urutan kerjanya, dan tiga langkah yang bisa
  ditekan.

- **Kanan:** tabel yang bergerak. Gerbang WHERE menguji baris satu per satu,
  dan yang tidak cocok masuk kolam.

- **Aturan menulisnya:** daftar aturan di kiri, contoh dan hasilnya di kanan.
  Di ponsel, contohnya terbuka di bawah aturannya. Hasil yang lebih dari tujuh
  baris hanya digambar lima, sisanya disebut jumlahnya.

- **Coba sendiri:** satu hal yang bisa diubah, dan baris-barisnya langsung
  menanggapi.

- **Kelihatannya benar:** query yang jalan tanpa error tetapi hasilnya
  salah. User menebak dulu, baru melihat sebabnya dan query yang benar.

- **Penutup:** catatan ringkas, satu tokoh yang terbuang bilang bahwa ia masih
  ada di tabelnya, dan tombol ke Soal 1.

Tantangan akhir tidak punya Materi. Halaman pembukanya berisi permintaan, tiga
hal yang perlu diingat, dan catatan kata: “ke atas” biasanya `>=`, dan
seterusnya. Catatan itu bisa dibuka lagi dari setiap soalnya.

Di ponsel, nomor soal di kepala halaman menjadi satu tombol, misalnya “Soal 2
dari 6”, yang membuka daftar langkahnya.

### Ukuran layar

- Setiap bagian harus muat utuh di laptop 1366 × 768, yaitu ruang terlihat
  sekitar 1366 × 650. Gulir tetap bebas. Kecuali daftar enam bab di
  landing page: gambarnya tidak boleh dipipihkan supaya muat.

- Bagian atas landing page selalu setinggi layar, dan bagian di bawahnya tidak
  mengintip. Di ponsel dan tablet bagian itu menjadi dua layar penuh: judul dan
  tombol Mulai Belajar, lalu contoh query dengan barisnya.

- Di layar soal, aturan itu berlaku juga saat jawaban salah, benar, error,
  dan saat semua petunjuk terbuka. Kerangka layarnya diam: query dan tabel yang
  panjang digulir di dalam tempatnya sendiri.

- Di layar yang lebih pendek, misalnya 1280 × 720, jaraknya dirapatkan lagi.
  Di layar tinggi, baris tabelnya dibuat lebih lega.

- Tulisan yang dibaca paling kecil 16 px. Label dan keterangan boleh lebih
  kecil.

### Gaya

- Setiap baris data adalah tokoh: balok berwarna dengan mata dan kaki.
  Di landing page, peta, dan layar selesai tokohnya isometrik. Di Materi
  dan layar soal tokohnya menjadi baris tabel yang masih bisa dibaca.

- Baris yang tidak lolos masuk ke kolam dan memakai kacamata hitam.

- Di kotak penilaian, tokoh yang berbicara adalah baris yang bermasalah.

- Merah berarti bermasalah, hijau berarti benar, biru berarti sedang
  dilihat. Artinya selalu ditulis juga dengan kata.

Desainnya bernama “Desain BarisSQL” di claude.ai:
https://claude.ai/artifact/1HtrrFv9NE2SvsXxPBTPj6

### Perilaku wajib

- Tombol keyboard: panah untuk langkah, R untuk ulang, Ctrl+Enter untuk
  menjalankan query.

- Saat database dimuat pertama kali, Materi dan soal sudah bisa
  dipakai dari Trace yang disimpan sebelumnya.

- Hasil kosong menampilkan langkah yang membuatnya kosong, bukan layar
  putih.

- Tombol “Kembalikan data” selalu tersedia.

- Query terakhir tersimpan di browser saat halaman ditutup.

## Tech stack

Semua SQL berjalan di browser user, jadi aplikasi ini tidak butuh
server database. Versi di bawah adalah versi terbaru di npm pada 28
Desember 2026.

| Bagian                   | Pilihan                                  | Alasan                                                                                 |
|--------------------------|------------------------------------------|----------------------------------------------------------------------------------------|
| Kerangka web             | Next.js 16.5 dan TypeScript              | Halaman pelajaran bisa ditemukan Google |
| Database latihan         | PGlite 0.6 (PostgreSQL di browser)       | SQL yang dipelajari sama dengan PostgreSQL di dunia kerja                              |
| Parser                   | libpg-query 18.3 dan pgsql-deparser 18.5 | Memakai parser asli PostgreSQL                                                         |
| Animasi                  | Motion 15                                | Mendukung perpindahan benda antar-posisi dan pengaturan gerak dikurangi                |
| Editor                   | CodeMirror 6 dengan @codemirror/lang-sql | Ringan dan bisa menyorot potongan query                                                |
| Tampilan                 | Tailwind CSS 4                           | Cepat untuk satu pengembang                                                            |
| State                    | Zustand 5                                | Cukup untuk langkah, query, dan progres                                                |
| Validasi isi             | Zod 4                                    | Pelajaran yang formatnya salah gagal saat build                                        |
| Tes                      | Vitest 5 dan Playwright 1.66             | Vitest untuk mesin, Playwright untuk alur belajar                                      |
| Hosting                  | Cloudflare Workers, berkas biasa         | Gratis tanpa batas kunjungan. Caranya di docs/plans/publikasi.md                       |

**Kenapa PostgreSQL, bukan SQLite:** PGlite lebih besar, tetapi tipe
data, error, EXPLAIN, dan ON CONFLICT-nya langsung sesuai dengan materi
data engineer.

### Hasil uji yang harus diikuti

PGlite dan parser gagal di Web Worker Next.js dengan pemasangan biasa.
Susunan ini berhasil pada build produksi di Chrome:

1.  Tambahkan @electric-sql/pglite ke transpilePackages.

2.  Di baris pertama worker, isi self.window = self.

3.  Muat PGlite dan parser dengan await import(...) setelah baris itu.

4.  Salin libpg-query.wasm ke folder public, ambil isinya, lalu kirim ke
    loadModule({ wasm }).

(self as any).window = self;  
  
const { PGlite } = await import("@electric-sql/pglite");  
const { parse, loadModule } = await import("libpg-query");  
  
const res = await fetch("/libpg-query.wasm");  
await loadModule({ wasm: new Uint8Array(await res.arrayBuffer()) });  
const db = new PGlite();

Pesan wasm streaming compile failed masih muncul di konsol, tetapi query
dan parser tetap berjalan.

**Ukuran:** total unduhan mesin sekitar 5,8 MB jika dikompresi. Database
siap dalam sekitar 1,9 detik saat diuji dari komputer yang sama, belum
termasuk waktu unduh. Muat hanya saat user mulai menulis, lalu simpan di
cache. Berkas .data dikompresi saat build. Pastikan hosting ikut
mengompresi berkas .wasm.

**Selisih versi:** PGlite 0.6.4 berisi PostgreSQL 19, sedangkan parser
mengikuti PostgreSQL 18. Sintaks khusus versi 19 dianggap di luar
cakupan.

## Struktur kode

Mesin, isi pelajaran, dan tampilan dipisah. Pelajaran baru harus bisa
ditambah tanpa mengubah mesin.

app/ hanya halaman dan alamatnya  
page.tsx beranda  
belajar/\[bab\]/ peta bab  
belajar/\[bab\]/\[pelajaran\]/ layar pelajaran  
coba/ tempat coba, hanya saat pengembangan  
features/ satu folder per bagian situs: beranda, peta, Materi, coba sendiri, soal, animasi, kemajuan  
components/ yang dipakai bersama: logo, editor SQL, tema, tokoh baris  
engine/  
worker.ts PGlite dan parser  
client.ts kirim query, batas waktu, buat ulang worker  
trace/ satu berkas per perintah: join.ts, group.ts, ...  
diagnose/ satu berkas per kode kesalahan  
grade.ts penilaian jawaban  
stage/  
Stage.tsx memutar Trace  
scenes/ satu komponen per jenis langkah  
content/  
schema.ts format pelajaran (Zod)  
seeds/ data awal tiap modul  
generated/ JSON buatan mesin  
modules/06-join/05-fanout.ts  
tests/  
engine/ e2e/

### Format satu pelajaran

export default defineLesson({  
id: "6.7",  
title: "Kenapa totalnya dobel?",  
minutes: 12,  
seed: "06-join",  
problem: "Pemilik kedai minta total penjualan dan jumlah gelas per
kota.",  
goals: \["Menemukan baris yang tergandakan", "Meringkas item sebelum
JOIN"\],  
demo: {  
sql: \`SELECT p.kota, SUM(o.total) AS penjualan, SUM(i.jumlah) AS
gelas  
FROM pesanan o  
JOIN pelanggan p ON p.id = o.pelanggan_id  
JOIN item_pesanan i ON i.pesanan_id = o.id  
GROUP BY p.kota\`,  
notes: { join: "Perhatikan pesanan \#1. Sekarang ada berapa barisnya?"
},  
},  
exercises: \[  
{  
kind: "write",  
prompt: "Perbaiki query supaya total Sleman menjadi 115.000.",  
solution: \`WITH isi AS (  
SELECT pesanan_id, SUM(jumlah) AS gelas  
FROM item_pesanan GROUP BY pesanan_id  
)  
SELECT p.kota, SUM(o.total) AS penjualan, SUM(isi.gelas) AS gelas  
FROM pesanan o  
JOIN pelanggan p ON p.id = o.pelanggan_id  
JOIN isi ON isi.pesanan_id = o.id  
GROUP BY p.kota\`,  
ordered: false,  
hints: \[  
"Baris mana yang muncul lebih dari sekali?",  
"Ringkas item_pesanan dulu, satu baris per pesanan.",  
\],  
},  
\],  
});

Pelajaran 6.7 muncul sebelum materi CTE. Di sana kerangka WITH sudah
disediakan dan user hanya mengisi bagian ringkasannya. Modul 8
mengajarkannya dari kosong.

Progres disimpan di browser: pelajaran selesai, query
terakhir, dan kode kesalahan yang pernah muncul.

## Tahap kerja

Kerjakan berurutan. Tahap berikutnya dimulai setelah pemilik proyek
setuju. Mesin animasi, penilai jawaban, dan isi Soal 1 pelajaran 3.2 sudah
dibuat lebih dulu dan tetap dipakai. Tampilannya masih bisa berubah.

- [x] **1. Tujuan.** Untuk siapa, apa yang dibuat, dan apa yang tidak.

- [x] **2. Alur user.** Dari pertama membuka web sampai selesai satu
  pelajaran. Hasilnya lima layar di bagian Layar.

- [x] **3. Isi belajar.** Garis besar enam pelajaran, lalu satu pelajaran
  ditulis lengkap. Garis besarnya di `docs/plans/isi-belajar.md`.

- [x] **4. Desain UI.** Kelima layar disetujui, untuk laptop dan ponsel,
  dengan baris data sebagai tokoh. Aturannya di bagian Gaya dan Ukuran
  layar.

- [ ] **5. Coding.** Landing page dibuat lebih dulu dan sudah jadi. Lalu
  bab "Menyaring baris" sampai utuh dan dicoba orang lain, baru lima bab
  sisanya. Rencananya di `docs/plans/bab-menyaring-baris.md`. Semua bisa dipakai dengan keyboard dan di layar ponsel 390 px,
  dan semua solusi dinilai benar oleh tes otomatis.

- [ ] **6. Rilis.** Nama, domain, dan tombol donasi.

## Donasi dan risiko

Donasi adalah bonus, bukan target. Tombol “Traktir kopi” membuka halaman
Saweria atau Trakteer. Letaknya di layar selesai dan bagian bawah halaman,
tidak pernah di tengah soal. Mediashare tidak dipasang di web, dan hanya
dipakai kalau pemilik proyek mengadakan siaran langsung.

| Risiko                                                                                                 | Cara menguranginya                                                        |
|--------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------|
| Sudah ada visualizer SQL lain, misalnya [Let’s Data Science](https://letsdatascience.com/problems/sql) | Fokus pada query yang salah, bahasa Indonesia, dan alur dari CREATE TABLE |
| Animasi menarik tetapi tidak menambah pemahaman                                                        | Minta penguji menjelaskan ulang dengan kata sendiri                        |
| Animasi menampilkan proses yang keliru                                                                 | Bandingkan dengan query asli, dan tampilkan hasil saja kalau berbeda      |
| Unduhan berat di ponsel                                                                                | Tahap Lihat memakai Trace tersimpan, database dimuat belakangan           |
| Membuat 51 pelajaran terlalu lama                                                                      | Mulai dari satu bab utuh dan pakai satu format isi                                   |

Satu penelitian tentang
[viSQLizer](https://www.academia.edu/73242723/viSQLizer_Using_visualization_for_learning_SQL)
mendapat nilai rata-rata 90% untuk kelompok visualisasi dan 89% untuk
pembanding. Karena itu, latihan menulis dan umpan balik lebih penting
daripada animasi saja.

Urutan di panggung adalah urutan logis SQL. PostgreSQL bisa
menjalankannya dengan urutan lain, dan pelajaran 11.3 menjelaskan
perbedaannya.

### Keputusan terbuka

- [ ] Nama produk final dan ketersediaan domainnya

- [x] Gaya visual: warna, ilustrasi kedai, dan karakter

- [ ] Saweria atau Trakteer, diputuskan di tahap 6

- [ ] Siapa lima orang untuk uji coba di tahap 5

## Prompt awal untuk Claude Code

Catatan: prompt ini dipakai untuk membangun mesin dan sudah selesai. Tahap
yang berlaku sekarang ada di bagian Tahap kerja.

Simpan dokumen ini sebagai docs/PRD.md di repo kosong, lalu mulai dari
fase 0 saja.

Baca docs/PRD.md sampai selesai. Kerjakan Fase 0 saja.  
  
Sebelum menulis kode:  
1. Tulis CLAUDE.md singkat berisi perintah proyek, struktur folder, dan
aturan di bawah.  
2. Buat rencana Fase 0 dan tunjukkan ke saya. Tunggu persetujuan.  
  
Aturan:  
- engine/ tidak boleh mengimpor React. stage/ hanya membaca Trace.  
- Ikuti susunan worker di bagian Tech stack, karena susunan biasa
gagal.  
- Tulis tes sebelum menambah jenis langkah baru.  
- Langkah terakhir Trace harus sama dengan hasil query asli.  
Kalau berbeda, kembalikan coverage "result_only".  
- Jangan memasang akun, pembayaran, atau database server sebelum Fase
4.  
- Teks untuk user berbahasa Indonesia. Nama kode berbahasa Inggris.  
- Buat gaya visual sendiri. Jangan menyalin kode atau aset dari web
contoh.  
  
Setelah selesai, jalankan build produksi dan semua tes,  
lalu laporkan syarat Fase 0 yang sudah dan belum terpenuhi.

## Sumber

- [System Design, Dilum Sanjaya](https://designed-to-scale.vercel.app):
  pola belajar yang dijadikan contoh

- [PGlite](https://github.com/electric-sql/pglite): database di browser
  dan catatan pemasangan

- [libpg-query](https://github.com/constructive-io/libpg-query-node):
  parser PostgreSQL untuk JavaScript

- [Motion](https://motion.dev/docs/react-accessibility): pengaturan
  gerak dikurangi
