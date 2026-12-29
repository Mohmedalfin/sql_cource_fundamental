import { defineLesson } from "../../schema";

export default defineLesson({
  id: "3.2",
  title: "Menyaring baris dengan WHERE",
  minutes: 10,
  seed: "kedai-senja",
  goals: ["Memilih baris dengan satu syarat", "Membedakan > dan >=", "Menyaring angka dan teks"],
  heading: "WHERE membuang baris yang tidak kamu minta",
  explanation: [
    "FROM menentukan tabel yang dibaca. WHERE lalu menguji barisnya satu per satu. Baris yang cocok dengan syaratmu lolos, sisanya terbuang dari hasil. Isi tabelnya sendiri tidak berubah.",
    "Syaratnya memakai tanda pembanding: = sama, <> tidak sama, < kurang dari, > lebih dari. Tambahkan = di belakangnya (<= dan >=) kalau angka batasnya juga ikut. Teks ditulis di antara tanda petik tunggal, angka tidak.",
  ],
  demo: {
    caption: "Contoh: tampilkan menu kopi saja",
    sql: "SELECT nama, harga\nFROM menu\nWHERE kategori = 'kopi'",
    notes: {
      scan: "Tabel menu berisi 6 baris. Semuanya diambil dulu, belum ada yang dibuang.",
      filter: "Setiap baris ditanya: apakah kategorinya kopi? Tiga baris lolos, tiga terbuang.",
      project: "Baru di akhir, kolom nama dan harga yang ditampilkan.",
    },
  },
  exercises: [
    {
      title: "Menu untuk promo",
      prompt: "Kedai Senja mau membuat promo untuk menu yang harganya 15.000 ke atas. Menu mana saja yang ikut?",
      table: "menu",
      starter: "SELECT nama, harga\nFROM menu",
      solution: "SELECT nama, harga\nFROM menu\nWHERE harga >= 15000",
      ordered: false,
      hints: [
        "Pakai WHERE untuk membuang baris yang tidak diminta.",
        "“15.000 ke atas” berarti harga 15.000 juga ikut.",
      ],
      takeaway: "Harga yang tepat 15.000 juga ikut, dan itu bedanya >= dengan >.",
    },
    {
      title: "Menu hemat",
      prompt: "Pemilik kedai mau memasang papan menu hemat. Isinya semua menu yang harganya di bawah 20.000.",
      table: "menu",
      starter: "SELECT nama, harga\nFROM menu",
      solution: "SELECT nama, harga\nFROM menu\nWHERE harga < 20000",
      ordered: false,
      hints: [
        "Cari menu yang harganya tepat 20.000. Apakah itu termasuk “di bawah 20.000”?",
        "Tanda < berarti kurang dari, dan angka batasnya tidak ikut.",
      ],
      takeaway: "Kopi Susu harganya tepat 20.000, jadi tidak ikut. Tanda < berhenti sebelum angka batasnya.",
    },
    {
      title: "Selain kopi",
      prompt: "Ada pelanggan yang tidak minum kopi. Tampilkan semua menu yang kategorinya bukan kopi.",
      table: "menu",
      starter: "",
      solution: "SELECT nama, kategori\nFROM menu\nWHERE kategori <> 'kopi'",
      ordered: false,
      hints: [
        "Lihat kolom kategori di tabel menu. Selain kopi, ada berapa kategori?",
        "Tanda <> berarti tidak sama dengan.",
        "Tulis teksnya persis seperti di tabel, di antara tanda petik tunggal: 'kopi'.",
      ],
      takeaway: "Croissant juga bukan kopi. Tanda <> mengambil semua kategori lain, tidak hanya non-kopi.",
    },
    {
      title: "Pesanan kecil",
      prompt: "Pemilik kedai mau melihat pesanan kecil, yaitu yang totalnya 40.000 ke bawah. Pesanan nomor berapa saja?",
      table: "pesanan",
      starter: "",
      solution: "SELECT id, total\nFROM pesanan\nWHERE total <= 40000",
      ordered: false,
      hints: [
        "Kali ini datanya ada di tabel pesanan, bukan menu.",
        "Urutan menulisnya selalu SELECT, FROM, lalu WHERE.",
        "“40.000 ke bawah” berarti 40.000 juga ikut.",
      ],
      takeaway: "Query ini kamu tulis dari kosong. Kata “ke bawah” mengikutkan angka batasnya, sama seperti “ke atas” di Soal 1.",
    },
  ],
  recap: [
    "WHERE menguji setiap baris. Yang tidak cocok terbuang dari hasil, tetapi tetap ada di tabelnya.",
    "Tanda >= dan <= mengikutkan angka batasnya. Tanda > dan < tidak.",
    "Teks ditulis di antara tanda petik tunggal, dan huruf besar kecilnya harus sama persis.",
  ],
});
