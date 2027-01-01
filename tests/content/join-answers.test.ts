/** Data bab "Menggabungkan tabel": tiap soal punya satu hasil, dan jawaban kebetulan ketahuan. */
import { expect } from "vitest";
import { describeAnswers, describeLessons, describeUnique } from "./answers";
import { joinAnswers } from "./join-answers";

/** Satu soal di tantangan akhir sengaja tidak butuh JOIN. */
const ALONE = "Pembeli tanpa nama";

describeAnswers("kedai-senja-buku-baru", joinAnswers, (trace, title) => {
  expect(trace.steps.some((step) => step.kind === "join")).toBe(title !== ALONE);
});

const named = "pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id";
const items = "JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id";

describeUnique("kedai-senja-buku-baru", [
  ["nama pelanggan", "SELECT nama FROM pelanggan"],
  ["empat belanja terbesar", `SELECT o.total FROM ${named} ORDER BY 1 DESC LIMIT 4`],
  ["menu di tanggal yang sama", `SELECT o.tanggal || m.nama FROM ${named} ${items}`],
  ["porsi tiap kategori mulai tanggal 12", `SELECT sum(i.jumlah) FROM pesanan o ${items} WHERE o.tanggal >= '2027-01-12' GROUP BY m.kategori HAVING sum(i.jumlah) >= 2`],
  ["omzet tiap kategori di Sleman", `SELECT sum(m.harga * i.jumlah) FROM ${named} ${items} WHERE p.kota = 'Sleman' GROUP BY m.kategori`],
]);

describeLessons(joinAnswers);
