import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seeds } from "@/content/seeds";
import { checkAnswer } from "@/engine/grade";
import { joinCaption, NYA } from "@/features/animation/join-text";
import { joinStageAt } from "@/stage/join";
import { blamedAt, JOINING, settled, stopsOf, type Moment } from "@/stage/process";
import { createTestEngine, type TestEngine } from "@/tests/engine/setup";

const { data, hiddenData } = seeds["kedai-senja-buku-baru"];
let engine: TestEngine;
beforeAll(async () => { engine = await createTestEngine(data); });
afterAll(async () => { await engine.close(); });

const owned = "SELECT pesanan.id, pelanggan.nama FROM pesanan JOIN pelanggan ON pelanggan.id = pesanan.pelanggan_id";

async function reading(sql: string, solution = owned) {
  const check = await checkAnswer(sql, { solution, ordered: /ORDER BY/.test(solution), hiddenData }, engine);
  const trace = check.trace!;
  const at = (moment: Moment) => joinCaption(check, joinStageAt(trace, moment, { cause: check.cause }), moment);
  const keyOf = (side: 0 | 1, row: number) => trace.steps[side]!.rowsOut[row]!.key;
  return {
    at: (moment: Moment) => at(moment).text, blamed: () => at(blamedAt(trace, check.cause!)), stops: stopsOf(trace), settled: (step: number) => at(settled(trace, step)).text,
    asking: (side: 0 | 1, row: number) => at({ step: 2, tested: JOINING.lines, asked: keyOf(side, row) }).text,
  };
}

describe("kalimat di panggung JOIN", () => {
  it("dari tabel pertama sampai hasilnya", async () => {
    const { at, settled } = await reading(owned);
    expect(settled(0)).toBe("Semua baris di tabel pesanan diambil.");
    expect(at({ step: 2, tested: JOINING.first })).toBe("Tabel pelanggan datang di sebelahnya. Pesanan 1 mencari pelanggan nomor 2, lalu bertemu **Bima**.");
    expect(at({ step: 2, tested: JOINING.lines })).toBe("Enam pesanan menemukan pelanggannya. Pesanan 3 dan 7 tidak punya garis, begitu juga **Dimas** dan **Eka**.");
    expect(settled(2)).toBe("Dua baris yang tersambung menyatu menjadi satu baris panjang. Yang tidak punya pasangan masuk kolam.");
    expect(settled(3)).toBe("Hasilmu 6 baris, sama dengan yang diminta.");
  });

  it("satu baris yang ditekan user, dari kedua sisi", async () => {
    const { asking } = await reading(owned);
    expect(asking(0, 0)).toBe("Pesanan 1 mencari pelanggan nomor 2, lalu bertemu **Bima**.");
    expect(asking(0, 2)).toBe(`Pesanan 3 tidak punya garis, karena \`pelanggan_id\`${NYA} NULL.`);
    expect(asking(1, 0)).toBe(`Ayu mencari pesanan yang \`pelanggan_id\`${NYA} 1, lalu bertemu pesanan 2 dan 5. Setelah menyatu, ia muncul dua kali.`);
    expect(asking(1, 3)).toBe(`Dimas tidak punya garis. Ia mencari pesanan yang \`pelanggan_id\`${NYA} 4, dan tidak ada yang cocok.`);
  });

  it("pasangan yang salah disebut bersama yang seharusnya", async () => {
    const { blamed, asking, settled } = await reading(owned.replace("pesanan.pelanggan_id", "pesanan.id"));
    expect(blamed()).toEqual({ text: `Pesanan 1 tersambung ke **Ayu** karena nomornya sama-sama 1. Padahal \`pelanggan_id\`${NYA} 2, yaitu **Bima**.`, names: ["Pesanan 1"] });
    expect(asking(0, 2)).toBe(`Pesanan 3 tersambung ke **Citra** karena nomornya sama-sama 3. Padahal \`pelanggan_id\`${NYA} NULL, jadi seharusnya tidak ikut.`);
    expect(asking(0, 5)).toBe(`Pesanan 6 tidak tersambung ke siapa pun. Padahal \`pelanggan_id\`${NYA} 8, yaitu **Fitri**.`);
    expect(settled(3)).toBe("Hasilmu 6 baris, tetapi pasangannya salah. Yang bertanda merah tidak diminta soal.");
  });

  it("tidak ada yang tersambung", async () => {
    const { at, settled } = await reading(owned.replace("pesanan.pelanggan_id", "pesanan.total"));
    expect(at({ step: 2, tested: JOINING.lines })).toBe("Tidak ada garis, karena tidak ada pelanggan yang cocok dengan pesanan mana pun.");
    expect(settled(2)).toBe("Tidak ada yang tersambung, jadi tidak ada baris yang menyatu.");
  });

  it("LIMIT yang memotong baris yang diminta", async () => {
    const { settled } = await reading(`${owned} ORDER BY pesanan.total LIMIT 3`, `${owned} ORDER BY pesanan.total DESC LIMIT 3`);
    expect(settled(3)).toBe("Dari baris yang sudah menyatu, hanya kolom id dan nama yang ditampilkan.");
    expect(settled(5)).toBe("Tiga baris terpotong LIMIT, padahal diminta soal.");
  });

  it("JOIN kedua dan ketiga menyebut jumlah barisnya", async () => {
    const path = "SELECT p.nama AS pelanggan, m.nama AS menu FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id";
    const { at, settled } = await reading(path, path);
    expect(at({ step: 4, tested: JOINING.first })).toBe(`Tabel item_pesanan datang di sebelahnya. Pesanan 1 mencari item yang \`pesanan_id\`${NYA} 1, lalu bertemu item 1.`);
    expect(at({ step: 4, tested: JOINING.lines })).toBe("Enam pesanan menemukan itemnya. Garisnya 9, karena ada pesanan yang itemnya lebih dari satu. Item 4 dan 9 tidak punya garis.");
    expect(settled(4)).toBe("Enam baris menjadi sembilan, karena pesanan yang itemnya lebih dari satu tersalin. Yang tidak punya pasangan masuk kolam.");
    expect(at({ step: 6, tested: JOINING.lines })).toBe("Sembilan item menemukan menunya. **Kopi Susu Gula Aren** dan **Teh Melati** tidak punya garis.");
    expect(settled(6)).toBe("Satu baris sekarang berisi empat tabel. Jumlahnya tetap sembilan. Yang tidak punya pasangan masuk kolam.");
  });

  it("pasangan yang salah di JOIN kedua", async () => {
    const sold = "SELECT o.tanggal, m.nama FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id";
    const item = await reading(sold.replace("i.menu_id", "i.id"), sold);
    expect(item.blamed().text).toBe(`Item 1 tersambung ke **Kopi Susu** karena nomornya sama-sama 1. Padahal \`menu_id\`${NYA} 2, yaitu **Matcha**.`);
    expect(item.settled(4)).toBe("Sebelas baris menjadi enam, karena ada yang tidak menemukan menunya. Yang tidak punya pasangan masuk kolam.");
    // Kuncinya seharusnya milik tabel lain di baris yang sama.
    const order = await reading(sold.replace("i.menu_id", "o.id"), sold);
    expect(order.blamed().text).toBe(`Pesanan 1 tersambung ke **Kopi Susu** karena nomornya sama-sama 1. Padahal \`menu_id\`${NYA} 2, yaitu **Matcha**.`);
  });

  it("JOIN sebelumnya kosong", async () => {
    const { at, settled } = await reading("SELECT p.nama FROM pelanggan p JOIN pesanan o ON o.total = p.id JOIN item_pesanan i ON i.pesanan_id = o.id");
    expect(at({ step: 4, tested: JOINING.lines })).toBe("Belum ada baris yang bisa disambungkan, karena JOIN sebelumnya kosong.");
    expect(settled(4)).toBe("Tidak ada yang tersambung, jadi tidak ada baris yang menyatu.");
  });
});
