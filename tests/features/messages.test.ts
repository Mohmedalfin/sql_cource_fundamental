import { describe, expect, it } from "vitest";
import { explainCheck, explainError } from "@/features/exercise/messages";
import type { AnswerCheck, Difference, Verdict } from "@/engine/grade";

const wanted = { columns: ["nama", "harga"], rows: [["Matcha", "30000"], ["Americano", "15000"], ["Kopi", "20000"]] };
const check = (verdict: Verdict, rows: (string | null)[][] = wanted.rows): AnswerCheck => ({
  verdict,
  expected: wanted,
  cause: null,
  trace: { sql: "", steps: [], coverage: "full", result: { columns: ["nama", "harga"], rows } },
});
const wrong = (difference: Partial<Difference>): Verdict => ({
  status: "wrong",
  difference: { columns: "same", missing: [], extra: [], order: "same", ...difference },
});
const explain = (result: AnswerCheck, sql = "SELECT 1") => explainCheck(result, sql, { takeaway: "Tanda >= ikut menghitung 15.000.", table: "menu" });

describe("explainCheck", () => {
  it("jawaban benar ditutup dengan catatan soal", () => {
    expect(explain(check({ status: "correct" }))).toEqual({
      tone: "pass", title: "Benar, semua baris cocok", detail: "Tanda >= ikut menghitung 15.000.",
    });
  });

  it("menyebut baris yang hilang dan yang tidak diminta", () => {
    expect(explain(check(wrong({ missing: [1] })))).toMatchObject({
      tone: "problem", title: "Belum cocok", detail: "1 baris hilang: Americano.",
    });
    expect(explain(check(wrong({ missing: [0, 1], extra: [0] }), [["Teh", "1"]])).detail).toBe(
      "2 baris hilang: Matcha, Americano. 1 baris tidak diminta: Teh.",
    );
  });

  it("baris yang hanya punya nomor disebut dengan nama tabelnya", () => {
    const orders = { columns: ["id", "total"], rows: [["2", "40000"], ["3", "30000"]] };
    const result: AnswerCheck = { ...check(wrong({ missing: [0] })), expected: orders };
    result.trace!.result = { columns: ["id", "total"], rows: [["3", "30000"]] };
    const message = explainCheck(result, "SELECT 1", { takeaway: "", table: "pesanan" });
    expect(message).toMatchObject({ detail: "1 baris hilang: pesanan 2.", names: ["pesanan 2"] });
  });

  it("paling banyak menyebut tiga baris", () => {
    const rows = ["A", "B", "C", "D", "E"].map((name) => [name, "1"]);
    expect(explain(check(wrong({ extra: [0, 1, 2, 3, 4] }), rows)).detail).toBe(
      "5 baris tidak diminta: A, B, C, dan 2 lainnya.",
    );
  });

  it("menyebut kolom yang diminta kalau kolomnya lain atau terbalik", () => {
    expect(explain(check(wrong({ columns: "different" }))).detail).toBe("Kolomnya harus nama, lalu harga. Yang muncul: nama, lalu harga.");
    expect(explain(check(wrong({ columns: "reordered" }))).detail).toBe("Isinya sudah benar, urutan kolomnya belum. Kolomnya harus nama, lalu harga.");
    expect(explain(check(wrong({ columns: "reordered", missing: [1] }))).detail).toBe(
      "Kolomnya harus nama, lalu harga. 1 baris hilang: Americano.",
    );
  });

  it("kolom hitungan tanpa AS disebut tanpa judul", () => {
    const result = check(wrong({ columns: "different" }));
    result.trace!.result = { columns: ["nama", "?column?"], rows: [] };
    expect(explain(result).detail).toBe("Kolomnya harus nama, lalu harga. Yang muncul: nama, lalu kolom tanpa judul.");
  });

  it("isi kolom yang salah dijelaskan dengan contoh dari baris pertamanya", () => {
    const rows = [["Matcha", "32000"], ["Americano", "17000"], ["Kopi", "22000"]];
    expect(explain(check(wrong({ values: ["harga"] }), rows)).detail).toBe(
      "Barisnya sudah benar, isi kolom harga belum. Di baris Matcha harusnya 30.000, bukan 32.000.",
    );
  });

  it("menyebut urutan yang salah", () => {
    expect(explain(check(wrong({ order: "different" }))).detail).toBe("Isinya sudah sama, urutan barisnya belum.");
  });

  it("mengingatkan angka yang ditulis dengan titik ribuan", () => {
    const result = check(wrong({ extra: [0] }), [["Teh", "12000"]]);
    expect(explain(result, "WHERE harga >= 15.000").detail).toContain("Di SQL, tulis 15000 tanpa titik.");
    expect(explain(result, "WHERE harga >= 1.5").detail).not.toContain("tanpa titik");
  });

  it("jawaban yang kebetulan cocok dan yang tidak dinilai punya kalimatnya sendiri", () => {
    expect(explain(check({ status: "wrong_on_other_data" }))).toMatchObject({ tone: "problem", title: "Kebetulan cocok" });
    expect(explain(check({ status: "not_graded", message: "Tulis satu query saja." }))).toEqual({
      tone: "note", title: "Belum dinilai", detail: "Tulis satu query saja.",
    });
  });
});

describe("explainError", () => {
  const missing = { code: "42P01", message: 'missing FROM-clause entry for table "menu"' };
  const hidden = { code: "42P01", message: 'invalid reference to FROM-clause entry for table "pesanan"' };
  it("tabel yang dipakai sebelum disambungkan", () => {
    expect(explainError(missing, "SELECT menu.nama FROM item_pesanan").detail).toBe("menu dipakai, tetapi belum ada di FROM atau JOIN. Sambungkan tabelnya dulu dengan JOIN.");
  });

  it("nama pendek yang dipakai tetapi belum ditulis di belakang tabelnya", () => {
    const short = { code: "42P01", message: 'missing FROM-clause entry for table "m"' };
    expect(explainError(short, "SELECT m.nama FROM item_pesanan i\nJOIN menu ON menu.id = i.menu_id").detail).toBe("m belum dikenal. Kalau maksudnya menu, tulis JOIN menu m.");
    expect(explainError(short, "SELECT m.nama FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id").detail).toBe("m dipakai, tetapi belum ada di FROM atau JOIN. Sambungkan tabelnya dulu dengan JOIN.");
    expect(explainError(short, "SELECT m.nama FROM menu").detail).toBe("m belum dikenal. Kalau maksudnya menu, tulis FROM menu m.");
  });

  it("nama asli yang dipakai setelah diberi nama pendek, dan tabel yang baru datang belakangan", () => {
    expect(explainError(hidden, "SELECT pesanan.id FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id").detail).toBe("Tabel pesanan sudah diberi nama pendek o. Setelah itu, tulis o, bukan pesanan.");
    expect(explainError(hidden, "SELECT 1 FROM menu JOIN item_pesanan ON pesanan.id = 1 JOIN pesanan ON true").detail).toBe("Tabel pesanan baru datang setelah ON ini. Sambungkan pesanan lebih dulu.");
  });

  it("kolom yang ada di dua tabel", () => {
    expect(explainError({ code: "42702", message: 'column reference "id" is ambiguous' }, "SELECT id FROM pelanggan JOIN pesanan ON true").detail)
      .toBe("Kolom id ada di lebih dari satu tabel. Sebut nama tabelnya, misalnya pelanggan.id.");
  });

  it("CROSS JOIN yang diberi ON, dan JOIN yang belum punya ON", () => {
    const near = { code: "42601", message: 'syntax error at or near "ON"' };
    expect(explainError(near, "SELECT 1 FROM menu CROSS JOIN ukuran ON true").detail).toContain("Hapus ON-nya");
    expect(explainError({ code: "42601", message: "syntax error at end of input" }, "SELECT 1 FROM menu JOIN item_pesanan").detail).toContain("belum punya ON");
    expect(explainError({ code: "42601", message: "syntax error at end of input" }, "SELECT 1 FROM menu JOIN item_pesanan ON").detail).toContain("belum selesai ditulis");
  });

  it("kolom yang judulnya baru dibuat di SELECT", () => {
    const error = { code: "42703", message: 'column "harga_baru" does not exist' };
    expect(explainError(error, "SELECT harga + 2000 AS harga_baru FROM menu WHERE harga_baru > 20000").detail)
      .toBe("harga_baru baru dibuat di SELECT, dan WHERE bekerja sebelum itu. Tulis hitungannya langsung di WHERE.");
    expect(explainError(error, "SELECT harga AS harga_baruan FROM menu WHERE harga_baru > 20000").detail).toContain("Kolom harga_baru tidak ada.");
  });

  it("judul dari SELECT yang dipakai di HAVING", () => {
    const error = { code: "42703", message: 'column "penjualan" does not exist' };
    expect(explainError(error, "SELECT tanggal, SUM(total) AS penjualan FROM pesanan GROUP BY tanggal HAVING penjualan > 9").detail)
      .toBe("penjualan baru dibuat di SELECT, dan HAVING bekerja sebelum itu. Tulis hitungannya langsung di HAVING.");
  });

  it("kolom yang belum dikelompokkan, dan hitungan di tempat yang keliru", () => {
    const lacking = { code: "42803", message: 'column "pesanan.bayar" must appear in the GROUP BY clause or be used in an aggregate function' };
    expect(explainError(lacking, "SELECT bayar, COUNT(*) FROM pesanan GROUP BY tanggal").detail)
      .toBe("Kolom bayar belum dikelompokkan. Tambahkan di GROUP BY, atau masukkan ke fungsi seperti COUNT dan SUM.");
    expect(explainError(lacking, "SELECT bayar, COUNT(*) FROM pesanan").detail)
      .toBe("Kolom bayar belum dikelompokkan. Tulis GROUP BY bayar, atau masukkan ke fungsi seperti COUNT dan SUM.");
    expect(explainError({ code: "42803", message: "aggregate functions are not allowed in WHERE" }).detail).toContain("ditulis di HAVING");
    expect(explainError({ code: "42803", message: "aggregate function calls cannot be nested" }).detail).toContain("tidak bisa ditulis di tempat itu");
  });

  it.each([
    ["42703", 'column "nma" does not exist', "Kolom nma tidak ada. Periksa ejaan dan tabelnya di Data kedai."],
    ["42703", 'column "Teh%" does not exist', "Petik dua dipakai untuk nama kolom. Teks ditulis dengan petik satu: 'Teh%'."],
    ["22P02", 'invalid input syntax for type boolean: "Yogyakarta"', "'Yogyakarta' belum menjadi syarat. Di kedua sisi AND dan OR, tulis juga kolom dan tandanya."],
    ["42P01", 'relation "mnu" does not exist', "Tabel mnu tidak ada. Lihat daftar tabelnya di Data kedai."],
    ["42601", 'syntax error at or near "WHER"', "Susunan query-nya keliru di dekat WHER."],
    ["42601", "syntax error at end of input", "Query-nya belum selesai ditulis."],
  ])("%s: %s", (code, message, detail) => {
    expect(explainError({ code, message })).toEqual({
      tone: "note", title: "Query belum bisa dijalankan", detail, original: message,
    });
  });

  it("kesalahan lain menampilkan pesan PostgreSQL", () => {
    expect(explainError({ code: "22012", message: "division by zero" })).toMatchObject({ original: "division by zero" });
  });

  it("pesan dari mesin sendiri sudah berbahasa Indonesia", () => {
    expect(explainError({ code: "TIMEOUT", message: "Query dihentikan." })).toEqual({
      tone: "note", title: "Query dihentikan", detail: "Query dihentikan.",
    });
  });
});
