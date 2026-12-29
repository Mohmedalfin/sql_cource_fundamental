# Pelajaran 3.2, WHERE

Ditunda setelah bagian 2, sampai desain di tahap 4 disetujui.

Soal 1 dikerjakan sampai tuntas dulu, karena layarnya dipakai semua soal.

- [x] **1. Penilai dan isi Soal 1.** Format pelajaran (Zod), data tersembunyi,
  `engine/grade.ts`, dan pesan `check` di worker.
- [x] **2. Layar kerja.** Gaya baru, soal, tabel data, editor CodeMirror,
  perbandingan hasil.
- [ ] **3. Lihat penyebabnya.** Adegan WHERE, baris yang salah ditandai.
- [ ] **4. Materi dan sisa soal.** Materi beranimasi, Soal 2 sampai 4, layar selesai.
- [ ] **5. Pemeriksaan.** 390 px, keyboard, build produksi, semua tes.

## Keputusan penilaian

- Nama dan urutan kolom ikut dinilai. Kolom yang hanya terbalik dilaporkan
  sebagai terbalik, bukan salah.
- Baris kembar dihitung satu per satu. 20 dan 20.00 dianggap sama.
- Urutan baris hanya dinilai kalau `ordered: true`.
- Data tersembunyi dipasang di dalam transaksi yang selalu dibatalkan, jadi tidak
  perlu database kedua.
- Soal SELECT hanya menjalankan satu SELECT dan tidak bisa mengubah data.
  Penilaian CREATE TABLE menyusul bersama pelajaran 1.2.
- `IS NULL` tidak dipakai di 3.2, karena baru diajarkan di 4.1.
- Progres belum disimpan (dikerjakan di tahap 5).
