# Merapikan struktur proyek

Disetujui pemilik proyek pada 30 Desember 2026, sebelum bab JOIN dimulai. Tampilan dan cara kerjanya
tidak berubah. Tiap bagian dijelaskan dulu, dan dimulai setelah pemilik proyek setuju.

- [x] **1. Alamat halaman.** `/belajar/3/2/1` menjadi `/belajar/menyaring-baris/where/soal-1`.
  Alamatnya ditulis di `content/outline.ts`, dan kemajuan user disimpan dengan alamat itu. Kemajuan
  lama yang disimpan dengan nomor ikut dipindahkan saat dibaca (`app/_ui/progress.ts`). Alamat angka
  yang lama tidak dialihkan, karena situsnya belum dipublikasikan. `/coba` dan `/contoh/total-dobel`
  hanya ada saat pengembangan dan saat tes.
- [ ] **2. Susunan folder.** `app/` hanya berisi halaman. Tampilannya pindah ke `features/`
  (`landing`, `chapter-map`, `lesson`, `playground`, `exercise`, `animation`, `progress`) dan
  `components/` untuk yang dipakai bersama. `engine/`, `stage/`, dan `content/` tetap; berkas buatan
  mesin di `content/` dipisah. Impor memakai `@/`.
- [ ] **3. README dan aturan.** README menjelaskan proyek, cara menjalankan, dan struktur foldernya.
  Aturan penempatan berkas ditulis di `CLAUDE.md`.
