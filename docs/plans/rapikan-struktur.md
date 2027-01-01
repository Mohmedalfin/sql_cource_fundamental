# Merapikan struktur proyek

Disetujui pemilik proyek pada 30 Desember 2026, sebelum bab JOIN dimulai. Tampilan dan cara kerjanya
tidak berubah. Tiap bagian dijelaskan dulu, dan dimulai setelah pemilik proyek setuju.

- [x] **1. Alamat halaman.** `/belajar/3/2/1` menjadi `/belajar/menyaring-baris/where/soal-1`.
  Alamatnya ditulis di `content/outline.ts`, dan kemajuan user disimpan dengan alamat itu. Kemajuan
  lama yang disimpan dengan nomor ikut dipindahkan saat dibaca (`features/progress/progress.ts`). Alamat angka
  yang lama tidak dialihkan, karena situsnya belum dipublikasikan. `/coba` dan `/contoh/total-dobel`
  hanya ada saat pengembangan dan saat tes.
- [x] **2. Susunan folder.** `app/` hanya berisi halaman. Tampilannya pindah ke `features/`
  (`landing`, `chapter-map`, `lesson`, `playground`, `exercise`, `animation`, `progress`) dan
  `components/` untuk yang dipakai bersama. `engine/`, `stage/`, dan `content/` tetap; berkas buatan
  mesin di `content/` dipisah ke `content/generated/`. Impor memakai `@/`. Isi halaman Materi dan
  ringkasan ikut dipindahkan, jadi berkas di `app/belajar/` tinggal alamat dan judulnya. Aturan arah
  impornya dijaga `tests/engine/boundary.test.ts`. Pemindahan ini sempat mengubah tinggi tombol di
  coba sendiri 3.6 di ponsel, karena pemenang dua aturan CSS ditentukan urutan berkasnya; selektor
  seperti itu sekarang diperkuat. Hasilnya dibandingkan dengan 271 tangkapan layar versi lama.
- [x] **3. README dan aturan.** README menjelaskan proyek, cara menjalankan, dan struktur foldernya.
  Aturan penempatan berkas ditulis di `CLAUDE.md`, bagian Menaruh berkas baru.
