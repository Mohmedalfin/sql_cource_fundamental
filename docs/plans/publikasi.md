# Memublikasikan situs

Situsnya dilayani Cloudflare Workers sebagai berkas biasa. Tidak ada kode yang berjalan di server, karena
PostgreSQL-nya berjalan di browser. Permintaan ke berkas biasa [gratis dan tidak dibatasi](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/),
termasuk di paket gratis. Batas paket gratis yang berlaku: 20.000 berkas, 25 MiB per berkas, dan 3.000 menit build per bulan.

Dipilih daripada Vercel karena paket gratis Vercel hanya untuk proyek nonkomersial dan dibatasi 100 GB per bulan,
sedangkan proyek ini nanti punya tombol donasi.

## Susunannya

| Berkas | Gunanya |
| --- | --- |
| `next.config.ts` | `output: "export"`: `npm run build` menulis semua halaman ke `out/` |
| `cloudflare.config.ts` | nama situs di Cloudflare, dan `404.html` untuk alamat yang tidak ada |
| `public/_headers` | berkas yang namanya berubah saat isinya berubah disimpan browser selamanya |
| `scripts/serve.mjs` | `npm run start`: menjalankan `out/` dengan pelayan berkas milik Cloudflare, dipakai juga oleh Playwright |
| `.node-version` | versi Node yang dipakai Cloudflare saat membangun, sama dengan yang dipakai tes |
| `tests/e2e/hosting.spec.ts` | menjaga semua aturan di atas |

Halaman yang butuh kode server (`cookies()`, Server Action, route handler selain GET statis) membuat build gagal. Itu disengaja.

`ws` dikunci di `overrides` karena versi bawaan Miniflare punya celah keamanan. Miniflare hanya berjalan di komputer
pengembang. Hapus kuncinya kalau Miniflare sudah memakai versi yang lebih baru.

## Menghubungkan pertama kali

Dilakukan pemilik proyek, di akunnya sendiri.

1. Buat akun gratis di https://dash.cloudflare.com/sign-up dengan email dan password, lalu verifikasi emailnya.
2. Buka **Workers & Pages**, lalu **Create application**, lalu **GitHub**. Beri akses ke repo ini saja.
3. Pilih repo `sql_cource_fundamental` dan isi:

   | Kolom | Isi |
   | --- | --- |
   | Nama proyek | `barissql`, harus sama dengan `cloudflare.config.ts` |
   | Branch | `main` |
   | Build command | `npm run build` |
   | Deploy command | `npm run deploy` |

   Build untuk branch lain dimatikan. Kalau nanti dipakai, perintahnya `npx cf previews deploy ./out`.
4. Tekan **Save and Deploy**. Alamatnya `barissql.<nama akun>.workers.dev`.

Setelah itu, setiap perubahan yang masuk ke `main` tayang sendiri.

## Setelah tayang

- Buka beranda, satu Materi, dan satu soal di laptop dan ponsel, lalu kerjakan soalnya sampai benar.
- Kalau ada yang rusak, kembalikan ke versi sebelumnya di **Deployments**, lalu perbaiki kodenya.
- Domain sendiri bisa dipasang belakangan, di tahap 6.
