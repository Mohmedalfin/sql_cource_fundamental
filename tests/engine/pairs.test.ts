import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seeds } from "@/content/seeds";
import { checkAnswer } from "@/engine/grade";
import { joinAnswers } from "@/tests/content/join-answers";
import { createTestEngine, type TestEngine } from "./setup";

const { data, hiddenData } = seeds["kedai-senja-buku-baru"];
let engine: TestEngine;
beforeAll(async () => { engine = await createTestEngine(data); });
afterAll(async () => { await engine.close(); });

const owned = "SELECT pesanan.id, pelanggan.nama FROM pesanan JOIN pelanggan ON pelanggan.id = pesanan.pelanggan_id";
const check = (sql: string, solution = owned, ordered = false) => checkAnswer(sql, { solution, ordered, hiddenData }, engine);

/** Nomor barisnya saja, supaya mudah dibaca. */
const rowOf = (key: string) => key.replace(/.*,(\d+)\)/, "$1");
async function pairsOf(sql: string, solution?: string) {
  const { cause, trace } = await check(sql, solution);
  return cause?.pairs && { step: trace!.steps[cause.step]!.kind, keys: cause.pairs.keys, rows: cause.pairs.rows.map(({ left, made, wanted }) => [rowOf(left), made.map(rowOf).join(), wanted.map(rowOf).join()]) };
}

describe("pasangan yang salah di JOIN", () => {
  const byId = owned.replace("pesanan.pelanggan_id", "pesanan.id");

  it("tiap baris kiri tahu pasangan yang dibuat dan yang seharusnya", async () => {
    expect(await pairsOf(byId)).toEqual({
      step: "join",
      keys: [{ table: "pesanan", left: "pelanggan_id", right: "id" }],
      rows: [["1", "1", "2"], ["2", "2", "1"], ["3", "3", ""], ["4", "4", "3"], ["5", "5", "1"], ["6", "", "6"], ["7", "", ""], ["8", "6", "2"]],
    });
  });

  it("alias dan tabel yang ditukar sisinya tidak membingungkan", async () => {
    const found = await pairsOf("SELECT o.id, p.nama FROM pelanggan p JOIN pesanan o ON o.id = p.id");
    expect(found).toMatchObject({ keys: [{ left: "id", right: "pelanggan_id" }] });
    expect(found!.rows[0]).toEqual(["1", "1", "2,5"]);
  });

  it.each([
    ["pasangannya sudah benar", "SELECT pesanan.id FROM pesanan JOIN pelanggan ON pelanggan.id = pesanan.pelanggan_id"],
    ["hanya baris tanpa pasangan yang berbeda", owned.replace("JOIN", "LEFT JOIN")],
    ["tabelnya lain", "SELECT pesanan.id, menu.nama FROM pesanan JOIN menu ON menu.id = pesanan.id"],
    ["belum ada JOIN", "SELECT id, 'Ayu' AS nama FROM pesanan"],
  ])("tidak ada kalau %s", async (_, sql) => {
    expect((await check(sql)).cause?.pairs).toBeUndefined();
  });

  it("jawaban salah di pelajaran 6.1 menunjuk langkah yang benar, atau tidak menunjuk apa pun", async () => {
    const blamed: string[][] = [];
    for (const { title, solution, ordered, wrong } of joinAnswers["6.1"]!) {
      for (const sql of wrong) {
        const { cause, trace } = await check(sql, solution, ordered);
        blamed.push([title, cause ? trace!.steps[cause.step]!.kind : "tidak ada"]);
      }
    }
    expect(blamed).toEqual([
      ["Nama menunya", "join"], ["Siapa memesan berapa", "join"], ["Isi tiap pesanan", "join"],
      ["Dua nomor", "tidak ada"], ["Dapur protes", "join"],
      ["Tiga belanja terbesar", "limit"], ["Tiga belanja terbesar", "join"], ["Tiga belanja terbesar", "limit"],
    ]);
  });

  const sold = "SELECT o.tanggal, m.nama FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id";

  it("tiga tabel: JOIN yang benar dilewati, yang salah ditunjuk", async () => {
    const wrong = sold.replace("i.menu_id", "i.id");
    const { cause, trace } = await check(wrong, sold);
    expect(trace!.sql.slice(...trace!.steps[cause!.step]!.sqlRange)).toMatch(/^JOIN menu/);
    const found = await pairsOf(wrong, sold);
    expect(found!.keys).toEqual([{ table: "item_pesanan", left: "menu_id", right: "id" }]);
    expect(found!.rows.find(([item]) => item === "5")).toEqual(["5", "5", "1"]);
    expect(found!.rows.filter(([, made]) => made === "").length).toBe(5);
  });

  it("urutan tabelnya boleh berbeda dari jawaban", async () => {
    const other = "SELECT o.tanggal, m.nama FROM menu m JOIN item_pesanan i ON i.menu_id = m.id JOIN pesanan o ON o.id = i.pesanan_id";
    expect((await check(other, sold)).verdict.status).toBe("correct");
    expect((await check(other.replace("i.pesanan_id", "i.id"), sold)).cause?.pairs?.keys).toEqual([{ table: "item_pesanan", left: "pesanan_id", right: "id" }]);
  });

  it.each([
    ["tabelnya disambungkan dengan urutan yang tidak punya kunci", "SELECT o.tanggal, m.nama FROM pesanan o JOIN menu m ON m.id = o.id JOIN item_pesanan i ON i.pesanan_id = o.id", sold],
    ["satu tabel dipakai dua kali", "SELECT a.nama FROM menu a JOIN menu b ON b.id = a.harga", "SELECT a.nama FROM menu a JOIN menu b ON b.id = a.id"],
    ["jawabannya punya syarat lain di ON", "SELECT o.id, p.nama FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id", "SELECT o.id, p.nama FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id AND o.total > 30000"],
  ])("tidak ada kalau %s", async (_, sql, solution) => {
    const { verdict, cause } = await check(sql, solution);
    expect(verdict.status).toBe("wrong");
    expect(cause?.pairs).toBeUndefined();
  });

  it("jawaban salah di pelajaran 6.2", async () => {
    const blamed: string[][] = [];
    for (const { title, solution, ordered, wrong } of joinAnswers["6.2"]!) {
      for (const sql of wrong) {
        const { cause, trace } = await check(sql, solution, ordered);
        blamed.push([title, cause ? trace!.sql.slice(...trace!.steps[cause.step]!.sqlRange).split(" ").slice(0, 2).join(" ") : "tidak ada"]);
      }
    }
    expect(blamed).toEqual([
      ["Isi tiap nota", "JOIN menu"],
      // Tabel pesanan dilewati, jadi tidak ada satu JOIN yang bisa disalahkan.
      ["Siapa memesan berapa porsi", "tidak ada"], ["Siapa memesan berapa porsi", "JOIN item_pesanan"],
      ["Siapa memesan apa", "tidak ada"], ["Menu yang salah", "JOIN menu"],
      ["Buku penjualan", "tidak ada"], ["Buku penjualan", "JOIN pelanggan"], ["Buku penjualan", "tidak ada"],
    ]);
  });
});
