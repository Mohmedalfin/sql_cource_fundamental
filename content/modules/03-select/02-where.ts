import { defineLesson } from "../../schema";

export default defineLesson({
  id: "3.2",
  title: "Menyaring baris dengan WHERE",
  minutes: 10,
  seed: "kedai-senja",
  goals: ["Memilih baris dengan satu syarat", "Membedakan > dan >=", "Menyaring angka dan teks"],
  heading: "WHERE membuang baris yang tidak kamu minta",
  demo: {
    sql: "SELECT nama, harga\nFROM menu\nWHERE kategori = 'kopi'",
    steps: [
      {
        kind: "scan",
        title: "membaca tabel",
        detail: "Semua baris menu datang dulu.",
        note: "Keenam baris datang dulu. Belum ada yang dibuang.",
      },
      {
        kind: "filter",
        title: "menguji barisnya",
        detail: "Satu per satu. Yang cocok lolos, sisanya terbuang.",
        note: "Tiga baris lolos, tiga terbuang ke kolam.",
      },
      {
        kind: "project",
        title: "memilih kolom",
        detail: "Hanya nama dan harga yang ditampilkan.",
        note: "Tinggal kolom nama dan harga. Ini hasil akhirnya.",
      },
    ],
  },
  aside: { row: "Matcha", says: "Tenang, aku masih ada di tabel menu. Aku cuma tidak ikut tampil di hasilnya." },
  signs: {
    heading: "Ganti tandanya, lihat siapa yang ikut",
    intro: "Batasnya 20.000. Tekan tandanya satu per satu.",
    table: "menu",
    column: "harga",
    limit: 20000,
    start: ">",
    rows: ["Teh Melati", "Americano", "Kopi Susu", "Croissant", "Matcha"],
  },
  literals: [
    { kind: "text", value: "kopi", title: "Teks dijepit tanda petik", detail: "Pakai tanda petik tunggal di kiri dan kanannya." },
    { kind: "number", value: "20000", title: "Angka ditulis langsung", detail: "Tanpa tanda petik, dan tanpa titik ribuan." },
  ],
  closing: "Sekarang giliranmu menyaring",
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
