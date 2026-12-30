import { kedaiSenjaRamai } from "./kedai-senja-ramai";

/**
 * Minggu pertama Januari, untuk bab "Meringkas penjualan". Menu dan pelanggannya sama
 * dengan kedai-senja-ramai.ts, pesanannya diganti dan punya cara bayar. Yang disengaja:
 * pesanan 17 belum dibayar, hari teramai bukan yang penjualannya terbesar, dan dua
 * kategori yang menunya sama banyak.
 */
export const kedaiSenjaMinggu = `${kedaiSenjaRamai}
DROP TABLE item_pesanan, pesanan;
CREATE TABLE pesanan (
  id integer PRIMARY KEY,
  pelanggan_id integer NOT NULL REFERENCES pelanggan (id),
  tanggal date NOT NULL,
  bayar text,
  total integer NOT NULL
);
CREATE TABLE item_pesanan (
  id integer PRIMARY KEY,
  pesanan_id integer NOT NULL REFERENCES pesanan (id),
  menu_id integer NOT NULL REFERENCES menu (id),
  jumlah integer NOT NULL CHECK (jumlah > 0)
);
INSERT INTO pesanan (id, pelanggan_id, tanggal, bayar, total) VALUES
  (9, 1, '2027-01-04', 'tunai', 40000),
  (10, 2, '2027-01-04', 'qris', 75000),
  (11, 3, '2027-01-04', 'tunai', 25000),
  (12, 5, '2027-01-05', 'qris', 60000),
  (13, 1, '2027-01-05', 'qris', 40000),
  (14, 4, '2027-01-06', 'tunai', 15000),
  (15, 3, '2027-01-06', 'tunai', 20000),
  (16, 1, '2027-01-06', 'qris', 30000),
  (17, 8, '2027-01-06', NULL, 18000),
  (18, 2, '2027-01-07', 'tunai', 90000);
INSERT INTO item_pesanan (id, pesanan_id, menu_id, jumlah) VALUES
  (13, 9, 1, 2),
  (14, 10, 2, 2),
  (15, 10, 4, 1),
  (16, 11, 3, 1),
  (17, 12, 2, 2),
  (18, 13, 1, 2),
  (19, 14, 4, 1),
  (20, 15, 1, 1),
  (21, 16, 4, 2),
  (22, 17, 8, 1),
  (23, 18, 2, 3);
`;
