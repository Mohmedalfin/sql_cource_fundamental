import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { captionOf, prettyTest, testCaption } from "../../app/_ui/process-text";
import { checkAnswer } from "../../engine/grade";
import { settled, stageAt } from "../../stage/process";
import { createTestEngine, type TestEngine } from "../engine/setup";

let engine: TestEngine;
beforeAll(async () => { engine = await createTestEngine(); });
afterAll(async () => { await engine.close(); });

const promo = "SELECT nama, harga FROM menu WHERE harga >= 15000";
async function say(sql: string, step: number, tested?: number, solution = promo) {
  const check = await checkAnswer(sql, { solution, ordered: false, hiddenData: "SELECT 1" }, engine);
  const moment = tested === undefined ? settled(check.trace!, step) : { step, tested };
  return captionOf(check, moment).text;
}
const from = "SELECT nama, harga FROM menu WHERE ";

describe("keterangan tiap langkah", () => {
  it("FROM dan WHERE yang sedang menguji", async () => {
    expect(await say(`${from}harga > 15000`, 0)).toBe("Semua baris di tabel menu diambil dulu. Belum ada yang dibuang.");
    expect(await say(`${from}harga > 15000`, 1, 0)).toBe("Gerbang WHERE menguji Kopi Susu. Syaratnya cocok, jadi lolos.");
    expect(await say(`${from}harga > 15000`, 1, 3)).toBe("Gerbang WHERE menguji Americano. Syaratnya tidak cocok, jadi masuk kolam.");
  });

  it("WHERE yang tidak salah dihitung saja", async () => {
    expect(await say(promo, 1)).toBe("Setiap baris diuji. 5 lolos, 1 terbuang.");
  });

  it("nilai tepat di batas dijelaskan lewat tandanya", async () => {
    expect(await say(`${from}harga > 15000`, 1)).toBe(
      "Americano harganya tepat 15.000. Tanda > tidak menghitung angka yang sama, jadi barisnya terbuang.");
    const hemat = "SELECT nama, harga FROM menu WHERE harga < 20000";
    expect(await say(`${from}harga <= 20000`, 1, undefined, hemat)).toBe(
      "Kopi Susu harganya tepat 20.000. Tanda <= ikut menghitung angka yang sama, jadi barisnya lolos, padahal tidak diminta.");
  });

  it("baris tanpa nama ditulis dengan huruf besar di awal kalimat", async () => {
    const kecil = "SELECT id, total FROM pesanan WHERE total <= 40000";
    expect(await say(kecil.replace("<=", "<"), 1, undefined, kecil)).toBe(
      "Pesanan 2 totalnya tepat 40.000. Tanda < tidak menghitung angka yang sama, jadi barisnya terbuang.");
    expect(await say(kecil.replace("<= 40000", "< 1000"), 1, undefined, kecil)).toBe(
      "Pesanan 2 dan pesanan 3 terbuang di sini, padahal diminta soal.");
    expect(await say(kecil, 1, 0)).toContain("menguji pesanan 1.");
  });

  it("kesalahan lain menyebut barisnya", async () => {
    expect(await say(`${from}harga > 24000`, 1)).toBe(
      "Kopi Susu, Americano, dan Kopi Susu Gula Aren terbuang di sini, padahal diminta soal.");
    expect(await say(`${from}harga > 1000`, 1)).toBe("Teh Melati lolos di sini, padahal tidak diminta soal.");
  });

  it("NULL dijelaskan", async () => {
    const semua = "SELECT nama FROM pelanggan";
    expect(await say("SELECT nama FROM pelanggan WHERE kota <> 'Solo'", 1, undefined, semua)).toBe(
      "Dimas terbuang karena kotanya belum diisi (NULL). NULL tidak bisa dibandingkan, jadi syaratnya tidak pernah benar.");
  });

  it("LIMIT yang memotong baris yang diminta", async () => {
    expect(await say(`${promo} ORDER BY id LIMIT 4`, 4)).toBe("Kopi Susu Gula Aren terpotong LIMIT, padahal diminta soal.");
  });

  it("langkah terakhir membandingkan hasil dengan permintaan", async () => {
    expect(await say(promo, 2)).toBe("Hasilmu 5 baris, sama dengan yang diminta.");
    expect(await say(`${from}harga > 15000`, 2)).toContain("Hasilmu 4 baris.");
  });
});

it("angka di gerbang memakai titik, teks tidak diubah", () => {
  expect(prettyTest("15000 > 15000")).toBe("15.000 > 15.000");
  expect(prettyTest("'20000' = 'kopi 15000' AND 1500 < 900")).toBe("'20000' = 'kopi 15000' AND 1.500 < 900");
});

it("di Materi, ujian tiap baris menyebut nilainya", async () => {
  const says = async (sql: string, tested: number) => testCaption(stageAt(await engine.trace(sql), { step: 1, tested }).gate!);
  const demo = "SELECT nama FROM menu WHERE kategori = 'kopi'";
  expect(await says(demo, 0)).toBe("Kopi Susu, kategorinya kopi. Cocok, jadi lolos.");
  expect(await says(demo, 1)).toBe("Matcha, kategorinya non-kopi. Tidak cocok, jadi masuk kolam.");
  expect(await says("SELECT nama FROM menu WHERE harga > 15000", 3)).toBe("Americano, harganya 15.000. Tidak cocok, jadi masuk kolam.");
  expect(await says("SELECT nama FROM pelanggan WHERE kota = 'Sleman'", 3)).toBe("Dimas, kotanya belum diisi. Tidak cocok, jadi masuk kolam.");
});
