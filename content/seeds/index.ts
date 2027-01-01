/** Data awal yang bisa dipakai pelajaran. */
import { kedaiSenja } from "./kedai-senja";
import { kedaiSenjaBukuBaru } from "./kedai-senja-buku-baru";
import { kedaiSenjaBukuBaruHidden } from "./kedai-senja-buku-baru-hidden";
import { kedaiSenjaHidden } from "./kedai-senja-hidden";
import { kedaiSenjaMinggu } from "./kedai-senja-minggu";
import { kedaiSenjaMingguHidden } from "./kedai-senja-minggu-hidden";
import { kedaiSenjaRamai } from "./kedai-senja-ramai";
import { kedaiSenjaRamaiHidden } from "./kedai-senja-ramai-hidden";

/** Arti satu baris di tiap tabel, sesuai urutan tombolnya. */
const notes = {
  menu: "Satu baris adalah satu menu.",
  pelanggan: "Satu baris adalah satu orang. NULL berarti kotanya belum diisi.",
  pesanan: "Satu baris adalah satu transaksi.",
  item_pesanan: "Satu baris adalah satu menu di dalam sebuah pesanan.",
};

export const seeds = {
  "kedai-senja": { data: kedaiSenja, hiddenData: kedaiSenjaHidden, notes },
  "kedai-senja-ramai": { data: kedaiSenjaRamai, hiddenData: kedaiSenjaRamaiHidden, notes },
  "kedai-senja-minggu": {
    data: kedaiSenjaMinggu,
    hiddenData: kedaiSenjaMingguHidden,
    notes: { ...notes, pesanan: "Satu baris adalah satu transaksi. NULL berarti belum dibayar." },
  },
  "kedai-senja-buku-baru": {
    data: kedaiSenjaBukuBaru,
    hiddenData: kedaiSenjaBukuBaruHidden,
    notes: {
      ...notes,
      pelanggan: "Satu baris adalah satu orang. diajak_oleh berisi nomor pelanggan yang mengajaknya.",
      pesanan: "Satu baris adalah satu transaksi. NULL berarti pembelinya tidak menyebut nama.",
      ukuran: "Satu baris adalah satu ukuran. tambahan adalah selisih harganya.",
    },
  },
};

export type SeedName = keyof typeof seeds;
