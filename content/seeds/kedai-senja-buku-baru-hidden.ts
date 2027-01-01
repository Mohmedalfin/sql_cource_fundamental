/**
 * Isi pengganti untuk menilai jawaban di bab "Menggabungkan tabel", tidak pernah
 * ditampilkan. Yang dijaga supaya jawaban yang benar tetap punya satu hasil:
 * - nama pelanggan dan nama menu tidak ada yang kembar, jadi mengelompokkan dengan nama
 *   sama hasilnya dengan nomornya;
 * - di tanggal yang sama tidak ada menu yang dipesan dua kali, dan total terbesar, porsi,
 *   dan omzet tiap kategori tidak ada yang sama, jadi urutannya pasti;
 * - setiap pesanan punya isi, dan totalnya sama dengan harga menu dikali jumlahnya.
 *
 * Yang membongkar jawaban kebetulan: nomor yang artinya berbeda, kota dan kategori baru,
 * jumlah 3, dua pesanan bernilai sama dari orang yang sama, dan dua pesanan di hari yang sama.
 */
export const kedaiSenjaBukuBaruHidden = `
TRUNCATE item_pesanan, pesanan, pelanggan, menu, ukuran;
INSERT INTO menu (id, nama, kategori, harga) VALUES
  (1, 'Teh Tarik', 'non-kopi', 16000),
  (2, 'Latte', 'kopi', 27000),
  (3, 'Air Mineral', 'non-kopi', 5000),
  (4, 'Croissant', 'makanan', 24000),
  (5, 'Nasi Goreng', 'makanan', 35000),
  (6, 'Kopi Tubruk', 'kopi', 15500),
  (7, 'Croissant Cokelat', 'makanan', 28000),
  (8, 'Cappuccino', 'kopi', 20000),
  (9, 'Kopi Luwak', 'kopi', 45000),
  (10, 'Jus Alpukat', 'non-kopi', 25000),
  (12, 'Wedang Uwuh', 'tradisional', 13000),
  (13, 'Soda Gembira', 'non-kopi', 18000),
  (14, 'Kerupuk', 'camilan', 3000),
  (15, 'Martabak', 'makanan', 19000);
INSERT INTO ukuran (id, nama, tambahan) VALUES
  (1, 'reguler', 0),
  (2, 'sedang', 4000),
  (3, 'besar', 7000),
  (5, 'jumbo', 9000);
INSERT INTO pelanggan (id, nama, kota, diajak_oleh) VALUES
  (1, 'Gita', 'Yogyakarta', 4),
  (2, 'Hana', 'Bantul', NULL),
  (3, 'Indra', 'Sleman', 9),
  (4, 'Raka', 'Solo', 2),
  (5, 'Sari', 'Sleman', 4),
  (6, 'Tio', NULL, NULL),
  (7, 'Ayu', 'Sleman', 4),
  (9, 'Dimas', 'Klaten', 3),
  (10, 'Eka', 'Yogyakarta', 3),
  (11, 'Bima', NULL, 7),
  (12, 'Citra', 'Sleman', 11),
  (14, 'Fitri', 'Magelang', NULL);
INSERT INTO pesanan (id, pelanggan_id, tanggal, total) VALUES
  (1, 5, '2027-01-12', 83000),
  (2, NULL, '2027-01-10', 56000),
  (3, 1, '2027-01-09', 45000),
  (4, 7, '2027-01-12', 105000),
  (5, NULL, '2027-01-13', 72000),
  (6, 5, '2027-01-14', 31000),
  (7, 3, '2027-01-14', 32000),
  (8, 5, '2027-01-16', 31000),
  (9, 9, '2027-01-15', 28000),
  (10, 9, '2027-01-15', 13000),
  (11, 4, '2027-01-16', 25000),
  (12, NULL, '2027-01-20', 16000),
  (13, 12, '2027-01-20', 60000),
  (15, 6, '2027-01-13', 180000),
  (16, 11, '2027-01-12', 9000);
INSERT INTO item_pesanan (id, pesanan_id, menu_id, jumlah) VALUES
  (1, 5, 4, 3),
  (2, 9, 7, 1),
  (3, 1, 1, 2),
  (4, 12, 1, 1),
  (5, 7, 2, 1),
  (6, 3, 9, 1),
  (7, 13, 13, 2),
  (8, 11, 10, 1),
  (9, 1, 4, 1),
  (10, 16, 14, 3),
  (11, 8, 6, 2),
  (12, 4, 5, 3),
  (14, 13, 4, 1),
  (15, 1, 2, 1),
  (17, 6, 6, 2),
  (18, 10, 12, 1),
  (19, 15, 9, 4),
  (20, 7, 3, 1),
  (21, 2, 7, 2);
`;
