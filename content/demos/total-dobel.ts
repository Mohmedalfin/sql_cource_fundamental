/** Contoh bab "Kenapa totalnya dobel?": Trace dari mesin, ditambah teks dan peringatan buatan penulis. */
import type { Issue, Trace } from "@/engine/trace/types";
import saved from "../generated/total-dobel.trace.json";

export type Note = { title: string; body: string; idea?: string };

// Sementara ditulis tangan. Fase 1 menggantinya dengan engine/diagnose (FANOUT_SUM).
const copies = ["o:(0,1)|p:(0,1)|i:(0,2)", "o:(0,1)|p:(0,1)|i:(0,3)", "o:(0,3)|p:(0,3)|i:(0,6)"];
const fanout = (rows: string[]): Issue => ({
  code: "FANOUT_SUM",
  severity: "warning",
  rows,
  message:
    "Pesanan #1 muncul 3 kali setelah JOIN, jadi totalnya ikut dijumlahkan 3 kali. Apa yang harus diringkas lebih dulu?",
});
const issues: Record<string, Issue[]> = {
  "5-join": [fanout(copies)],
  "6-group": [fanout([...copies, "group:1", "group:2"])],
  "7-project": [fanout(["group:1", "group:2"])],
};

const trace = {
  ...saved,
  steps: saved.steps.map((step) => ({ ...step, issues: issues[step.id] ?? [] })),
} as unknown as Trace;

const notes: Record<string, Note> = {
  "1-scan": {
    title: "Baca pesanan",
    body: "Ada 3 pesanan. Jumlah kolom total sekarang 145.000. Ingat angka ini.",
  },
  "2-scan": {
    title: "Baca pelanggan",
    body: "Kota pembeli tidak ada di tabel pesanan. Kota itu ada di tabel pelanggan, jadi keduanya perlu digabung.",
  },
  "3-join": {
    title: "Pasangkan pesanan dengan pelanggan",
    body: "Setiap pesanan cocok dengan tepat satu pelanggan. Barisnya tetap 3 dan jumlah total tetap 145.000. Pelanggan #4 dan #5 belum pernah pesan, jadi tidak ikut.",
  },
  "4-scan": {
    title: "Baca item_pesanan",
    body: "Satu pesanan bisa berisi beberapa item. Cari pesanan_id #1. Ada berapa barisnya?",
  },
  "5-join": {
    title: "Pesanan #1 menjadi tiga baris",
    body: "Pesanan #1 cocok dengan 3 item, jadi barisnya disalin untuk setiap item. Nilai 75.000 ikut tersalin. Pesanan #3 juga tersalin.",
    idea: "JOIN tidak membagi nilai. Ia menyalin seluruh baris untuk setiap pasangan yang cocok.",
  },
  "6-group": {
    title: "Kumpulkan per kota",
    body: "SUM menjumlahkan semua baris di wadah, termasuk salinannya. Untuk Sleman: 75.000 + 75.000 + 75.000 + 40.000 = 265.000.",
  },
  "7-project": {
    title: "Hasilnya salah, tanpa pesan error",
    body: "Sleman tertulis 265.000, padahal seharusnya 75.000 + 40.000 = 115.000. Kolom gelas tetap benar, karena baris item tidak tersalin.",
    idea: "Kalau total membesar setelah JOIN, cari baris yang muncul lebih dari sekali.",
  },
};

export const totalDobel = {
  title: "Kenapa totalnya dobel?",
  problem: "Laporan bilang penjualan Sleman 265.000. Padahal uang yang masuk dari Sleman cuma 115.000.",
  trace,
  notes,
  /** Kolom yang tetap terlihat walau tidak dipakai lagi oleh query. */
  keep: ["o.id"],
  /** Angka yang diikuti dari langkah ke langkah, dengan nama kolomnya di tiap tahap. */
  watch: { label: "Jumlah kolom total", columns: ["o.total", "sum(o.total)", "penjualan"] },
};
