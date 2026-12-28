/** Data awal yang bisa dipakai pelajaran. */
import { kedaiSenja } from "./kedai-senja";
import { kedaiSenjaHidden } from "./kedai-senja-hidden";

export const seeds = {
  "kedai-senja": {
    data: kedaiSenja,
    hiddenData: kedaiSenjaHidden,
    /** Arti satu baris di tiap tabel, sesuai urutan tombolnya. */
    notes: {
      menu: "Satu baris adalah satu menu.",
      pelanggan: "Satu baris adalah satu orang. NULL berarti kotanya belum diisi.",
      pesanan: "Satu baris adalah satu transaksi.",
      item_pesanan: "Satu baris adalah satu menu di dalam sebuah pesanan.",
    },
  },
};

export type SeedName = keyof typeof seeds;
