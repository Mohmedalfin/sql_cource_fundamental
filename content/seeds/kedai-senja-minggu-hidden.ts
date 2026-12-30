/**
 * Isi pengganti untuk menilai jawaban di bab "Meringkas penjualan", tidak pernah
 * ditampilkan. Yang dijaga supaya jawaban yang benar tetap punya satu hasil:
 * - banyaknya pesanan, penjualan, dan rata-rata tiap tanggal tidak ada yang sama,
 *   begitu juga belanja tiap pelanggan dan porsi tiap menu;
 * - rata-rata tiap tanggal tidak ada yang baru melewati batas soal setelah dibulatkan.
 *
 * Yang membongkar jawaban kebetulan: cara bayar ketiga, tanggal sebelum 4 Januari,
 * nilai di sekitar tiap angka batas, pesanan kembar, dan rata-rata yang tidak bulat.
 */
export const kedaiSenjaMingguHidden = `
TRUNCATE item_pesanan, pesanan, pelanggan, menu;
INSERT INTO menu (id, nama, kategori, harga) VALUES
  (13, 'Martabak', 'makanan', 19000),
  (1, 'Kopi Tubruk', 'kopi', 15500),
  (2, 'Teh Tarik', 'non-kopi', 16000),
  (3, 'Latte', 'kopi', 20000),
  (4, 'Kerupuk', 'makanan', 3000),
  (5, 'Air Mineral', 'non-kopi', 5000),
  (7, 'Jus Alpukat', 'non-kopi', 25000),
  (8, 'Roti Kopi', 'makanan', 18000),
  (9, 'Matcha', 'non-kopi', 25500),
  (11, 'Wedang Uwuh', 'non-kopi', 15500),
  (12, 'Cappuccino', 'kopi', 20000),
  (14, 'Kopi Luwak', 'kopi', 45000),
  (15, 'Soda Gembira', 'non-kopi', 25000),
  (16, 'Nasi Goreng', 'makanan', 35000);
INSERT INTO pelanggan (id, nama, kota) VALUES
  (1, 'Gita', 'Yogyakarta'),
  (2, 'Dimas', 'Klaten'),
  (3, 'Hana', 'Sleman'),
  (4, 'Citra', NULL),
  (5, 'Dimas', 'Klaten'),
  (6, 'Ayu', 'Kulon Progo'),
  (7, 'Eka', NULL),
  (8, 'Indra', 'Yogyakarta'),
  (9, 'Fitri', 'Bantul'),
  (10, 'Raka', NULL),
  (11, 'Sari', 'Bantul'),
  (12, 'Tio', 'Bantul');
INSERT INTO pesanan (id, pelanggan_id, tanggal, bayar, total) VALUES
  (1, 12, '2027-01-09', 'qris', 20000),
  (2, 3, '2027-01-06', 'qris', 29000),
  (3, 2, '2026-12-31', NULL, 62500),
  (4, 7, '2027-01-05', 'tunai', 40000),
  (5, 4, '2027-01-09', 'tunai', 19500),
  (6, 1, '2027-01-05', 'qris', 69500),
  (7, 9, '2027-01-07', 'tunai', 45000),
  (8, 12, '2027-01-09', 'qris', 20000),
  (9, 6, '2027-01-04', 'kartu', 75500),
  (10, 10, '2026-12-31', 'qris', 80500),
  (11, 4, '2027-01-05', 'tunai', 39500),
  (12, 2, '2027-01-04', 'tunai', 29500),
  (13, 4, '2027-01-09', 'tunai', 35000),
  (14, 1, '2027-01-06', 'tunai', 100000),
  (15, 5, '2027-01-05', 'kartu', 71000),
  (16, 12, '2027-01-09', NULL, 41000),
  (17, 11, '2026-12-31', 'tunai', 20000),
  (18, 3, '2027-01-05', 'qris', 80000),
  (19, 8, '2027-01-06', NULL, 19500),
  (20, 2, '2026-12-31', 'tunai', 8000),
  (21, 4, '2027-01-09', 'qris', 32500);
INSERT INTO item_pesanan (id, pesanan_id, menu_id, jumlah) VALUES
  (1, 1, 14, 1),
  (2, 2, 1, 1),
  (3, 3, 2, 3),
  (4, 4, 1, 1),
  (5, 5, 14, 1),
  (6, 6, 3, 9),
  (7, 7, 8, 2),
  (8, 8, 1, 1),
  (9, 9, 2, 3),
  (10, 10, 14, 1),
  (11, 11, 12, 2),
  (12, 12, 1, 1),
  (13, 13, 8, 1),
  (24, 14, 14, 1),
  (25, 15, 2, 2),
  (26, 16, 1, 1);
`;
