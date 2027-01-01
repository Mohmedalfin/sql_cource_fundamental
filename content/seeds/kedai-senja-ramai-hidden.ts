/**
 * Isi pengganti untuk menilai jawaban di bab "Menyaring baris", tidak pernah
 * ditampilkan. Di sekitar setiap angka batas soal ada nilai yang tidak bulat
 * ribuan, namanya memuat kata yang sama di tempat lain, dan nomornya diacak.
 */
export const kedaiSenjaRamaiHidden = `
TRUNCATE item_pesanan, pesanan, pelanggan, menu;
INSERT INTO menu (id, nama, kategori, harga) VALUES
  (1, 'Air Mineral', 'non-kopi', 5000),
  (2, 'Kopi Tubruk', 'kopi', 14500),
  (3, 'Espresso', 'kopi', 15000),
  (4, 'Teh Tarik', 'non-kopi', 17500),
  (5, 'Tahu Goreng', 'makanan', 9000),
  (6, 'Latte', 'kopi', 20000),
  (7, 'Puding Susu', 'makanan', 15000),
  (8, 'Es Kopi Susu', 'kopi', 20500),
  (9, 'Es Teh', 'non-kopi', 10000),
  (10, 'Roti Kopi', 'makanan', 18000),
  (11, 'Susu Jahe', 'non-kopi', 16000),
  (12, 'Kopi Luwak', 'kopi', 45000),
  (13, 'Cappuccino', 'kopi', 18500),
  (14, 'Teh Tawar', 'non-kopi', 8000),
  (15, 'Cokelat Susu', 'non-kopi', 20000),
  (16, 'Nasi Goreng', 'makanan', 35000),
  (17, 'Kentang', 'makanan', 16500),
  (18, 'Jus Alpukat', 'non-kopi', 25000),
  (19, 'Bolu Pisang', 'makanan', 20000),
  (20, 'Kopi Pandan', 'kopi', 19500),
  (21, 'Matcha', 'non-kopi', 25500),
  (22, 'Kue Teh', 'makanan', 24000),
  (23, 'Kopi Arang', 'kopi', 18000),
  (24, 'Pisang Bakar', 'makanan', 20500),
  (25, 'Wedang Uwuh', 'non-kopi', 15500),
  (26, 'Martabak', 'makanan', 19000),
  (27, 'Soda Gembira', 'non-kopi', 16500);
INSERT INTO pelanggan (id, nama, kota) VALUES
  (1, 'Gita', 'Yogyakarta'),
  (2, 'Dimar', 'Klaten'),
  (3, 'Dimas', 'Sleman'),
  (4, 'Hana', 'Sleman'),
  (5, 'Citra', NULL),
  (6, 'Dimaz', NULL),
  (7, 'Ayu', 'Kulon Progo'),
  (8, 'Dimas Putra', NULL),
  (9, 'Eka', 'Bantul'),
  (10, 'Indra', NULL),
  (11, 'Citra', 'Klaten'),
  (12, 'Fitri', 'Bantul'),
  (13, 'Radima', 'Yogyakarta'),
  (14, 'Dimya', NULL);
INSERT INTO pesanan (id, pelanggan_id, tanggal, total) VALUES
  (1, 3, '2026-12-08', 39500),
  (2, 1, '2026-11-30', 20500),
  (3, 3, '2026-12-01', 40000),
  (4, 2, '2026-12-05', 40500),
  (5, 5, '2026-12-05', 29500),
  (6, 9, '2026-12-06', 30000),
  (7, 7, '2026-12-07', 75000),
  (8, 4, '2026-12-02', 74500),
  (9, 6, '2026-12-20', 60000),
  (10, 8, '2027-01-03', 60500),
  (11, 12, '2025-12-04', 16000),
  (12, 9, '2026-12-03', 39500);
INSERT INTO item_pesanan (id, pesanan_id, menu_id, jumlah) VALUES
  (1, 1, 20, 1),
  (2, 1, 15, 1),
  (3, 2, 8, 1),
  (4, 3, 6, 2),
  (5, 11, 11, 1);
`;
