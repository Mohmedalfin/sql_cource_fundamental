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
      keys: [{ left: "pelanggan_id", right: "id" }],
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
});
