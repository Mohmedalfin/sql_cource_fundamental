import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { lessons } from "../../content/modules";
import { defineLesson } from "../../content/schema";
import { seeds } from "../../content/seeds";
import { checkAnswer, type Difference } from "../../engine/grade";
import { canStage } from "../../stage/process";
import { createTestEngine, type TestEngine } from "../engine/setup";

const where = lessons.find((lesson) => lesson.id === "3.2")!;

describe("defineLesson", () => {
  it.each([
    ["nomor salah", { id: "tiga" }],
    ["tanpa soal", { exercises: [] }],
    ["data awal tidak dikenal", { seed: "kedai-lain" }],
    ["kunci salah ketik", { titel: "WHERE" }],
    ["tanpa ringkasan", { recap: [] }],
    ["soal tanpa petunjuk", { exercises: [{ ...where.exercises[0], hints: [] }] }],
  ])("menolak pelajaran dengan %s", (_, wrong) => {
    expect(() => defineLesson({ ...where, ...wrong } as never)).toThrow();
  });

  it("menyebut pelajaran dan bagian yang salah", () => {
    expect(() => defineLesson({ ...where, title: "" })).toThrow(/3\.2[\s\S]*title/);
  });
});

it("nomor pelajaran tidak ada yang kembar", () => {
  expect(new Set(lessons.map((lesson) => lesson.id)).size).toBe(lessons.length);
});

describe.each(lessons)("pelajaran $id", (lesson) => {
  const { data, hiddenData } = seeds[lesson.seed];
  let engine: TestEngine;
  beforeAll(async () => { engine = await createTestEngine(data); });
  afterAll(async () => { await engine.close(); });

  it("contoh di materi bisa digambar, dan tiap langkahnya dijelaskan", async () => {
    const trace = await engine.trace(lesson.demo.sql);

    expect(canStage(trace)).toBe(true);
    expect(trace.steps.map((step) => step.kind)).toEqual(lesson.demo.steps.map((step) => step.kind));
  });

  it.each(lesson.exercises)("soal $title: solusi benar, isi awal belum benar", async (exercise) => {
    const key = { ...exercise, hiddenData };
    const solved = await checkAnswer(exercise.solution, key, engine);

    expect(solved.verdict).toEqual({ status: "correct" });
    expect(solved.trace?.coverage).toBe("full");
    expect(solved.expected.rows.length).toBeGreaterThan(0);
    if (exercise.starter) {
      expect((await checkAnswer(exercise.starter, key, engine)).verdict.status).not.toBe("correct");
    }
  });
});

/** Jawaban yang benar, yang salah dengan bedanya, dan yang hanya cocok karena kebetulan. */
type Answers = { right: string[]; wrong: [string, Partial<Difference>][]; lucky: string[] };

/** Ditulis sebagai query utuh, karena yang dilatih kolomnya. */
const queries: Record<string, Answers> = {
  "Papan menu": {
    right: ["SELECT nama, kategori, harga FROM menu ORDER BY harga", "SELECT m.nama, m.kategori, m.harga FROM menu AS m"],
    wrong: [
      ["SELECT nama, kategori harga FROM menu", { columns: "different" }],
      ["SELECT nama, harga, kategori FROM menu", { columns: "reordered", missing: [], extra: [] }],
      ["SELECT * FROM menu", { columns: "different" }],
    ],
    lucky: ["SELECT nama, kategori, harga FROM menu LIMIT 10", "SELECT nama, kategori, harga FROM menu WHERE id <= 10"],
  },
  "Kota dulu": {
    right: ["SELECT kota AS kota, nama FROM pelanggan"],
    wrong: [
      ["SELECT nama, kota FROM pelanggan", { columns: "reordered", missing: [], extra: [] }],
      ["SELECT kota nama FROM pelanggan", { columns: "different" }],
      ["SELECT kota, nama FROM pelanggan WHERE kota != ''", { missing: [3, 7], extra: [] }],
    ],
    lucky: ["SELECT kota, nama FROM pelanggan LIMIT 8", "SELECT DISTINCT kota, nama FROM pelanggan WHERE id < 9"],
  },
  "Intip pesanan": {
    right: ["SELECT id, pelanggan_id, tanggal, total FROM pesanan", "SELECT pesanan.* FROM pesanan"],
    wrong: [["SELECT id, tanggal, total FROM pesanan", { columns: "different" }], ["SELECT * FROM menu", { columns: "different" }]],
    lucky: ["SELECT * FROM pesanan LIMIT 8", "SELECT * FROM pesanan WHERE total >= 15000 AND tanggal >= '2026-12-01'"],
  },
  "Rekap kasir": {
    right: ["SELECT p.tanggal, p.total FROM pesanan p"],
    wrong: [["SELECT tanggal total FROM pesanan", { columns: "different" }], ["SELECT * FROM pesanan", { columns: "different" }]],
    lucky: ["SELECT tanggal, total FROM pesanan LIMIT 8", "SELECT tanggal, total FROM pesanan WHERE id < 9"],
  },
  "Kolom yang hilang": {
    right: ["SELECT nama AS nama, kategori AS kategori FROM menu"],
    wrong: [
      ["SELECT nama AS kategori FROM menu", { columns: "different" }],
      ["SELECT nama, nama AS kategori FROM menu", { missing: [], extra: [], values: ["kategori"] }],
    ],
    lucky: ["SELECT nama, kategori FROM menu LIMIT 10", "SELECT nama, kategori FROM menu WHERE id BETWEEN 1 AND 10"],
  },
  "Harga ojek online": {
    right: ["SELECT nama, harga, 2000 + harga harga_online FROM menu"],
    wrong: [
      ["SELECT nama, harga, harga + 2000 FROM menu", { columns: "different" }],
      ["SELECT nama, harga, harga AS harga_online FROM menu", { missing: [], extra: [], values: ["harga_online"] }],
      ["SELECT nama, harga, harga + 200 AS harga_online FROM menu", { missing: [], extra: [], values: ["harga_online"] }],
    ],
    lucky: [
      "SELECT nama, harga, harga + 2000 AS harga_online FROM menu LIMIT 10",
      "SELECT nama, harga, harga + 2000 AS harga_online FROM menu WHERE harga BETWEEN 12000 AND 30000",
    ],
  },
};

/** Hanya syaratnya yang ditulis, sisanya mengikuti solusi soalnya. */
const conditions: Record<string, Answers> = {
  "Menu untuk promo": {
    right: ["harga > 14999", "NOT harga < 15000"],
    wrong: [["harga > 15000", { missing: [3], extra: [] }]],
    lucky: ["harga > 14000", "harga <> 12000 AND harga <> 14000", "id NOT IN (6, 9)", "harga BETWEEN 15000 AND 30000"],
  },
  "Menu hemat": {
    right: ["harga <= 19999", "20000 > harga"],
    wrong: [["harga <= 20000", { missing: [], extra: [0] }]],
    lucky: ["harga <= 18000", "harga < 19000", "harga <= 19000", "id = 4 OR id > 5"],
  },
  "Selain kopi": {
    right: ["kategori != 'kopi'", "NOT kategori = 'kopi'"],
    wrong: [
      ["kategori = 'non-kopi'", { missing: [1, 3, 4], extra: [] }],
      ["kategori <> 'Kopi'", { missing: [], extra: [0, 3, 4, 6] }],
    ],
    lucky: ["id IN (2, 3, 6, 8, 9, 10)", "kategori <> 'kopi' AND harga <= 30000"],
  },
  "Pesanan kecil": {
    right: ["total < 40001", "NOT total > 40000"],
    wrong: [["total < 40000", { missing: [0, 3], extra: [] }]],
    lucky: ["total < 55000", "total <= 50000", "id IN (2, 3, 4, 6, 8)"],
  },
  "Etalase kosong": {
    right: ["kategori NOT IN ('kopi', 'makanan')", "NOT kategori != 'non-kopi'"],
    wrong: [
      ["kategori = 'non kopi'", { missing: [0, 1, 2], extra: [] }],
      ["kategori != 'kopi'", { missing: [], extra: [1, 3, 4] }],
    ],
    lucky: ["id IN (2, 6, 10)", "nama IN ('Matcha', 'Teh Melati', 'Teh Susu')"],
  },
  "Kurir ke Bantul": {
    right: ["kota IN ('Bantul')", "NOT kota != 'Bantul'"],
    wrong: [["kota = 'bantul'", { missing: [0, 1], extra: [] }]],
    lucky: ["id IN (3, 6)", "nama IN ('Citra', 'Dimaz')"],
  },
  "Makanan ringan": {
    right: ["harga < 18001 AND kategori = 'makanan'", "NOT (kategori != 'makanan' OR harga > 18000)"],
    wrong: [
      ["kategori = 'makanan' OR harga <= 18000", { missing: [], extra: [0, 1, 2, 3, 6] }],
      ["kategori = 'makanan' AND harga < 18000", { missing: [0], extra: [] }],
    ],
    lucky: ["kategori = 'makanan' AND harga < 20000", "kategori = 'makanan' AND harga != 25000", "id IN (8, 9)"],
  },
  "Dua kota": {
    right: ["kota IN ('Sleman', 'Yogyakarta')", "NOT (kota != 'Sleman' AND kota != 'Yogyakarta')"],
    wrong: [
      ["kota = 'Sleman' AND kota = 'Yogyakarta'", { missing: [0, 1, 2, 3], extra: [] }],
      ["NOT kota = 'Sleman'", { missing: [0, 1, 3], extra: [0, 2] }],
    ],
    lucky: ["kota != 'Bantul'", "NOT kota = 'Bantul'", "id IN (1, 2, 5, 7)"],
  },
  "Minuman murah": {
    right: ["NOT kategori = 'makanan' AND harga <= 16000", "(kategori = 'kopi' OR kategori = 'non-kopi') AND harga <= 16000"],
    wrong: [
      ["harga <= 16000", { missing: [], extra: [2] }],
      ["kategori != 'makanan' AND harga < 16000", { missing: [2], extra: [] }],
      ["kategori = 'non-kopi' AND harga <= 16000", { missing: [0], extra: [] }],
    ],
    lucky: ["kategori != 'makanan' AND harga < 18000", "harga <= 16000 AND harga != 14000", "harga <= 16000 AND nama != 'Donat Kopi'"],
  },
  "Pesanan untuk dicek": {
    right: ["total >= 75000 OR tanggal = '2026-12-01'", "NOT (tanggal != '2026-12-01' AND total < 75000)"],
    wrong: [
      ["tanggal = '2026-12-01' AND total >= 75000", { missing: [1, 2], extra: [] }],
    ],
    lucky: ["tanggal = '2026-12-01' OR total > 75000", "tanggal = '2026-12-01' OR total >= 60000", "tanggal <= '2026-12-01' OR total >= 75000", "id IN (1, 2, 7)"],
  },
  "Terlalu banyak yang lolos": {
    right: ["kategori != 'makanan' AND harga < 16000", "kategori = 'kopi' AND harga < 16000 OR kategori = 'non-kopi' AND harga < 16000"],
    wrong: [
      ["kategori = 'kopi' OR (kategori = 'non-kopi' AND harga < 16000)", { missing: [], extra: [0, 2, 4] }],
      ["(kategori = 'kopi' OR kategori = 'non-kopi') AND harga <= 16000", { missing: [], extra: [2] }],
    ],
    lucky: ["(kategori = 'kopi' OR kategori = 'non-kopi') AND harga <= 15000", "harga < 16000 AND harga != 14000", "id IN (4, 6)"],
  },
  "Kecuali kopi mahal": {
    right: ["kategori != 'kopi' OR harga <= 20000", "NOT kategori = 'kopi' OR NOT harga > 20000"],
    wrong: [
      ["NOT kategori = 'kopi' AND harga > 20000", { missing: [0, 3, 4, 5, 6, 7, 8], extra: [] }],
      ["kategori != 'kopi' AND harga <= 20000", { missing: [0, 1, 2, 3, 5], extra: [] }],
      ["NOT (kategori = 'kopi' OR harga > 20000)", { missing: [0, 1, 2, 3, 5], extra: [] }],
    ],
    lucky: ["harga != 23000", "nama != 'Kopi Susu Gula Aren'", "NOT (kategori = 'kopi' AND harga >= 23000)"],
  },
  "Paket hadiah": {
    right: ["harga >= 18000 AND harga <= 25000", "NOT (harga < 18000 OR harga > 25000)"],
    wrong: [
      ["harga > 18000 AND harga < 25000", { missing: [1, 3, 4], extra: [] }],
      ["harga BETWEEN 25000 AND 18000", { missing: [0, 1, 2, 3, 4], extra: [] }],
    ],
    lucky: ["harga BETWEEN 17000 AND 25000", "harga >= 18000 AND harga < 30000", "harga IN (18000, 20000, 23000, 25000)"],
  },
  "Rute kurir": {
    right: ["kota = 'Bantul' OR kota = 'Yogyakarta'", "kota IN ('Yogyakarta', 'Bantul')"],
    wrong: [
      ["kota IN ('Bantul, Yogyakarta')", { missing: [0, 1, 2], extra: [] }],
      ["kota IN ('Bantul', 'yogyakarta')", { missing: [1], extra: [] }],
    ],
    lucky: ["kota != 'Sleman'", "kota NOT IN ('Sleman')", "id IN (3, 5, 6)"],
  },
  "Minggu pertama": {
    right: ["tanggal >= '2026-12-01' AND tanggal <= '2026-12-07'", "tanggal >= '2026-12-01' AND tanggal < '2026-12-08'"],
    wrong: [
      ["tanggal > '2026-12-01' AND tanggal < '2026-12-07'", { missing: [0, 1, 5], extra: [] }],
      ["tanggal BETWEEN '2026-12-07' AND '2026-12-01'", { missing: [0, 1, 2, 3, 4, 5], extra: [] }],
    ],
    lucky: ["tanggal <= '2026-12-07'", "id <= 6", "id BETWEEN 1 AND 6"],
  },
  "Pemenang undian": {
    right: ["id = 1 OR id = 3 OR id = 5", "id BETWEEN 1 AND 5 AND id NOT IN (2, 4)"],
    wrong: [["id BETWEEN 1 AND 5", { missing: [], extra: [1, 3] }]],
    lucky: ["nama IN ('Ayu', 'Citra', 'Eka')", "id < 6 AND nama != 'Bima' AND nama != 'Dimas'"],
  },
  "Rentang yang kosong": {
    right: ["total >= 30000 AND total <= 60000", "NOT (total < 30000 OR total > 60000)"],
    wrong: [["total > 30000 AND total < 60000", { missing: [1], extra: [] }]],
    lucky: ["total BETWEEN 30000 AND 55000", "total BETWEEN 25000 AND 60000", "total BETWEEN 30000 AND 70000", "id IN (2, 3, 5, 6)"],
  },
  "Di luar kelas tengah": {
    right: ["kategori != 'makanan' AND (harga < 15000 OR harga > 20000)", "NOT (kategori = 'makanan' OR harga BETWEEN 15000 AND 20000)"],
    wrong: [
      ["kategori IN ('kopi', 'non-kopi') AND harga < 15000 AND harga > 20000", { missing: [0, 1, 2], extra: [] }],
      ["harga NOT BETWEEN 15000 AND 20000", { missing: [], extra: [1, 4] }],
    ],
    lucky: ["kategori IN ('kopi', 'non-kopi') AND harga NOT BETWEEN 14000 AND 21000", "kategori != 'makanan' AND harga IN (30000, 23000, 12000)"],
  },
  "Pencinta teh": {
    right: ["nama LIKE 'Teh%' AND id > 0", "nama LIKE 'T%' AND nama LIKE 'Teh%'"],
    wrong: [
      ["nama LIKE 'teh%'", { missing: [0, 1], extra: [] }],
      ["nama LIKE 'Teh'", { missing: [0, 1], extra: [] }],
    ],
    lucky: ["nama LIKE '%Teh%'", "nama LIKE 'T%'", "nama IN ('Teh Melati', 'Teh Susu')"],
  },
  "Ada susunya": {
    right: ["NOT nama NOT LIKE '%Susu%'", "nama LIKE '%Susu' OR nama LIKE '%Susu%'"],
    wrong: [
      ["nama LIKE '%Susu'", { missing: [1], extra: [] }],
      ["nama LIKE 'Susu%'", { missing: [0, 1, 2], extra: [] }],
    ],
    lucky: ["nama LIKE '% Susu%'", "nama LIKE 'Kopi%' OR nama LIKE '%Susu'", "id IN (1, 5, 10)"],
  },
  "Dimas atau Dimaz": {
    right: ["nama LIKE '_ima_' AND nama LIKE 'Dima%'"],
    wrong: [
      ["nama LIKE 'Dima%'", { missing: [], extra: [2] }],
      ["nama LIKE 'Dima'", { missing: [0, 1], extra: [] }],
    ],
    lucky: ["nama IN ('Dimas', 'Dimaz')", "nama LIKE 'Dim__'", "nama LIKE 'Di%' AND nama != 'Dimas Aji'"],
  },
  "Bebas susu": {
    right: ["NOT nama LIKE '%Susu%'"],
    wrong: [
      ["nama NOT LIKE 'Susu%'", { missing: [], extra: [0, 4, 9] }],
      ["nama NOT LIKE '%Susu'", { missing: [], extra: [3] }],
    ],
    lucky: ["nama NOT LIKE '% Susu%'", "id NOT IN (1, 5, 10)"],
  },
  "Pencarian macet": {
    right: ["nama LIKE '%Kopi%' AND id > 0"],
    wrong: [
      ["nama LIKE '%kopi%'", { missing: [0, 1, 2, 3], extra: [] }],
      ["kategori = 'kopi'", { missing: [3], extra: [1] }],
    ],
    lucky: ["nama LIKE '%Kopi' OR nama LIKE 'Kopi%' OR id = 7", "id IN (1, 5, 7, 9)"],
  },
  "Minuman bernama Kopi": {
    right: ["nama LIKE '%Kopi%' AND kategori IN ('kopi', 'non-kopi') AND harga <= 20000", "NOT (nama NOT LIKE '%Kopi%' OR kategori = 'makanan' OR harga > 20000)"],
    wrong: [
      ["nama LIKE '%Kopi%' AND harga <= 20000", { missing: [], extra: [2] }],
      ["kategori = 'kopi' AND harga <= 20000", { missing: [], extra: [1] }],
    ],
    lucky: ["nama LIKE '%Kopi%' AND kategori != 'makanan' AND harga < 23000", "nama LIKE '%Kopi%' AND harga BETWEEN 15000 AND 20000", "id IN (1, 7)"],
  },
};

const answered = lessons.map((lesson) => ({
  id: lesson.id, seed: seeds[lesson.seed],
  exercises: lesson.exercises.map((exercise) => {
    const queried = queries[exercise.title];
    const { right, wrong, lucky } = queried ?? conditions[exercise.title]!;
    const sqlOf = (answer: string) => (queried ? answer : exercise.solution.replace(/WHERE .*$/, `WHERE ${answer}`));
    return { exercise, title: exercise.title, right, wrong, lucky, sqlOf };
  }),
}));

describe.each(answered)("jawaban untuk soal pelajaran $id", ({ seed: { data, hiddenData }, exercises }) => {
  it("dua melengkapi, dua menulis, satu memperbaiki, satu tantangan", () => {
    expect(exercises.map(({ exercise }) => exercise.kind)).toEqual(["complete", "complete", "write", "write", "fix", "challenge"]);
  });

  describe.each(exercises)("$title", ({ exercise, right, wrong, lucky, sqlOf }) => {
    let engine: TestEngine;
    beforeAll(async () => { engine = await createTestEngine(data); });
    afterAll(async () => { await engine.close(); });
    const verdict = async (answer: string) => (await checkAnswer(sqlOf(answer), { ...exercise, hiddenData }, engine)).verdict;

    it.each(right)("%s juga benar", async (answer) => {
      expect(await verdict(answer)).toEqual({ status: "correct" });
    });

    it.each(wrong)("%s salah, dan bedanya ditunjuk", async (answer, difference) => {
      expect(await verdict(answer)).toMatchObject({ status: "wrong", difference });
    });

    it.each(lucky)("%s hanya cocok karena kebetulan", async (answer) => {
      expect(await verdict(answer)).toEqual({ status: "wrong_on_other_data" });
    });
  });
});
