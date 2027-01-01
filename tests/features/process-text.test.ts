import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { gateText, prettyTest } from "@/features/animation/condition-text";
import { captionOf, testCaption } from "@/features/animation/process-text";
import { explainCheck } from "@/features/exercise/messages";
import { kedaiSenjaMinggu } from "@/content/seeds/kedai-senja-minggu";
import { checkAnswer } from "@/engine/grade";
import { askAbout, settled, stageAt } from "@/stage/process";
import { createTestEngine, type TestEngine } from "@/tests/engine/setup";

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
    expect(await say(`${from}harga > 15000`, 1, 0)).toBe("Kopi Susu, harganya 20.000. Cocok, jadi lolos.");
    expect(await say(`${from}harga > 15000`, 1, 3)).toBe("Americano, harganya 15.000. Tidak cocok, jadi masuk kolam.");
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
    expect(await say(kecil, 1, 0)).toBe("Pesanan 1, totalnya 75.000. Tidak cocok, jadi masuk kolam.");
  });

  it("kesalahan lain menyebut barisnya", async () => {
    expect(await say(`${from}harga > 24000`, 1)).toBe(
      "Kopi Susu, Americano, dan Kopi Susu Gula Aren terbuang di sini, padahal diminta soal.");
    expect(await say(`${from}harga > 1000`, 1)).toBe("Teh Melati lolos di sini, padahal tidak diminta soal.");
  });

  it("NULL dijelaskan", async () => {
    const semua = "SELECT nama FROM pelanggan";
    expect(await say("SELECT nama FROM pelanggan WHERE kota <> 'Solo'", 1, undefined, semua)).toBe(
      "Dimas terbuang karena kotanya belum diisi (NULL). Jawaban syaratnya tidak diketahui, dan WHERE hanya meloloskan yang pasti cocok.");
  });

  it.each([
    // Tanda = selalu cocok dengan nilai yang sama, jadi bukan soal angka batas.
    ["menu", "kategori = 'non-kopi'", "nama = 'Matcha'", "Teh Melati lolos di sini, padahal tidak diminta soal."],
    ["menu", "harga BETWEEN 15000 AND 20000", "harga BETWEEN 15000 AND 19000",
      "Kopi Susu harganya tepat 20.000. BETWEEN ikut menghitung angka batasnya, jadi barisnya lolos, padahal tidak diminta."],
    ["menu", "harga NOT BETWEEN 12000 AND 25000", "harga > 23000",
      "Croissant harganya tepat 25.000. NOT BETWEEN tidak menghitung angka batasnya, jadi barisnya terbuang."],
    ["menu", "harga > 10000 AND harga <= 20000", "harga < 20000",
      "Kopi Susu harganya tepat 20.000. Tanda <= ikut menghitung angka yang sama, jadi barisnya lolos, padahal tidak diminta."],
    // Tepat di dua batas: tidak bisa dipastikan yang mana yang keliru, jadi keduanya disebut.
    ["menu", "id BETWEEN 1 AND 5 AND harga <= 20000", "id BETWEEN 1 AND 5 AND harga < 20000",
      "Kopi Susu: idnya 1 sampai 5? Ya. Harganya 20.000 ke bawah? Ya. Semuanya cocok, jadi lolos, padahal tidak diminta soal."],
    ["menu", "harga BETWEEN 25000 AND 18000", "harga BETWEEN 18000 AND 25000",
      "Tidak ada angka yang mulai dari 25.000 dan berhenti di 18.000, jadi semua baris terbuang."],
    ["menu", "nama LIKE 'teh%'", "nama LIKE 'Teh%'",
      "Teh Melati, namanya tidak diawali “teh”. Huruf besar dan kecil dibedakan, jadi terbuang, padahal diminta soal."],
    ["menu", "nama LIKE '%susu' AND harga > 1000", "nama LIKE '%Susu'",
      "Kopi Susu, namanya tidak diakhiri “susu”. Huruf besar dan kecil dibedakan, jadi terbuang, padahal diminta soal."],
    ["menu", "kategori = 'Kopi'", "kategori = 'kopi'",
      "Kopi Susu, kategorinya kopi, bukan Kopi. Huruf besar dan kecil dibedakan, jadi terbuang, padahal diminta soal."],
    ["menu", "kategori = 'kopi' OR harga < 15000", "kategori = 'kopi'",
      "Teh Melati: kategorinya kopi? Tidak. Harganya di bawah 15.000? Ya. Cukup satu yang cocok, jadi lolos, padahal tidak diminta soal."],
    // AND dikerjakan lebih dulu, juga tanpa tanda kurung.
    ["pelanggan", "kota != 'Sleman' OR kota IS NULL AND nama != 'Citra'", "(kota != 'Sleman' OR kota IS NULL) AND nama != 'Citra'",
      "Citra: kotanya bukan Sleman? Ya. Semua syarat yang disambung AND cocok? Tidak. Cukup satu yang cocok, jadi lolos, padahal tidak diminta soal."],
    ["menu", "nama = '%Susu%'", "nama LIKE '%Susu%'",
      "Tanda = tidak mengenal pola. Syarat ini hanya cocok dengan nama yang persis tertulis “%Susu%”."],
    ["menu", "nama LIKE 'Teh' AND harga > 1000", "nama LIKE 'Teh%'",
      "Polanya tidak memakai % atau _, jadi hanya cocok dengan nama yang persis “Teh”."],
    ["pelanggan", "kota IN ('Bantul, Yogyakarta')", "kota IN ('Bantul', 'Yogyakarta')",
      "Daftarnya hanya berisi satu teks, yaitu “Bantul, Yogyakarta”. Tiap nilai butuh petiknya sendiri."],
    ["pelanggan", "kota = 'NULL'", "kota IS NULL",
      "'NULL' dengan petik adalah teks biasa. Yang belum diisi dicari dengan IS NULL, tanpa petik."],
    ["pelanggan", "kota NOT IN ('Sleman', NULL)", "kota NOT IN ('Sleman')",
      "Ada NULL di dalam NOT IN, jadi jawabannya tidak pernah pasti cocok. Tidak ada baris yang lolos dari syarat ini."],
    ["menu", "nama LIKE '%Susu'", "nama LIKE '%Susu%'",
      "Kopi Susu Gula Aren, namanya tidak diakhiri “Susu”. Tidak cocok, jadi terbuang, padahal diminta soal."],
    ["pelanggan", "kota = NULL", "kota IS NULL", "Dibandingkan dengan NULL, jawabannya selalu tidak diketahui. Jadi tidak ada baris yang lolos."],
    ["pelanggan", "kota != 'Sleman' OR kota = NULL", "kota != 'Sleman' OR kota IS NULL",
      "Dimas: kotanya bukan Sleman? Tidak diketahui. Kotanya sama dengan NULL? Tidak diketahui. Tidak ada yang pasti cocok, jadi terbuang, padahal diminta soal."],
  ])("penyebab di %s: %s", async (table, wrong, right, text) => {
    const query = (where: string) => `SELECT nama FROM ${table} WHERE ${where}`;
    expect(await say(query(wrong), 1, undefined, query(right))).toBe(text);
  });

  it.each([
    ["harga > 15000", 2, "Matcha, harganya 30.000. Cocok, jadi lolos."],
    ["harga > 15000", 6, "Teh Melati, harganya 12.000. Tidak cocok, jadi masuk kolam."],
    ["harga > 15000", 4, "Americano harganya tepat 15.000. Tanda > tidak menghitung angka yang sama, jadi barisnya terbuang."],
    ["harga > 24000", 1, "Kopi Susu, harganya 20.000. Tidak cocok, jadi terbuang, padahal diminta soal."],
    ["harga > 1000", 6, "Teh Melati, harganya 12.000. Cocok, jadi lolos, padahal tidak diminta soal."],
  ])("baris yang ditanyakan: %s, baris %i", async (where, id, text) => {
    const check = await checkAnswer(from + where, { solution: promo, ordered: false, hiddenData: "SELECT 1" }, engine);
    const trace = check.trace!;
    expect(captionOf(check, askAbout(trace, settled(trace, 1), `menu:(0,${id})`)).text).toBe(text);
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
  expect(prettyTest("46666.666666666667 < 50000")).toBe("46.666,67 < 50.000");
});

it("syarat gabungan yang panjang diringkas menjadi jawaban tiap bagiannya", async () => {
  const gate = async (where: string, tested: number) => gateText(stageAt(await engine.trace(from + where), { step: 1, tested }).gate!.test!);
  const loose = "kategori = 'kopi' OR kategori = 'non-kopi' AND harga < 16000";
  expect(await gate(loose, 0)).toBe("ya OR (tidak AND tidak)");
  expect(await gate(loose, 1)).toBe("tidak OR (ya AND tidak)");
  expect(await gate("NOT (kategori = 'non-kopi' OR kategori = 'makanan' OR harga > 20000)", 0)).toBe("NOT (tidak OR tidak OR tidak)");
  expect(await gate("kategori = 'kopi' OR harga > 20000", 0)).toBe("'kopi' = 'kopi' OR 20.000 > 20.000");
});

it("di Materi, ujian tiap baris menyebut nilainya", async () => {
  const says = async (sql: string, tested: number) => testCaption(stageAt(await engine.trace(sql), { step: 1, tested }).gate!);
  const demo = "SELECT nama FROM menu WHERE kategori = 'kopi'";
  expect(await says(demo, 0)).toBe("Kopi Susu, kategorinya kopi. Cocok, jadi lolos.");
  expect(await says(demo, 1)).toBe("Matcha, kategorinya non-kopi. Tidak cocok, jadi masuk kolam.");
  expect(await says("SELECT nama FROM menu WHERE harga > 15000", 3)).toBe("Americano, harganya 15.000. Tidak cocok, jadi masuk kolam.");
  expect(await says("SELECT nama FROM pelanggan WHERE kota = 'Sleman'", 3)).toBe("Dimas, kotanya belum diisi. Jawabannya tidak diketahui, jadi masuk kolam.");
});

describe("GROUP BY", () => {
  let week: TestEngine;
  beforeAll(async () => { week = await createTestEngine(kedaiSenjaMinggu); });
  afterAll(async () => { await week.close(); });
  const tell = async (sql: string, step: number, solution = sql, tested?: number) => {
    const check = await checkAnswer(sql, { solution, ordered: false, hiddenData: "SELECT 1" }, week);
    return captionOf(check, tested === undefined ? settled(check.trace!, step) : { step, tested }).text;
  };
  const daily = "SELECT tanggal, SUM(total) AS penjualan FROM pesanan GROUP BY tanggal";
  const pairs = "SELECT tanggal, bayar, COUNT(*) AS banyak FROM pesanan GROUP BY tanggal, bayar";
  const cities = (count: string) => `SELECT kota, ${count} AS banyak FROM pelanggan GROUP BY kota`;

  it("baris naik, notanya terisi, lalu menjadi hasil", async () => {
    expect(await tell(daily, 0)).toBe("Semua baris di tabel pesanan diambil.");
    expect(await tell(daily, 1, daily, 0)).toBe("Tiap tanggal punya nampan sendiri. Baris yang tanggalnya sama naik ke nampan yang sama.");
    expect(await tell(daily, 1)).toBe("`SUM(total)` menjumlahkan total di tiap nampan.");
    expect(await tell(daily, 2)).toBe("Empat nampan menjadi empat baris hasil, sama dengan yang diminta.");
    expect(await tell(pairs, 1, pairs, 0)).toBe("Satu nampan untuk tiap pasangan tanggal dan bayar. NULL juga punya nampan sendiri.");
    expect(await tell("SELECT kategori, COUNT(*) FROM menu GROUP BY kategori", 1)).toBe("`COUNT(*)` menghitung baris di tiap nampan. Di nampan kopi ada 4 baris.");
    expect(await tell("SELECT kategori, MIN(harga), MAX(harga) FROM menu GROUP BY kategori", 1)).toContain("satu nota dengan dua hitungan");
  });

  it("penyebabnya: kolom pengelompok yang salah, atau COUNT yang melewati NULL", async () => {
    expect(await tell("SELECT tanggal, SUM(total) AS penjualan FROM pesanan GROUP BY tanggal, id", 1, daily))
      .toBe("Kelompoknya terlalu kecil: ada 10, padahal yang diminta 4. Kolom id tidak perlu ada di GROUP BY.");
    expect(await tell("SELECT tanggal, MIN(bayar) AS bayar, COUNT(*) AS banyak FROM pesanan GROUP BY tanggal", 1, pairs))
      .toBe("Kelompoknya terlalu besar: ada 4, padahal yang diminta 7. Kolom bayar belum ada di GROUP BY.");
    expect(await tell(cities("COUNT(kota)"), 1, cities("COUNT(*)"))).toBe("`COUNT(kota)` melewati NULL. Di nampan NULL ada 2 baris, tetapi notanya 0.");
    expect(await tell("SELECT tanggal, MAX(total) AS penjualan FROM pesanan GROUP BY tanggal", 1, daily))
      .toBe("Nampannya sudah benar, hitungannya belum. Periksa nota 2027-01-04, 2027-01-05, dan 2027-01-06.");
  });

  it("penilaiannya memakai alasan yang sama, dan menyebut kelompoknya", async () => {
    const judge = async (sql: string, solution: string) =>
      explainCheck(await checkAnswer(sql, { solution, ordered: false, hiddenData: "SELECT 1" }, week), sql, { takeaway: "", table: "pesanan", solution }).detail;
    expect(await judge(`${daily}, id`, daily)).toBe("Kelompoknya terlalu kecil: ada 10, padahal yang diminta 4. Kolom id tidak perlu ada di GROUP BY.");
    expect(await judge(pairs.replace("COUNT(*)", "COUNT(bayar)"), pairs)).toBe("Barisnya sudah benar, isi kolom banyak belum. Di baris 2027-01-06 · NULL harusnya 1, bukan 0.");
    expect(await judge(pairs.replace("GROUP", "WHERE bayar IS NOT NULL GROUP"), pairs)).toBe("1 baris terbuang di WHERE, padahal harus ikut dihitung. 1 baris hilang: 2027-01-06 · NULL.");
  });
});

describe("WHERE dan HAVING bersama GROUP BY", () => {
  let week: TestEngine;
  beforeAll(async () => { week = await createTestEngine(kedaiSenjaMinggu); });
  afterAll(async () => { await week.close(); });
  const daily = "SELECT tanggal, SUM(total) AS uang FROM pesanan";
  const cash = `${daily} WHERE bayar = 'tunai' GROUP BY tanggal`;
  const rich = `${daily} GROUP BY tanggal HAVING SUM(total) >= 90000`;
  const checked = (sql: string, solution: string) => checkAnswer(sql, { solution, ordered: false, hiddenData: "SELECT 1" }, week);
  const tell = async (sql: string, step: number, solution = sql, tested?: number) => {
    const check = await checked(sql, solution);
    return captionOf(check, tested === undefined ? settled(check.trace!, step) : { step, tested }).text;
  };
  const judge = async (sql: string, solution: string) => explainCheck(await checked(sql, solution), sql, { takeaway: "", table: "pesanan", solution }).detail;

  it("yang benar: baris diuji dulu, sisanya naik nampan, lalu nampannya diuji", async () => {
    expect(await tell(cash, 1)).toBe("Setiap baris diuji. 5 lolos, 5 terbuang.");
    expect(await tell(cash, 2, cash, 0)).toBe("Hanya baris yang lolos yang naik ke nampan, satu nampan untuk tiap tanggal. Tanggal 2027-01-05 tidak punya nampan, karena semua barisnya di kolam.");
    expect(await tell(rich, 2, rich, 2)).toBe("Tanggal 2027-01-06, SUM(total)-nya 83.000. Tidak cocok, jadi masuk kolam.");
    expect(await tell(rich, 2)).toBe("`HAVING` menguji nampannya, bukan barisnya. Tiga lolos, satu terbuang bersama isinya.");
    expect(await tell(rich.replace("90000", "999999"), 2)).toBe("`HAVING` menguji nampannya, bukan barisnya. Tidak ada nampan yang lolos.");
    expect(await tell(rich, 3)).toBe("Tiga nampan menjadi tiga baris hasil, sama dengan yang diminta.");
  });

  it("lupa WHERE: baris yang berlebih disebut, di panggung dan di penilaian", async () => {
    const forgotten = `${daily} GROUP BY tanggal`;
    expect(await tell(forgotten, 1, cash)).toBe("Pesanan 10, pesanan 12, pesanan 13, dan 2 lainnya ikut naik ke nampan, padahal tidak diminta soal.");
    expect(await judge(forgotten, cash)).toBe("5 baris ikut dihitung, padahal tidak diminta. Isi kolom uang belum benar. Di baris 2027-01-04 harusnya 65.000, bukan 140.000. 1 baris tidak diminta: 2027-01-05.");
  });

  it("syarat untuk total ditulis di WHERE", async () => {
    const early = `${daily} WHERE total >= 90000 GROUP BY tanggal`;
    const why = "WHERE menguji barisnya satu per satu, sebelum ada yang dihitung. Syarat untuk hitungan tiap kelompok ditulis di HAVING.";
    expect(await tell(early, 1, rich)).toBe(why);
    expect(await judge(early, rich)).toBe(why);
  });

  it("nampan yang salah: tepat di batas, atau belum diuji sama sekali", async () => {
    expect(await tell(rich.replace(">=", ">"), 2, rich)).toBe("Tanggal 2027-01-07 SUM(total)-nya tepat 90.000. Tanda > tidak menghitung angka yang sama, jadi nampannya terbuang.");
    expect(await tell(`${daily} GROUP BY tanggal`, 1, rich)).toBe("Tanggal 2027-01-06 tidak diminta soal. Belum ada HAVING yang mengujinya.");
  });

  it("nampan yang ditanyakan dijelaskan sendiri", async () => {
    const check = await checked(rich, rich);
    expect(captionOf(check, askAbout(check.trace!, settled(check.trace!, 2), "group:1")).text).toBe("Tanggal 2027-01-04, SUM(total)-nya 140.000. Cocok, jadi nampannya lolos.");
  });
});

describe("ORDER BY dan LIMIT setelah GROUP BY", () => {
  let week: TestEngine;
  beforeAll(async () => { week = await createTestEngine(kedaiSenjaMinggu); });
  afterAll(async () => { await week.close(); });
  const checked = (sql: string, solution = sql) => checkAnswer(sql, { solution, ordered: true, hiddenData: "SELECT 1" }, week);
  const tell = async (sql: string, step: number, solution = sql) => {
    const check = await checked(sql, solution);
    return captionOf(check, settled(check.trace!, step)).text;
  };
  const judge = async (sql: string, solution: string) => explainCheck(await checked(sql, solution), sql, { takeaway: "", table: "pesanan", solution }).detail;
  const daily = "SELECT tanggal, SUM(total) AS penjualan FROM pesanan GROUP BY tanggal";
  const best = `${daily} ORDER BY penjualan DESC`;
  const portions = "SELECT menu_id, SUM(jumlah) AS porsi FROM item_pesanan GROUP BY menu_id";
  const top = `${portions} ORDER BY porsi DESC LIMIT 3`;

  it("hasilnya belum urut, lalu ORDER BY menukar tempatnya", async () => {
    expect(await tell(best, 2)).toBe("Empat nampan menjadi empat baris hasil. Urutannya belum diatur.");
    expect(await tell(best, 3)).toBe("Urutannya penjualan terbesar dulu. Sama dengan yang diminta.");
    expect(await tell(top, 3)).toBe("`ORDER BY` menukar tempat barisnya: porsi terbesar dulu.");
    expect(await tell(`${daily} ORDER BY tanggal DESC LIMIT 1`, 3)).toBe("`ORDER BY` menukar tempat barisnya: tanggal paling akhir dulu.");
    expect(await tell("SELECT kategori, COUNT(*) AS banyak FROM menu GROUP BY kategori ORDER BY banyak DESC, kategori", 3))
      .toBe("Urutannya banyak terbesar dulu, lalu kategori dari A. Sama dengan yang diminta.");
    expect(await tell(`${daily} ORDER BY COUNT(*) LIMIT 1`, 3)).toBe("`ORDER BY` menukar tempat barisnya.");
  });

  it("LIMIT mengambil yang teratas", async () => {
    expect(await tell(top, 4)).toBe("`LIMIT 3` mengambil tiga baris teratas. Dua di bawahnya tidak ikut ke hasil.");
    expect(await tell(`${best} LIMIT 9`, 4)).toBe("Barisnya hanya empat, jadi `LIMIT 9` tidak memotong apa pun.");
    expect(await tell(`${best} LIMIT 2 OFFSET 1`, 4)).toBe("`LIMIT 2 OFFSET 1` mengambil dua baris. Dua lainnya tidak ikut ke hasil.");
    expect(await tell(`${best} LIMIT 0`, 4)).toBe("`LIMIT 0` tidak mengambil satu baris pun.");
  });

  it("LIMIT yang memotong baris yang diminta: arahnya, atau jumlahnya", async () => {
    expect(await tell(`${portions} ORDER BY porsi LIMIT 3`, 4, top)).toBe("Menu 1 dan menu 2 terpotong, padahal diminta soal. Periksa urutannya.");
    expect(await tell(top.replace("3", "2"), 4, top)).toBe("Menu 4 terpotong, padahal diminta soal. LIMIT-nya terlalu kecil.");
    expect(await tell(top.replace("3", "4"), 4, top)).toMatch(/^Menu [38] ikut diambil, padahal tidak diminta soal\. LIMIT-nya terlalu besar\.$/);
  });

  it("penilaiannya", async () => {
    expect(await judge(daily, best)).toBe("Isinya sudah sama, urutan barisnya belum. Belum ada ORDER BY yang mengaturnya.");
    expect(await judge(best.replace(" DESC", ""), best)).toBe("Isinya sudah sama, urutan barisnya belum. Yang paling atas harusnya 2027-01-04.");
    expect(await judge(`${daily} ORDER BY COUNT(*) = 3 DESC, penjualan`, best)).toBe("Isinya sudah sama, urutan barisnya belum. Di tempat kedua harusnya 2027-01-05.");
    expect(await judge(top.replace(" LIMIT 3", ""), top)).toMatch(/^2 baris tidak diminta: .+\. Soal hanya meminta 3 baris\.$/);
    expect(await judge(`${portions} ORDER BY porsi LIMIT 3`, top)).toMatch(/^2 baris hilang: menu 2, menu 1\. 2 baris tidak diminta: /);
    expect(await tell(best.replace(" DESC", ""), 3, best)).toBe("Hasilmu 4 baris. Isinya sudah sama dengan yang diminta, urutannya belum.");
  });
});

describe("hitungan tanpa GROUP BY", () => {
  let week: TestEngine;
  beforeAll(async () => { week = await createTestEngine(kedaiSenjaMinggu); });
  afterAll(async () => { await week.close(); });

  const drawer = "SELECT COUNT(*) AS banyak, SUM(total) AS uang FROM pesanan WHERE bayar = 'tunai'";
  const check = (sql: string, solution = sql) => checkAnswer(sql, { solution, ordered: false, hiddenData: "SELECT 1" }, week);
  const say = async (sql: string, step: number, tested?: number, solution = sql) => {
    const result = await check(sql, solution);
    return captionOf(result, tested === undefined ? settled(result.trace!, step) : { step, tested }).text;
  };

  it("barisnya naik dulu, lalu tiap fungsi dijelaskan", async () => {
    const sql = "SELECT COUNT(*), COUNT(bayar), SUM(total), AVG(total), MAX(total) FROM pesanan";
    expect(await Promise.all([0, 1, 2, 3, 4, 5].map((tested) => say(sql, 1, tested)))).toEqual([
      "Tidak ada `GROUP BY`, jadi semua baris naik ke satu nampan.",
      "`COUNT(*)` menghitung barisnya. Isinya tidak dilihat. Ada 10 baris.",
      "`COUNT(bayar)` menghitung baris yang bayarnya terisi. Ada 9. NULL dilewati: pesanan 17.",
      "`SUM(total)` menjumlahkan isi kolom total dari semua baris.",
      "`AVG(total)` membagi jumlah total dengan banyaknya, yaitu 10 baris.",
      "`MAX(total)` membandingkan semua total, lalu memilih yang terbesar: pesanan 18.",
    ]);
    expect(await say(sql, 2)).toBe("Satu nampan menjadi satu baris hasil, sama dengan yang diminta.");
    expect(await say("SELECT MIN(tanggal), SUM(DISTINCT total) FROM pesanan", 1, 1)).toBe("`MIN(tanggal)` membandingkan semua tanggal, lalu memilih yang paling awal: 2027-01-04, ada di 3 baris.");
    expect(await say("SELECT SUM(DISTINCT total) FROM pesanan", 1)).toBe("`SUM(DISTINCT total)` memakai isi yang sama sekali saja. Dari 10 baris, 9 yang dipakai.");
  });

  it("hitungan yang salah menyebut kolomnya", async () => {
    const solution = "SELECT SUM(total) AS penjualan FROM pesanan";
    const sql = "SELECT COUNT(total) AS penjualan FROM pesanan";
    expect(await say(sql, 1, undefined, solution)).toBe("`COUNT(total)` menghitung baris yang totalnya terisi. Ada 10. Untuk penjualan, soal meminta hitungan yang lain.");
    expect(explainCheck(await check(sql, solution), sql, { takeaway: "", table: "pesanan", solution }).detail).toBe("Isi kolom penjualan belum benar. Harusnya 413.000, bukan 10.");
  });

  it("baris yang salah: lupa WHERE, atau WHERE yang membuang semuanya", async () => {
    const forgot = "SELECT COUNT(*) AS banyak, SUM(total) AS uang FROM pesanan";
    expect(await say(forgot, 1, 0, drawer)).toBe("Pesanan 10, pesanan 12, pesanan 13, dan 2 lainnya ikut naik ke nampan, padahal tidak diminta soal.");
    expect(explainCheck(await check(forgot, drawer), forgot, { takeaway: "", table: "pesanan", solution: drawer }).detail)
      .toBe("Yang dihitung 10 baris, padahal seharusnya 5. Isi kolom banyak dan uang belum benar. Untuk banyak, harusnya 5, bukan 10.");
    const capital = drawer.replace("tunai", "Tunai");
    expect(await say(capital, 1, undefined, drawer)).toContain("Huruf besar dan kecil dibedakan");
    expect(await say(capital, 2, 0, drawer)).toBe("Tidak ada baris yang lolos, jadi nampannya kosong.");
    expect(await say(capital, 2, 1, drawer)).toBe("Nampannya kosong, jadi `COUNT(*)` menghasilkan 0.");
    expect(await say(capital, 2, 2, drawer)).toBe("Tidak ada yang bisa dihitung, jadi `SUM(total)` menghasilkan NULL.");
  });
});
