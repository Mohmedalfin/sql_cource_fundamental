/** Kalimat ujian satu baris di gerbang, untuk tiap jenis syarat di bab Menyaring baris. */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { testCaption } from "@/features/animation/process-text";
import { kedaiSenjaRamai } from "@/content/seeds/kedai-senja-ramai";
import { stageAt } from "@/stage/process";
import { createTestEngine, type TestEngine } from "@/tests/engine/setup";

let engine: TestEngine;
beforeAll(async () => { engine = await createTestEngine(kedaiSenjaRamai); });
afterAll(async () => { await engine.close(); });

/** Kalimat untuk baris bernama `name` saat berada di gerbang. */
async function says(table: string, where: string, name: string) {
  const trace = await engine.trace(`SELECT * FROM ${table} WHERE ${where}`);
  const tested = trace.steps[1]!.rowsIn.findIndex((row) => Object.values(row.cells).includes(name));
  return testCaption(stageAt(trace, { step: 1, tested }).gate!);
}

const menu: [string, string, string][] = [
  ["harga > 15000", "Kopi Susu", "Kopi Susu, harganya 20.000. Cocok, jadi lolos."],
  ["kategori != 'kopi'", "Americano", "Americano, kategorinya kopi. Tidak cocok, jadi masuk kolam."],
  ["kategori = 'Kopi'", "Americano", "Americano, kategorinya kopi, bukan Kopi. Huruf besar dan kecil dibedakan, jadi masuk kolam."],

  ["harga BETWEEN 15000 AND 20000", "Es Kopi Hitam", "Es Kopi Hitam, harganya 18.000. Ada di antara 15.000 dan 20.000, jadi lolos."],
  ["harga BETWEEN 15000 AND 20000", "Kopi Susu", "Kopi Susu, harganya 20.000. Tepat di batas, dan angka batasnya ikut, jadi lolos."],
  ["harga BETWEEN 15000 AND 20000", "Matcha", "Matcha, harganya 30.000. Di luar 15.000 sampai 20.000, jadi masuk kolam."],
  ["harga NOT BETWEEN 15000 AND 20000", "Matcha", "Matcha, harganya 30.000. Di luar 15.000 sampai 20.000, jadi lolos."],
  ["harga NOT BETWEEN 15000 AND 20000", "Americano", "Americano, harganya 15.000. Tepat di batas, dan angka batasnya ikut, jadi masuk kolam."],
  ["harga BETWEEN 25000 AND 18000", "Kopi Susu", "Kopi Susu, harganya 20.000. Tidak ada angka yang mulai dari 25.000 dan berhenti di 18.000, jadi masuk kolam."],

  ["kategori IN ('kopi', 'non-kopi')", "Matcha", "Matcha, kategorinya non-kopi. Ada di daftar, jadi lolos."],
  ["kategori IN ('kopi', 'non-kopi')", "Croissant", "Croissant, kategorinya makanan. Tidak ada di daftar, jadi masuk kolam."],
  ["kategori NOT IN ('kopi', 'non-kopi')", "Croissant", "Croissant, kategorinya makanan. Tidak ada di daftar, jadi lolos."],

  ["nama LIKE 'Teh%'", "Teh Melati", "Teh Melati, namanya diawali “Teh”. Cocok, jadi lolos."],
  ["nama LIKE 'Teh%'", "Matcha", "Matcha, namanya tidak diawali “Teh”. Tidak cocok, jadi masuk kolam."],
  ["nama LIKE '%Susu'", "Kopi Susu Gula Aren", "Kopi Susu Gula Aren, namanya tidak diakhiri “Susu”. Tidak cocok, jadi masuk kolam."],
  ["nama LIKE '%Kopi%'", "Es Kopi Hitam", "Es Kopi Hitam, namanya memuat “Kopi”. Cocok, jadi lolos."],
  ["nama NOT LIKE '%Susu%'", "Teh Susu", "Teh Susu, namanya memuat “Susu”. Tidak cocok, jadi masuk kolam."],
  ["nama NOT LIKE '%Susu%'", "Matcha", "Matcha, namanya tidak memuat “Susu”. Cocok, jadi lolos."],
  ["nama LIKE '%susu%'", "Teh Susu", "Teh Susu, namanya tidak memuat “susu”. Huruf besar dan kecil dibedakan, jadi masuk kolam."],
  ["nama ILIKE '%susu%'", "Teh Susu", "Teh Susu, namanya memuat “susu”. Cocok, jadi lolos."],
  ["nama LIKE 'Teh'", "Teh Susu", "Teh Susu, namanya tidak sama persis dengan “Teh”. Tidak cocok, jadi masuk kolam."],
  ["nama LIKE 'M_tcha'", "Matcha", "Matcha, namanya sesuai pola “M_tcha”. Cocok, jadi lolos."],

  ["kategori = 'kopi' OR harga < 15000", "Teh Melati", "Teh Melati: kategorinya kopi? Tidak. Harganya di bawah 15.000? Ya. Cukup satu yang cocok, jadi lolos."],
  ["kategori = 'kopi' OR harga < 15000", "Matcha", "Matcha: kategorinya kopi? Tidak. Harganya di bawah 15.000? Tidak. Tidak ada yang cocok, jadi masuk kolam."],
  ["kategori != 'makanan' AND harga <= 16000", "Teh Susu", "Teh Susu: kategorinya bukan makanan? Ya. Harganya 16.000 ke bawah? Ya. Semuanya cocok, jadi lolos."],
  ["kategori != 'makanan' AND harga <= 16000", "Kopi Susu", "Kopi Susu: kategorinya bukan makanan? Ya. Harganya 16.000 ke bawah? Tidak. Harus cocok semua, jadi masuk kolam."],
  // Lebih dari dua syarat: hanya yang menentukan yang disebut, supaya kalimatnya tetap dua baris.
  ["kategori != 'makanan' AND harga > 15000 AND harga < 20000", "Kopi Susu", "Kopi Susu: harganya di bawah 20.000? Tidak. Harus cocok semua, jadi masuk kolam."],
  ["kategori != 'makanan' AND harga > 15000 AND harga < 20000", "Teh Susu", "Teh Susu: ketiga syaratnya cocok, jadi lolos."],
  ["id = 1 OR id = 2 OR harga >= 25000", "Croissant", "Croissant: harganya 25.000 ke atas? Ya. Cukup satu yang cocok, jadi lolos."],
  ["id = 1 OR id = 2 OR harga >= 25000", "Americano", "Americano: tidak satu pun dari ketiga syaratnya cocok, jadi masuk kolam."],

  ["NOT kategori = 'kopi'", "Matcha", "Matcha: kategorinya kopi? Tidak. NOT membalik jawabannya, jadi lolos."],
  ["NOT (kategori = 'kopi' AND harga > 20000)", "Kopi Susu Gula Aren", "Kopi Susu Gula Aren: semua syarat di dalam kurung cocok? Ya. NOT membalik jawabannya, jadi masuk kolam."],
  ["NOT (kategori = 'kopi' OR harga > 20000)", "Teh Susu", "Teh Susu: salah satu syarat di dalam kurung cocok? Tidak. NOT membalik jawabannya, jadi lolos."],
  ["(kategori = 'kopi' OR kategori = 'makanan') AND harga > 20000", "Croissant", "Croissant: salah satu syarat di dalam kurung cocok? Ya. Harganya di atas 20.000? Ya. Semuanya cocok, jadi lolos."],

  ["harga * 2 > 30000", "Kopi Susu", "Kopi Susu. Syaratnya cocok, jadi lolos."],
];

const pelanggan: [string, string, string][] = [
  ["kota = 'Sleman'", "Dimas", "Dimas, kotanya belum diisi. Jawabannya tidak diketahui, jadi masuk kolam."],
  ["kota != 'Sleman'", "Dimas", "Dimas, kotanya belum diisi. Jawabannya tidak diketahui, jadi masuk kolam."],
  ["kota NOT IN ('Sleman', 'Bantul')", "Dimas", "Dimas, kotanya belum diisi. Jawabannya tidak diketahui, jadi masuk kolam."],
  ["kota = NULL", "Dimas", "Dimas, kotanya belum diisi. Jawabannya tidak diketahui, jadi masuk kolam."],
  ["kota = NULL", "Ayu", "Ayu, kotanya Sleman. Dibandingkan dengan NULL, jawabannya tidak diketahui, jadi masuk kolam."],
  ["kota NOT IN ('Bantul', NULL)", "Ayu", "Ayu, kotanya Sleman. Ada NULL di daftarnya, jawabannya tidak diketahui, jadi masuk kolam."],
  ["kota IS NULL", "Dimas", "Dimas, kotanya belum diisi. Cocok, jadi lolos."],
  ["kota IS NULL", "Ayu", "Ayu, kotanya sudah diisi, yaitu Sleman. Tidak cocok, jadi masuk kolam."],
  ["kota IS NOT NULL", "Ayu", "Ayu, kotanya sudah diisi, yaitu Sleman. Cocok, jadi lolos."],
  ["kota IS NOT NULL", "Dimas", "Dimas, kotanya belum diisi. Tidak cocok, jadi masuk kolam."],
  ["kota != 'Bantul' OR kota IS NULL", "Dimas", "Dimas: kotanya bukan Bantul? Tidak diketahui. Kotanya belum diisi? Ya. Cukup satu yang cocok, jadi lolos."],
  ["kota != 'Bantul' OR kota = NULL", "Dimas", "Dimas: kotanya bukan Bantul? Tidak diketahui. Kotanya sama dengan NULL? Tidak diketahui. Tidak ada yang pasti cocok, jadi masuk kolam."],
  ["nama LIKE 'Dima%' AND kota IN ('Sleman')", "Dimas", "Dimas: namanya diawali “Dima”? Ya. Kotanya ada di daftar? Tidak diketahui. Harus cocok semua, jadi masuk kolam."],
  ["NOT kota = 'Sleman'", "Dimas", "Dimas: kotanya Sleman? Tidak diketahui. NOT tidak bisa membalik itu, jadi masuk kolam."],
];

describe("menu", () => {
  it.each(menu)("%s, %s", async (where, name, text) => { expect(await says("menu", where, name)).toBe(text); });
});
describe("pelanggan", () => {
  it.each(pelanggan)("%s, %s", async (where, name, text) => { expect(await says("pelanggan", where, name)).toBe(text); });
});

it("tanggal dan baris tanpa nama", async () => {
  const trace = await engine.trace("SELECT id FROM pesanan WHERE tanggal BETWEEN '2026-12-01' AND '2026-12-07'");
  const at = (tested: number) => testCaption(stageAt(trace, { step: 1, tested }).gate!);
  expect(at(0)).toBe("Pesanan 1, tanggalnya 2026-12-01. Tepat di batas, dan tanggal batasnya ikut, jadi lolos.");
  expect(at(6)).toBe("Pesanan 7, tanggalnya 2026-12-08. Di luar 2026-12-01 sampai 2026-12-07, jadi masuk kolam.");
});
