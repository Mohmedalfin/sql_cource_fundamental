import { defineLesson } from "../../schema";

export default defineLesson({
  id: "3.2",
  title: "Menyaring baris dengan WHERE",
  minutes: 10,
  seed: "kedai-senja",
  goals: ["Memilih baris dengan satu syarat", "Membedakan > dan >="],
  heading: "WHERE membuang baris yang tidak kamu minta",
  explanation: [
    "Tanpa WHERE, semua baris ikut tampil. Dengan WHERE, setiap baris diuji satu per satu. Yang jawabannya ya akan lolos, sisanya terbuang.",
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
  ],
});
