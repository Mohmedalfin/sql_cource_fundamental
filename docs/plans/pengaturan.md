# Menu Pengaturan

User bisa memilih tampilan barisnya sendiri. Contohnya ada di halaman "Pengaturan" pada
https://claude.ai/artifact/1HtrrFv9NE2SvsXxPBTPj6#page-pengaturan dan sudah disetujui.

## Yang disetujui

- Tombol Pengaturan menggantikan tombol matahari di kanan atas setiap layar.
- Di menunya ada contoh kecil yang langsung ikut berubah. Di ponsel menunya memenuhi layar.
- Tokoh baris: Balok (sekarang), Kucing, Bebek, Roti, Robot. Badannya tetap balok panjang, supaya isi datanya terbaca.
- Warna baris: Kedai (sekarang), Permen, Hutan, Kontras. Kontras paling mudah dibedakan oleh orang buta warna.
- Teman di kedai: kucing oranye (sekarang), hitam, belang, atau anjing.
- Kecepatan animasi: Santai (0,6 kali), Normal, Cepat (1,8 kali). Suasana: siang atau malam.
- Semua pilihan terbuka sejak awal dan disimpan di browser, tanpa akun.

## Langkah

1. [x] Menu, teman di kedai, kecepatan animasi, dan suasana.
2. [x] Lima tokoh baris dan empat warna di semua layar.

## Cara kerjanya

- `components/settings/settings.ts` adalah satu-satunya daftar setelan. Pilihan selain bawaan dipasang di `<html>`
  sebagai atribut `data-`, sebelum halaman digambar, lalu CSS yang memilih tampilannya.
- Menunya popover bawaan browser, jadi bisa dibuka sebelum JavaScript siap dan menutup sendiri dengan Escape.
- `components/settings/animation-speed.tsx` mengatur kecepatan tiap gerakan CSS saat gerakannya dimulai. CSS-nya
  tetap ditulis untuk kecepatan normal. Pergantian siang dan malam tidak ikut, karena lamanya dihitung dengan jam.
- Warna baris ada di `components/brand.css` sebagai `--row-orange` dan kawan-kawannya, satu baris per palet. Sisi gelapnya
  dihitung browser (`shade` di `components/iso/colors.ts`).
- Tiap tokoh satu berkas di `components/characters/`, dengan dua bentuk: balok miring (`iso`) dan baris tabel (`flat`).
  Semua tokoh digambar sekali per halaman di `sprites.tsx`, lalu tiap baris menunjuknya dengan `<use>`. Yang tampil
  dipilih `characters.css` lewat nama seperti `--on-cat`, karena selektor CSS tidak diteruskan ke dalam `<use>` di semua browser.
- `data-character` dan `data-palette` juga berlaku di satu elemen, dipakai kotak contoh di menunya.

## Gaya tiap tokoh di kolam

Balok berkacamata hitam. Kucing berkacamata tetapi cemberut. Bebek tersenyum dengan mata terpejam. Roti memakai ban renang.
Robot memakai kacamata dan pipa selam. Di tempat sempit ban Roti pindah ke ujung kiri dan ekornya disembunyikan, supaya
isi barisnya terbaca. Di darat, baris yang santai memakai kacamata hitam untuk semua tokoh.

## Kaki

Balok, Kucing, dan Roti berkaki empat: dua di sisi dekat, dua lebih redup di sisi jauh. Bebek berkaki dua dan merapat ke
tengah (`--stance`). Robot berdiri di atas roda, dan yang terlihat dua roda di sisi dekat. Saat berjalan, kaki yang bersilangan
melangkah bersama. Di tabel, kakinya di sebelah dalam kepala supaya tidak tertutup baris di bawahnya.
