/**
 * Data kecil Kedai Senja untuk animasi (3–12 baris per tabel).
 * Jebakan yang disengaja: kota kosong (Dimas), pelanggan tanpa pesanan
 * (Dimas, Eka), pesanan dengan beberapa item, dan nama menu yang mirip.
 * Total penjualan 145.000; setelah JOIN dengan item_pesanan menjadi 325.000,
 * dan Sleman menjadi 265.000 padahal seharusnya 115.000.
 */
export const kedaiSenja = `
CREATE TABLE menu (
  id integer PRIMARY KEY,
  nama text NOT NULL UNIQUE,
  kategori text NOT NULL,
  harga integer NOT NULL CHECK (harga > 0)
);
CREATE TABLE pelanggan (
  id integer PRIMARY KEY,
  nama text NOT NULL,
  kota text
);
CREATE TABLE pesanan (
  id integer PRIMARY KEY,
  pelanggan_id integer NOT NULL REFERENCES pelanggan (id),
  tanggal date NOT NULL,
  total integer NOT NULL
);
CREATE TABLE item_pesanan (
  id integer PRIMARY KEY,
  pesanan_id integer NOT NULL REFERENCES pesanan (id),
  menu_id integer NOT NULL REFERENCES menu (id),
  jumlah integer NOT NULL CHECK (jumlah > 0)
);

INSERT INTO menu (id, nama, kategori, harga) VALUES
  (1, 'Kopi Susu', 'kopi', 20000),
  (2, 'Matcha', 'non-kopi', 30000),
  (3, 'Croissant', 'makanan', 25000),
  (4, 'Americano', 'kopi', 15000),
  (5, 'Kopi Susu Gula Aren', 'kopi', 23000),
  (6, 'Teh Melati', 'non-kopi', 12000);
INSERT INTO pelanggan (id, nama, kota) VALUES
  (1, 'Ayu', 'Sleman'),
  (2, 'Bima', 'Sleman'),
  (3, 'Citra', 'Bantul'),
  (4, 'Dimas', NULL),
  (5, 'Eka', 'Yogyakarta');
INSERT INTO pesanan (id, pelanggan_id, tanggal, total) VALUES
  (1, 1, '2026-12-01', 75000),
  (2, 2, '2026-12-01', 40000),
  (3, 3, '2026-12-02', 30000);
INSERT INTO item_pesanan (id, pesanan_id, menu_id, jumlah) VALUES
  (1, 1, 1, 1),
  (2, 1, 2, 1),
  (3, 1, 3, 1),
  (4, 2, 1, 2),
  (5, 3, 4, 1),
  (6, 3, 4, 1);
`;
