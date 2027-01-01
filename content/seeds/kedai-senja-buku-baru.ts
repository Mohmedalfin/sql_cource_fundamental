import { kedaiSenja } from "./kedai-senja";

/**
 * Buku baru di minggu kedua Januari, untuk bab "Menggabungkan tabel". Menunya sama dengan
 * kedai-senja.ts. Yang disengaja: nomor pesanan mulai lagi dari 1, jadi `id` yang disambungkan
 * dengan `id` tetap menghasilkan baris; Dimas dan Eka belum memesan; dua menu belum laku;
 * dan pesanan 3 dan 7 tidak punya nama pelanggan.
 */
export const kedaiSenjaBukuBaru = `${kedaiSenja}
DROP TABLE item_pesanan, pesanan, pelanggan;
CREATE TABLE pelanggan (
  id integer PRIMARY KEY,
  nama text NOT NULL,
  kota text,
  diajak_oleh integer REFERENCES pelanggan (id)
);
CREATE TABLE pesanan (
  id integer PRIMARY KEY,
  pelanggan_id integer REFERENCES pelanggan (id),
  tanggal date NOT NULL,
  total integer NOT NULL
);
CREATE TABLE item_pesanan (
  id integer PRIMARY KEY,
  pesanan_id integer NOT NULL REFERENCES pesanan (id),
  menu_id integer NOT NULL REFERENCES menu (id),
  jumlah integer NOT NULL CHECK (jumlah > 0)
);
CREATE TABLE ukuran (
  id integer PRIMARY KEY,
  nama text NOT NULL,
  tambahan integer NOT NULL
);
INSERT INTO pelanggan (id, nama, kota, diajak_oleh) VALUES
  (1, 'Ayu', 'Sleman', NULL),
  (2, 'Bima', 'Sleman', 1),
  (3, 'Citra', 'Bantul', 1),
  (4, 'Dimas', NULL, 3),
  (5, 'Eka', 'Yogyakarta', NULL),
  (8, 'Fitri', NULL, 2);
INSERT INTO pesanan (id, pelanggan_id, tanggal, total) VALUES
  (1, 2, '2027-01-11', 85000),
  (2, 1, '2027-01-11', 40000),
  (3, NULL, '2027-01-11', 15000),
  (4, 3, '2027-01-12', 45000),
  (5, 1, '2027-01-12', 30000),
  (6, 8, '2027-01-13', 20000),
  (7, NULL, '2027-01-13', 50000),
  (8, 2, '2027-01-14', 35000);
INSERT INTO item_pesanan (id, pesanan_id, menu_id, jumlah) VALUES
  (1, 1, 2, 2),
  (2, 1, 3, 1),
  (3, 2, 1, 2),
  (4, 3, 4, 1),
  (5, 4, 1, 1),
  (6, 4, 3, 1),
  (7, 5, 2, 1),
  (8, 6, 1, 1),
  (9, 7, 3, 2),
  (10, 8, 4, 1),
  (11, 8, 1, 1);
INSERT INTO ukuran (id, nama, tambahan) VALUES
  (1, 'kecil', 0),
  (2, 'sedang', 3000),
  (3, 'besar', 5000);
`;
