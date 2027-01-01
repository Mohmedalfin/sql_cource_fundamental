import { kedaiSenja } from "./kedai-senja";

/**
 * Kedai Senja yang lebih ramai, untuk bab "Menyaring baris". Baris lamanya sama
 * dengan kedai-senja.ts. Jebakan tambahan: Donat Kopi bukan minuman, nama yang
 * mirip Dimas, dua kota yang kosong, dan harga yang sama.
 */
export const kedaiSenjaRamai = `${kedaiSenja}
INSERT INTO menu (id, nama, kategori, harga) VALUES
  (7, 'Es Kopi Hitam', 'kopi', 18000),
  (8, 'Roti Bakar', 'makanan', 18000),
  (9, 'Donat Kopi', 'makanan', 14000),
  (10, 'Teh Susu', 'non-kopi', 16000);
INSERT INTO pelanggan (id, nama, kota) VALUES
  (6, 'Dimaz', 'Bantul'),
  (7, 'Dimas Aji', 'Sleman'),
  (8, 'Fitri', NULL);
INSERT INTO pesanan (id, pelanggan_id, tanggal, total) VALUES
  (4, 1, '2026-12-03', 15000),
  (5, 5, '2026-12-05', 55000),
  (6, 6, '2026-12-07', 40000),
  (7, 3, '2026-12-08', 90000),
  (8, 7, '2026-12-10', 23000);
INSERT INTO item_pesanan (id, pesanan_id, menu_id, jumlah) VALUES
  (7, 4, 4, 1),
  (8, 5, 2, 1),
  (9, 5, 3, 1),
  (10, 6, 1, 2),
  (11, 7, 2, 3),
  (12, 8, 5, 1);
`;
