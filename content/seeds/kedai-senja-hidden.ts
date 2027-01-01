/**
 * Isi pengganti untuk menilai jawaban, tidak pernah ditampilkan ke user.
 * Tabelnya sama dengan kedai-senja.ts, barisnya sengaja lain: ada harga di
 * kedua sisi 15.000 dan 20.000, harga di atas 30.000, dan nama serta id yang
 * tidak lagi cocok dengan data yang terlihat.
 */
export const kedaiSenjaHidden = `
TRUNCATE item_pesanan, pesanan, pelanggan, menu;
INSERT INTO menu (id, nama, kategori, harga) VALUES
  (1, 'Air Mineral', 'non-kopi', 8000),
  (2, 'Espresso', 'kopi', 14000),
  (3, 'Roti Bakar', 'makanan', 15000),
  (4, 'Teh Melati', 'non-kopi', 16000),
  (5, 'Latte', 'kopi', 20000),
  (6, 'Donat', 'makanan', 12000),
  (7, 'Kopi Susu', 'kopi', 19000),
  (8, 'Nasi Goreng', 'makanan', 35000),
  (9, 'Affogato', 'kopi', 32000);
INSERT INTO pelanggan (id, nama, kota) VALUES
  (1, 'Fajar', 'Bantul'),
  (2, 'Gita', NULL),
  (3, 'Hana', 'Sleman'),
  (4, 'Ayu', 'Klaten'),
  (5, 'Indra', 'Sleman');
INSERT INTO pesanan (id, pelanggan_id, tanggal, total) VALUES
  (1, 3, '2026-12-03', 40000),
  (2, 1, '2026-12-03', 41000),
  (3, 3, '2026-12-04', 90000),
  (4, 2, '2026-12-05', 16000),
  (5, 5, '2026-12-05', 39000);
INSERT INTO item_pesanan (id, pesanan_id, menu_id, jumlah) VALUES
  (1, 1, 5, 2),
  (2, 2, 9, 1),
  (3, 3, 8, 2),
  (4, 3, 5, 1),
  (5, 4, 4, 1),
  (6, 5, 7, 1),
  (7, 5, 5, 1);
`;
