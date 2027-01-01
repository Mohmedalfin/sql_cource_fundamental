/**
 * Jawaban untuk 36 soal bab "Menggabungkan tabel". Ditulis sebelum pelajarannya ada, untuk
 * menguji datanya. Soal dan kesalahannya dijelaskan di docs/plans/isi-menggabungkan-tabel.md.
 */
import type { ExerciseAnswers } from "./answers";

export const joinAnswers: Record<string, ExerciseAnswers[]> = {
  // INNER JOIN dan ON
  "6.1": [
    {
      title: "Nama menunya",
      starter: "SELECT menu.nama, item_pesanan.jumlah FROM item_pesanan",
      solution: "SELECT menu.nama, item_pesanan.jumlah FROM item_pesanan JOIN menu ON menu.id = item_pesanan.menu_id",
      right: [
        "SELECT menu.nama, item_pesanan.jumlah FROM item_pesanan JOIN menu ON item_pesanan.menu_id = menu.id",
        "SELECT nama, jumlah FROM menu JOIN item_pesanan ON menu_id = menu.id",
      ],
      wrong: ["SELECT menu.nama, item_pesanan.jumlah FROM item_pesanan JOIN menu ON menu.id = item_pesanan.id"],
      rejected: [["SELECT menu.nama, item_pesanan.jumlah FROM item_pesanan", "42P01"]],
      lucky: [
        "SELECT menu.nama, item_pesanan.jumlah FROM item_pesanan JOIN menu ON menu.id = item_pesanan.menu_id LIMIT 11",
        "SELECT menu.nama, item_pesanan.jumlah FROM item_pesanan JOIN menu ON menu.id = item_pesanan.menu_id WHERE item_pesanan.jumlah <= 2",
        "SELECT menu.nama, item_pesanan.jumlah FROM item_pesanan JOIN menu ON menu.id = item_pesanan.menu_id WHERE menu.id <= 4",
      ],
    },
    {
      title: "Siapa memesan berapa",
      starter: "SELECT pesanan.id, pelanggan.nama, pesanan.total FROM pesanan JOIN pelanggan ON pelanggan.id = pesanan.id",
      solution: "SELECT pesanan.id, pelanggan.nama, pesanan.total FROM pesanan JOIN pelanggan ON pelanggan.id = pesanan.pelanggan_id",
      right: ["SELECT pesanan.id, nama, total FROM pelanggan INNER JOIN pesanan ON pelanggan_id = pelanggan.id"],
      wrong: ["SELECT pesanan.id, pelanggan.nama, pesanan.total FROM pesanan JOIN pelanggan ON pelanggan.id = pesanan.id"],
      lucky: [
        "SELECT pesanan.id, pelanggan.nama, pesanan.total FROM pesanan JOIN pelanggan ON pelanggan.id = pesanan.pelanggan_id WHERE pesanan.id NOT IN (3, 7)",
        "SELECT pesanan.id, pelanggan.nama, pesanan.total FROM pesanan JOIN pelanggan ON pelanggan.id = pesanan.pelanggan_id WHERE pesanan.id <= 8",
        "SELECT pesanan.id, pelanggan.nama, pesanan.total FROM pesanan JOIN pelanggan ON pelanggan.id = pesanan.pelanggan_id LIMIT 6",
      ],
    },
    {
      title: "Isi tiap pesanan",
      solution: "SELECT pesanan.tanggal, item_pesanan.menu_id, item_pesanan.jumlah FROM pesanan JOIN item_pesanan ON item_pesanan.pesanan_id = pesanan.id",
      right: ["SELECT tanggal, menu_id, jumlah FROM item_pesanan JOIN pesanan ON pesanan.id = pesanan_id"],
      wrong: [
        "SELECT pesanan.tanggal, item_pesanan.menu_id, item_pesanan.jumlah FROM pesanan JOIN item_pesanan ON item_pesanan.id = pesanan.id",
      ],
      lucky: [
        "SELECT pesanan.tanggal, item_pesanan.menu_id, item_pesanan.jumlah FROM pesanan JOIN item_pesanan ON item_pesanan.pesanan_id = pesanan.id LIMIT 11",
        "SELECT pesanan.tanggal, item_pesanan.menu_id, item_pesanan.jumlah FROM pesanan JOIN item_pesanan ON item_pesanan.pesanan_id = pesanan.id WHERE pesanan.tanggal >= '2027-01-11'",
        "SELECT pesanan.tanggal, item_pesanan.menu_id, item_pesanan.jumlah FROM pesanan JOIN item_pesanan ON item_pesanan.pesanan_id = pesanan.id WHERE item_pesanan.jumlah < 3",
      ],
    },
    {
      title: "Dua nomor",
      solution: "SELECT pelanggan.id AS nomor_pelanggan, pelanggan.nama, pesanan.id AS nomor_pesanan FROM pelanggan JOIN pesanan ON pesanan.pelanggan_id = pelanggan.id",
      right: [
        "SELECT pelanggan.id AS nomor_pelanggan, pelanggan.nama, pesanan.id AS nomor_pesanan FROM pesanan JOIN pelanggan ON pesanan.pelanggan_id = pelanggan.id",
        "SELECT pesanan.pelanggan_id AS nomor_pelanggan, pelanggan.nama, pesanan.id AS nomor_pesanan FROM pelanggan JOIN pesanan ON pesanan.pelanggan_id = pelanggan.id",
      ],
      wrong: [
        "SELECT pesanan.id AS nomor_pelanggan, pelanggan.nama, pelanggan.id AS nomor_pesanan FROM pelanggan JOIN pesanan ON pesanan.pelanggan_id = pelanggan.id",
      ],
      rejected: [
        ["SELECT id AS nomor_pelanggan, nama, pesanan.id AS nomor_pesanan FROM pelanggan JOIN pesanan ON pesanan.pelanggan_id = pelanggan.id", "42702"],
      ],
      lucky: [
        "SELECT pelanggan.id AS nomor_pelanggan, pelanggan.nama, pesanan.id AS nomor_pesanan FROM pelanggan JOIN pesanan ON pesanan.pelanggan_id = pelanggan.id WHERE pelanggan.nama NOT IN ('Dimas', 'Eka')",
        "SELECT pelanggan.id AS nomor_pelanggan, pelanggan.nama, pesanan.id AS nomor_pesanan FROM pelanggan JOIN pesanan ON pesanan.pelanggan_id = pelanggan.id WHERE pelanggan.id <= 8",
        "SELECT pelanggan.id AS nomor_pelanggan, pelanggan.nama, pesanan.id AS nomor_pesanan FROM pelanggan JOIN pesanan ON pesanan.pelanggan_id = pelanggan.id LIMIT 6",
      ],
    },
    {
      title: "Dapur protes",
      starter: "SELECT item_pesanan.pesanan_id, menu.nama FROM item_pesanan JOIN menu ON menu.id = item_pesanan.pesanan_id",
      solution: "SELECT item_pesanan.pesanan_id, menu.nama FROM item_pesanan JOIN menu ON menu.id = item_pesanan.menu_id",
      right: ["SELECT item_pesanan.pesanan_id, menu.nama FROM item_pesanan JOIN menu ON item_pesanan.menu_id = menu.id"],
      wrong: ["SELECT item_pesanan.pesanan_id, menu.nama FROM item_pesanan JOIN menu ON menu.id = item_pesanan.pesanan_id"],
      lucky: [
        "SELECT item_pesanan.pesanan_id, menu.nama FROM item_pesanan JOIN menu ON menu.id = item_pesanan.menu_id LIMIT 11",
        "SELECT item_pesanan.pesanan_id, menu.nama FROM item_pesanan JOIN menu ON menu.id = item_pesanan.menu_id WHERE menu.id < 5",
        "SELECT item_pesanan.pesanan_id, menu.nama FROM item_pesanan JOIN menu ON menu.id = item_pesanan.menu_id WHERE item_pesanan.pesanan_id <= 8",
      ],
    },
    {
      title: "Tiga belanja terbesar",
      ordered: true,
      solution: "SELECT pelanggan.nama, pesanan.total FROM pesanan JOIN pelanggan ON pelanggan.id = pesanan.pelanggan_id ORDER BY pesanan.total DESC LIMIT 3",
      right: [
        "SELECT pelanggan.nama, pesanan.total FROM pesanan JOIN pelanggan ON pelanggan.id = pesanan.pelanggan_id ORDER BY total DESC LIMIT 3",
        "SELECT pelanggan.nama, pesanan.total FROM pesanan LEFT JOIN pelanggan ON pelanggan.id = pesanan.pelanggan_id WHERE pelanggan.id IS NOT NULL ORDER BY pesanan.total DESC LIMIT 3",
      ],
      wrong: [
        "SELECT pelanggan.nama, pesanan.total FROM pesanan JOIN pelanggan ON pelanggan.id = pesanan.pelanggan_id ORDER BY pesanan.total LIMIT 3",
        "SELECT pelanggan.nama, pesanan.total FROM pesanan JOIN pelanggan ON pelanggan.id = pesanan.id ORDER BY pesanan.total DESC LIMIT 3",
        "SELECT pelanggan.nama, pesanan.total FROM pesanan LEFT JOIN pelanggan ON pelanggan.id = pesanan.pelanggan_id ORDER BY pesanan.total DESC LIMIT 3",
      ],
      lucky: [
        "SELECT pelanggan.nama, pesanan.total FROM pesanan JOIN pelanggan ON pelanggan.id = pesanan.pelanggan_id WHERE pesanan.total >= 40000 ORDER BY pesanan.total DESC",
        "SELECT pelanggan.nama, pesanan.total FROM pesanan JOIN pelanggan ON pelanggan.id = pesanan.pelanggan_id WHERE pesanan.total <= 85000 ORDER BY pesanan.total DESC LIMIT 3",
        "SELECT pelanggan.nama, pesanan.total FROM pesanan JOIN pelanggan ON pelanggan.id = pesanan.pelanggan_id WHERE pesanan.id < 5 ORDER BY pesanan.total DESC LIMIT 3",
      ],
    },
  ],
  // Alias dan JOIN banyak tabel
  "6.2": [
    {
      title: "Nama yang lebih pendek",
      starter: "SELECT m.nama, m.harga FROM item_pesanan i JOIN menu ON menu.id = i.menu_id",
      solution: "SELECT m.nama, m.harga FROM item_pesanan i JOIN menu m ON m.id = i.menu_id",
      right: ["SELECT menu.nama, menu.harga FROM item_pesanan JOIN menu ON menu.id = item_pesanan.menu_id"],
      wrong: [],
      rejected: [
        ["SELECT m.nama, m.harga FROM item_pesanan i JOIN menu ON menu.id = i.menu_id", "42P01"],
        ["SELECT m.nama, m.harga FROM item_pesanan i JOIN menu m ON menu.id = i.menu_id", "42P01"],
      ],
      lucky: [
        "SELECT m.nama, m.harga FROM item_pesanan i JOIN menu m ON m.id = i.menu_id LIMIT 11",
        "SELECT m.nama, m.harga FROM item_pesanan i JOIN menu m ON m.id = i.menu_id WHERE m.harga BETWEEN 15000 AND 30000",
        "SELECT m.nama, m.harga FROM item_pesanan i JOIN menu m ON m.id = i.menu_id WHERE i.id <= 11",
      ],
    },
    {
      title: "Isi tiap nota",
      starter: "SELECT o.id, m.nama, i.jumlah FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id",
      solution: "SELECT o.id, m.nama, i.jumlah FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id",
      right: [
        "SELECT i.pesanan_id AS id, m.nama, i.jumlah FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id",
        "SELECT o.id, m.nama, i.jumlah FROM menu m JOIN item_pesanan i ON i.menu_id = m.id JOIN pesanan o ON o.id = i.pesanan_id",
      ],
      wrong: [
        "SELECT o.id, m.nama, i.jumlah FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = o.id",
      ],
      rejected: [["SELECT o.id, m.nama, i.jumlah FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id", "42P01"]],
      lucky: [
        "SELECT o.id, m.nama, i.jumlah FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id LIMIT 11",
        "SELECT o.id, m.nama, i.jumlah FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id WHERE o.id <= 8",
        "SELECT o.id, m.nama, i.jumlah FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id WHERE i.jumlah IN (1, 2)",
      ],
    },
    {
      title: "Siapa memesan berapa porsi",
      solution: "SELECT p.nama, i.menu_id, i.jumlah FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id JOIN item_pesanan i ON i.pesanan_id = o.id",
      right: [
        "SELECT p.nama, i.menu_id, i.jumlah FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id JOIN item_pesanan i ON o.id = i.pesanan_id",
      ],
      wrong: [
        "SELECT p.nama, i.menu_id, i.jumlah FROM pelanggan p JOIN item_pesanan i ON i.pesanan_id = p.id",
        "SELECT p.nama, i.menu_id, i.jumlah FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id JOIN item_pesanan i ON i.id = o.id",
      ],
      lucky: [
        "SELECT p.nama, i.menu_id, i.jumlah FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id JOIN item_pesanan i ON i.pesanan_id = o.id LIMIT 9",
        "SELECT p.nama, i.menu_id, i.jumlah FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id JOIN item_pesanan i ON i.pesanan_id = o.id WHERE i.jumlah <= 2",
        "SELECT p.nama, i.menu_id, i.jumlah FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id JOIN item_pesanan i ON i.pesanan_id = o.id WHERE p.nama IN ('Ayu', 'Bima', 'Citra', 'Fitri')",
      ],
    },
    {
      title: "Siapa memesan apa",
      solution: "SELECT p.nama AS pelanggan, m.nama AS menu FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id",
      right: [
        "SELECT p.nama AS pelanggan, m.nama AS menu FROM menu m JOIN item_pesanan i ON i.menu_id = m.id JOIN pesanan o ON o.id = i.pesanan_id JOIN pelanggan p ON p.id = o.pelanggan_id",
      ],
      wrong: ["SELECT p.nama AS pelanggan, m.nama AS menu FROM pelanggan p JOIN menu m ON m.id = p.id"],
      lucky: [
        "SELECT p.nama AS pelanggan, m.nama AS menu FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id LIMIT 9",
        "SELECT p.nama AS pelanggan, m.nama AS menu FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id WHERE m.id <= 4",
        "SELECT p.nama AS pelanggan, m.nama AS menu FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id WHERE p.id IN (1, 2, 3, 8)",
      ],
    },
    {
      title: "Menu yang salah",
      starter: "SELECT o.tanggal, m.nama FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.id",
      solution: "SELECT o.tanggal, m.nama FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id",
      right: [
        "SELECT o.tanggal, m.nama FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON i.menu_id = m.id",
      ],
      wrong: [
        "SELECT o.tanggal, m.nama FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.id",
      ],
      lucky: [
        "SELECT o.tanggal, m.nama FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id LIMIT 11",
        "SELECT o.tanggal, m.nama FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id WHERE o.tanggal BETWEEN '2027-01-11' AND '2027-01-14'",
        "SELECT o.tanggal, m.nama FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id WHERE m.id NOT IN (5, 6)",
      ],
    },
    {
      title: "Buku penjualan",
      ordered: true,
      solution: "SELECT o.tanggal, p.nama AS pelanggan, m.nama AS menu, i.jumlah FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id ORDER BY o.tanggal, m.nama",
      right: [
        "SELECT o.tanggal, p.nama AS pelanggan, m.nama AS menu, i.jumlah FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id ORDER BY tanggal, menu",
        "SELECT o.tanggal, p.nama AS pelanggan, m.nama AS menu, i.jumlah FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id ORDER BY 1, 3",
      ],
      wrong: [
        "SELECT o.tanggal, p.nama AS pelanggan, m.nama AS menu, i.jumlah FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id ORDER BY o.tanggal, p.nama, m.nama",
        "SELECT o.tanggal, p.nama AS pelanggan, m.nama AS menu, i.jumlah FROM pesanan o JOIN pelanggan p ON p.id = o.id JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id ORDER BY o.tanggal, m.nama",
        "SELECT o.tanggal, p.nama AS pelanggan, m.nama AS menu, i.jumlah FROM pesanan o LEFT JOIN pelanggan p ON p.id = o.pelanggan_id JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id ORDER BY o.tanggal, m.nama",
      ],
      lucky: [
        "SELECT o.tanggal, p.nama AS pelanggan, m.nama AS menu, i.jumlah FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id ORDER BY o.tanggal, m.nama LIMIT 9",
        "SELECT o.tanggal, p.nama AS pelanggan, m.nama AS menu, i.jumlah FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id WHERE o.tanggal <= '2027-01-14' ORDER BY o.tanggal, m.nama",
        "SELECT o.tanggal, p.nama AS pelanggan, m.nama AS menu, i.jumlah FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id WHERE i.jumlah <= 2 ORDER BY o.tanggal, m.nama",
      ],
    },
  ],
  // LEFT JOIN dan RIGHT JOIN
  "6.3": [
    {
      title: "Semua menu",
      starter: "SELECT m.nama, i.jumlah FROM menu m JOIN item_pesanan i ON i.menu_id = m.id",
      solution: "SELECT m.nama, i.jumlah FROM menu m LEFT JOIN item_pesanan i ON i.menu_id = m.id",
      right: [
        "SELECT m.nama, i.jumlah FROM item_pesanan i RIGHT JOIN menu m ON m.id = i.menu_id",
        "SELECT m.nama, i.jumlah FROM menu m FULL JOIN item_pesanan i ON i.menu_id = m.id",
      ],
      wrong: [
        "SELECT m.nama, i.jumlah FROM menu m JOIN item_pesanan i ON i.menu_id = m.id",
        "SELECT m.nama, i.jumlah FROM menu m RIGHT JOIN item_pesanan i ON i.menu_id = m.id",
      ],
      lucky: [
        "SELECT m.nama, i.jumlah FROM menu m LEFT JOIN item_pesanan i ON i.menu_id = m.id LIMIT 13",
        "SELECT m.nama, i.jumlah FROM menu m LEFT JOIN item_pesanan i ON i.menu_id = m.id WHERE m.id <= 6",
        "SELECT m.nama, i.jumlah FROM menu m LEFT JOIN item_pesanan i ON i.menu_id = m.id AND i.jumlah <= 2",
      ],
    },
    {
      title: "Kupon untuk yang belum pesan",
      starter: "SELECT p.nama FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id",
      solution: "SELECT p.nama FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id WHERE o.id IS NULL",
      right: [
        "SELECT p.nama FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id WHERE o.pelanggan_id IS NULL",
        "SELECT p.nama FROM pesanan o RIGHT JOIN pelanggan p ON p.id = o.pelanggan_id WHERE o.id IS NULL",
        "SELECT nama FROM pelanggan p WHERE NOT EXISTS (SELECT 1 FROM pesanan o WHERE o.pelanggan_id = p.id)",
      ],
      wrong: [
        "SELECT p.nama FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id",
        "SELECT p.nama FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id WHERE o.id = NULL",
        "SELECT p.nama FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id WHERE p.kota IS NULL",
        "SELECT nama FROM pelanggan WHERE id NOT IN (SELECT pelanggan_id FROM pesanan)",
      ],
      lucky: [
        "SELECT nama FROM pelanggan WHERE id IN (4, 5)",
        "SELECT nama FROM pelanggan WHERE nama IN ('Dimas', 'Eka')",
        "SELECT nama FROM pelanggan WHERE id BETWEEN 4 AND 7",
      ],
    },
    {
      title: "Kapan mereka datang",
      solution: "SELECT p.nama, o.tanggal FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id",
      right: ["SELECT p.nama, o.tanggal FROM pesanan o RIGHT JOIN pelanggan p ON p.id = o.pelanggan_id"],
      wrong: [
        "SELECT p.nama, o.tanggal FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id",
        "SELECT p.nama, o.tanggal FROM pesanan o LEFT JOIN pelanggan p ON p.id = o.pelanggan_id",
        "SELECT p.nama, o.tanggal FROM pelanggan p FULL JOIN pesanan o ON o.pelanggan_id = p.id",
      ],
      lucky: [
        "SELECT p.nama, o.tanggal FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id LIMIT 8",
        "SELECT p.nama, o.tanggal FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id WHERE p.id <= 8",
        "SELECT p.nama, o.tanggal FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id AND o.tanggal > '2027-01-10'",
      ],
    },
    {
      title: "Menu yang tidak laku",
      solution: "SELECT m.nama, m.harga FROM menu m LEFT JOIN item_pesanan i ON i.menu_id = m.id WHERE i.id IS NULL",
      right: [
        "SELECT m.nama, m.harga FROM menu m LEFT JOIN item_pesanan i ON i.menu_id = m.id WHERE i.menu_id IS NULL",
        "SELECT nama, harga FROM menu WHERE id NOT IN (SELECT menu_id FROM item_pesanan)",
      ],
      wrong: [
        "SELECT m.nama, m.harga FROM menu m JOIN item_pesanan i ON i.menu_id = m.id WHERE i.id IS NULL",
        "SELECT m.nama, m.harga FROM item_pesanan i LEFT JOIN menu m ON m.id = i.menu_id WHERE i.id IS NULL",
      ],
      lucky: [
        "SELECT nama, harga FROM menu WHERE id >= 5",
        "SELECT nama, harga FROM menu WHERE harga IN (23000, 12000)",
        "SELECT nama, harga FROM menu WHERE nama IN ('Kopi Susu Gula Aren', 'Teh Melati')",
      ],
    },
    {
      title: "Pesanan yang hilang",
      starter: "SELECT p.nama, o.id AS pesanan, o.total FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id",
      solution: "SELECT p.nama, o.id AS pesanan, o.total FROM pelanggan p RIGHT JOIN pesanan o ON o.pelanggan_id = p.id",
      right: ["SELECT p.nama, o.id AS pesanan, o.total FROM pesanan o LEFT JOIN pelanggan p ON p.id = o.pelanggan_id"],
      wrong: [
        "SELECT p.nama, o.id AS pesanan, o.total FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id",
        "SELECT p.nama, o.id AS pesanan, o.total FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id",
        "SELECT p.nama, o.id AS pesanan, o.total FROM pelanggan p FULL JOIN pesanan o ON o.pelanggan_id = p.id",
      ],
      lucky: [
        "SELECT p.nama, o.id AS pesanan, o.total FROM pelanggan p RIGHT JOIN pesanan o ON o.pelanggan_id = p.id LIMIT 8",
        "SELECT p.nama, o.id AS pesanan, o.total FROM pelanggan p RIGHT JOIN pesanan o ON o.pelanggan_id = p.id WHERE o.id <= 8",
        "SELECT p.nama, o.id AS pesanan, o.total FROM pelanggan p RIGHT JOIN pesanan o ON o.pelanggan_id = p.id WHERE o.total < 90000",
      ],
    },
    {
      title: "Kebiasaan tiap pelanggan",
      solution: "SELECT p.nama AS pelanggan, m.nama AS menu FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id LEFT JOIN item_pesanan i ON i.pesanan_id = o.id LEFT JOIN menu m ON m.id = i.menu_id",
      right: [
        "SELECT p.nama AS pelanggan, m.nama AS menu FROM item_pesanan i JOIN menu m ON m.id = i.menu_id JOIN pesanan o ON o.id = i.pesanan_id RIGHT JOIN pelanggan p ON p.id = o.pelanggan_id",
      ],
      wrong: [
        "SELECT p.nama AS pelanggan, m.nama AS menu FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id LEFT JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id",
      ],
      lucky: [
        "SELECT p.nama AS pelanggan, m.nama AS menu FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id LEFT JOIN item_pesanan i ON i.pesanan_id = o.id LEFT JOIN menu m ON m.id = i.menu_id LIMIT 11",
        "SELECT p.nama AS pelanggan, m.nama AS menu FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id LEFT JOIN item_pesanan i ON i.pesanan_id = o.id LEFT JOIN menu m ON m.id = i.menu_id WHERE p.id <= 8",
        "SELECT p.nama AS pelanggan, m.nama AS menu FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id LEFT JOIN item_pesanan i ON i.pesanan_id = o.id AND i.jumlah <= 2 LEFT JOIN menu m ON m.id = i.menu_id",
      ],
    },
  ],
  // JOIN dengan WHERE dan GROUP BY
  "6.4": [
    {
      title: "Porsi tiap kategori",
      starter: "SELECT m.kategori, COUNT(*) AS porsi FROM item_pesanan i JOIN menu m ON m.id = i.menu_id GROUP BY m.kategori",
      solution: "SELECT m.kategori, SUM(i.jumlah) AS porsi FROM item_pesanan i JOIN menu m ON m.id = i.menu_id GROUP BY m.kategori",
      right: ["SELECT m.kategori, SUM(i.jumlah) AS porsi FROM menu m JOIN item_pesanan i ON i.menu_id = m.id GROUP BY 1"],
      wrong: [
        "SELECT m.kategori, COUNT(*) AS porsi FROM item_pesanan i JOIN menu m ON m.id = i.menu_id GROUP BY m.kategori",
      ],
      lucky: [
        "SELECT m.kategori, SUM(i.jumlah) AS porsi FROM item_pesanan i JOIN menu m ON m.id = i.menu_id WHERE i.jumlah <= 2 GROUP BY m.kategori",
        "SELECT m.kategori, SUM(i.jumlah) AS porsi FROM item_pesanan i JOIN menu m ON m.id = i.menu_id WHERE m.id <= 4 GROUP BY m.kategori",
        "SELECT m.kategori, SUM(i.jumlah) AS porsi FROM item_pesanan i JOIN menu m ON m.id = i.menu_id WHERE m.kategori IN ('kopi', 'non-kopi', 'makanan') GROUP BY m.kategori",
      ],
    },
    {
      title: "Pesanan dari Sleman",
      starter: "SELECT p.nama, o.tanggal, o.total FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id",
      solution: "SELECT p.nama, o.tanggal, o.total FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id WHERE p.kota = 'Sleman'",
      right: [
        "SELECT p.nama, o.tanggal, o.total FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id AND p.kota = 'Sleman'",
        "SELECT p.nama, o.tanggal, o.total FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id WHERE p.kota IN ('Sleman')",
      ],
      wrong: [
        "SELECT p.nama, o.tanggal, o.total FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id",
        "SELECT p.nama, o.tanggal, o.total FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id WHERE p.kota = 'sleman'",
      ],
      lucky: [
        "SELECT p.nama, o.tanggal, o.total FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id WHERE p.id IN (1, 2)",
        "SELECT p.nama, o.tanggal, o.total FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id WHERE p.kota LIKE 'S%'",
        "SELECT p.nama, o.tanggal, o.total FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id WHERE p.kota <> 'Bantul'",
      ],
    },
    {
      title: "Belanja tiap orang",
      solution: "SELECT p.nama, SUM(o.total) AS belanja FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id GROUP BY p.nama",
      right: [
        "SELECT p.nama, SUM(o.total) AS belanja FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id GROUP BY p.id",
        "SELECT p.nama, SUM(o.total) AS belanja FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id GROUP BY p.nama",
      ],
      wrong: [
        "SELECT p.nama, SUM(o.total) AS belanja FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id GROUP BY p.nama, o.id",
        "SELECT p.nama, SUM(o.total) AS belanja FROM pesanan o JOIN pelanggan p ON p.id = o.id GROUP BY p.nama",
      ],
      lucky: [
        "SELECT p.nama, SUM(DISTINCT o.total) AS belanja FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id GROUP BY p.nama",
        "SELECT p.nama, SUM(o.total) AS belanja FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id WHERE o.total < 90000 GROUP BY p.nama",
        "SELECT p.nama, SUM(o.total) AS belanja FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id WHERE p.id <= 8 GROUP BY p.nama",
      ],
    },
    {
      title: "Yang datang dan yang belum",
      solution: "SELECT p.nama, COUNT(o.id) AS banyak_pesanan FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id GROUP BY p.nama",
      right: [
        "SELECT p.nama, COUNT(o.id) AS banyak_pesanan FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id GROUP BY p.id",
        "SELECT p.nama, COUNT(o.total) AS banyak_pesanan FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id GROUP BY p.nama",
      ],
      wrong: [
        "SELECT p.nama, COUNT(*) AS banyak_pesanan FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id GROUP BY p.nama",
        "SELECT p.nama, COUNT(o.id) AS banyak_pesanan FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id GROUP BY p.nama",
      ],
      lucky: [
        "SELECT p.nama, COUNT(DISTINCT o.tanggal) AS banyak_pesanan FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id GROUP BY p.nama",
        "SELECT p.nama, COUNT(o.id) AS banyak_pesanan FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id WHERE p.id <= 8 GROUP BY p.nama",
        "SELECT p.nama, COUNT(DISTINCT o.total) AS banyak_pesanan FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id GROUP BY p.nama",
      ],
    },
    {
      title: "Pesanan borongan",
      starter: "SELECT m.nama, COUNT(i.id) AS borongan FROM menu m LEFT JOIN item_pesanan i ON i.menu_id = m.id WHERE i.jumlah >= 2 GROUP BY m.nama",
      solution: "SELECT m.nama, COUNT(i.id) AS borongan FROM menu m LEFT JOIN item_pesanan i ON i.menu_id = m.id AND i.jumlah >= 2 GROUP BY m.nama",
      right: [
        "SELECT m.nama, COUNT(i.id) AS borongan FROM menu m LEFT JOIN item_pesanan i ON i.menu_id = m.id AND i.jumlah > 1 GROUP BY m.nama",
        "SELECT m.nama, COUNT(i.id) FILTER (WHERE i.jumlah >= 2) AS borongan FROM menu m LEFT JOIN item_pesanan i ON i.menu_id = m.id GROUP BY m.nama",
      ],
      wrong: [
        "SELECT m.nama, COUNT(i.id) AS borongan FROM menu m LEFT JOIN item_pesanan i ON i.menu_id = m.id WHERE i.jumlah >= 2 GROUP BY m.nama",
        "SELECT m.nama, COUNT(i.id) AS borongan FROM menu m LEFT JOIN item_pesanan i ON i.menu_id = m.id WHERE i.jumlah >= 2 OR i.id IS NULL GROUP BY m.nama",
      ],
      lucky: [
        "SELECT m.nama, COUNT(i.id) AS borongan FROM menu m LEFT JOIN item_pesanan i ON i.menu_id = m.id AND i.jumlah = 2 GROUP BY m.nama",
        "SELECT m.nama, COUNT(i.id) AS borongan FROM menu m LEFT JOIN item_pesanan i ON i.menu_id = m.id AND i.jumlah >= 2 WHERE m.id <= 6 GROUP BY m.nama",
        "SELECT m.nama, COUNT(DISTINCT i.jumlah) AS borongan FROM menu m LEFT JOIN item_pesanan i ON i.menu_id = m.id AND i.jumlah >= 2 GROUP BY m.nama",
      ],
    },
    {
      title: "Kategori terlaris",
      ordered: true,
      solution: "SELECT m.kategori, SUM(i.jumlah) AS porsi FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id WHERE o.tanggal >= '2027-01-12' GROUP BY m.kategori HAVING SUM(i.jumlah) >= 2 ORDER BY porsi DESC",
      right: [
        "SELECT m.kategori, SUM(i.jumlah) AS porsi FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id WHERE o.tanggal > '2027-01-11' GROUP BY m.kategori HAVING SUM(i.jumlah) >= 2 ORDER BY porsi DESC",
        "SELECT m.kategori, SUM(i.jumlah) AS porsi FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id WHERE o.tanggal >= '2027-01-12' GROUP BY m.kategori HAVING SUM(i.jumlah) >= 2 ORDER BY SUM(i.jumlah) DESC",
        "SELECT m.kategori, SUM(i.jumlah) AS porsi FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id WHERE o.tanggal >= '2027-01-12' GROUP BY m.kategori HAVING SUM(i.jumlah) > 1 ORDER BY porsi DESC",
      ],
      wrong: [
        "SELECT m.kategori, SUM(i.jumlah) AS porsi FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id GROUP BY m.kategori HAVING SUM(i.jumlah) >= 2 ORDER BY porsi DESC",
        "SELECT m.kategori, SUM(i.jumlah) AS porsi FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id WHERE o.tanggal >= '2027-01-12' AND i.jumlah >= 2 GROUP BY m.kategori ORDER BY porsi DESC",
      ],
      lucky: [
        "SELECT m.kategori, SUM(i.jumlah) AS porsi FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id WHERE o.id >= 4 GROUP BY m.kategori HAVING SUM(i.jumlah) >= 2 ORDER BY porsi DESC",
        "SELECT m.kategori, SUM(i.jumlah) AS porsi FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id WHERE o.tanggal <> '2027-01-11' GROUP BY m.kategori HAVING SUM(i.jumlah) >= 2 ORDER BY porsi DESC",
        "SELECT m.kategori, SUM(i.jumlah) AS porsi FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id WHERE o.tanggal >= '2027-01-12' AND i.jumlah <= 2 GROUP BY m.kategori HAVING SUM(i.jumlah) >= 2 ORDER BY porsi DESC",
      ],
    },
  ],
  // FULL, CROSS, dan SELF JOIN
  "6.5": [
    {
      title: "Siapa mengajak siapa",
      starter: "SELECT teman.nama, pengajak.nama AS pengajak FROM pelanggan teman JOIN pelanggan pengajak ON pengajak.id = teman.id",
      solution: "SELECT teman.nama, pengajak.nama AS pengajak FROM pelanggan teman JOIN pelanggan pengajak ON pengajak.id = teman.diajak_oleh",
      right: [
        "SELECT teman.nama, pengajak.nama AS pengajak FROM pelanggan pengajak JOIN pelanggan teman ON teman.diajak_oleh = pengajak.id",
      ],
      wrong: [
        "SELECT teman.nama, pengajak.nama AS pengajak FROM pelanggan teman JOIN pelanggan pengajak ON pengajak.id = teman.id",
        "SELECT teman.nama, pengajak.nama AS pengajak FROM pelanggan teman JOIN pelanggan pengajak ON teman.id = pengajak.diajak_oleh",
      ],
      lucky: [
        "SELECT teman.nama, pengajak.nama AS pengajak FROM pelanggan teman JOIN pelanggan pengajak ON pengajak.id = teman.diajak_oleh LIMIT 4",
        "SELECT teman.nama, pengajak.nama AS pengajak FROM pelanggan teman JOIN pelanggan pengajak ON pengajak.id = teman.diajak_oleh WHERE teman.id <= 8",
        "SELECT teman.nama, pengajak.nama AS pengajak FROM pelanggan teman JOIN pelanggan pengajak ON pengajak.id = teman.diajak_oleh WHERE pengajak.id < teman.id",
      ],
    },
    {
      title: "Ukuran gelas",
      starter: "SELECT m.nama, u.nama AS ukuran FROM menu m JOIN ukuran u ON u.id = m.id WHERE m.kategori = 'non-kopi'",
      solution: "SELECT m.nama, u.nama AS ukuran FROM menu m CROSS JOIN ukuran u WHERE m.kategori = 'non-kopi'",
      right: [
        "SELECT m.nama, u.nama AS ukuran FROM menu m, ukuran u WHERE m.kategori = 'non-kopi'",
        "SELECT m.nama, u.nama AS ukuran FROM menu m JOIN ukuran u ON true WHERE m.kategori = 'non-kopi'",
      ],
      wrong: ["SELECT m.nama, u.nama AS ukuran FROM menu m JOIN ukuran u ON u.id = m.id WHERE m.kategori = 'non-kopi'"],
      rejected: [
        ["SELECT m.nama, u.nama AS ukuran FROM menu m CROSS JOIN ukuran u ON u.id = m.id WHERE m.kategori = 'non-kopi'", "42601"],
      ],
      lucky: [
        "SELECT m.nama, u.nama AS ukuran FROM menu m CROSS JOIN ukuran u WHERE m.id IN (2, 6)",
        "SELECT m.nama, u.nama AS ukuran FROM menu m CROSS JOIN ukuran u WHERE m.kategori NOT IN ('kopi', 'makanan')",
        "SELECT m.nama, u.nama AS ukuran FROM menu m CROSS JOIN ukuran u WHERE m.kategori = 'non-kopi' AND u.id <= 3",
      ],
    },
    {
      title: "Dua buku jadi satu",
      solution: "SELECT p.nama, o.total FROM pelanggan p FULL JOIN pesanan o ON o.pelanggan_id = p.id",
      right: ["SELECT p.nama, o.total FROM pesanan o FULL OUTER JOIN pelanggan p ON p.id = o.pelanggan_id"],
      wrong: [
        "SELECT p.nama, o.total FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id",
        "SELECT p.nama, o.total FROM pesanan o LEFT JOIN pelanggan p ON p.id = o.pelanggan_id",
      ],
      lucky: [
        "SELECT p.nama, o.total FROM pelanggan p FULL JOIN pesanan o ON o.pelanggan_id = p.id LIMIT 10",
        "SELECT p.nama, o.total FROM pelanggan p FULL JOIN pesanan o ON o.pelanggan_id = p.id WHERE o.total < 90000 OR o.id IS NULL",
        "SELECT p.nama, o.total FROM pelanggan p FULL JOIN pesanan o ON o.pelanggan_id = p.id WHERE p.id <= 8 OR p.id IS NULL",
      ],
    },
    {
      title: "Daftar harga baru",
      solution: "SELECT m.nama, u.nama AS ukuran, m.harga + u.tambahan AS harga FROM menu m CROSS JOIN ukuran u WHERE m.kategori = 'kopi'",
      right: [
        "SELECT m.nama, u.nama AS ukuran, m.harga + u.tambahan AS harga FROM ukuran u, menu m WHERE m.kategori = 'kopi'",
        "SELECT m.nama, u.nama AS ukuran, u.tambahan + m.harga AS harga FROM menu m CROSS JOIN ukuran u WHERE m.kategori = 'kopi'",
      ],
      wrong: [
        "SELECT m.nama, u.nama AS ukuran, m.harga FROM menu m CROSS JOIN ukuran u WHERE m.kategori = 'kopi'",
        "SELECT m.nama, u.nama AS ukuran, m.harga + u.tambahan AS harga FROM menu m CROSS JOIN ukuran u",
      ],
      lucky: [
        "SELECT m.nama, u.nama AS ukuran, m.harga + u.tambahan AS harga FROM menu m CROSS JOIN ukuran u WHERE m.id IN (1, 4, 5)",
        "SELECT m.nama, u.nama AS ukuran, m.harga + CASE u.nama WHEN 'sedang' THEN 3000 WHEN 'besar' THEN 5000 ELSE 0 END AS harga FROM menu m CROSS JOIN ukuran u WHERE m.kategori = 'kopi'",
        "SELECT m.nama, u.nama AS ukuran, m.harga + u.tambahan AS harga FROM menu m CROSS JOIN ukuran u WHERE m.kategori = 'kopi' AND u.id <= 3",
      ],
    },
    {
      title: "Yang datang sendiri",
      starter: "SELECT teman.nama, pengajak.nama AS pengajak FROM pelanggan teman JOIN pelanggan pengajak ON pengajak.id = teman.diajak_oleh",
      solution: "SELECT teman.nama, pengajak.nama AS pengajak FROM pelanggan teman LEFT JOIN pelanggan pengajak ON pengajak.id = teman.diajak_oleh",
      right: [
        "SELECT teman.nama, pengajak.nama AS pengajak FROM pelanggan pengajak RIGHT JOIN pelanggan teman ON teman.diajak_oleh = pengajak.id",
      ],
      wrong: [
        "SELECT teman.nama, pengajak.nama AS pengajak FROM pelanggan teman JOIN pelanggan pengajak ON pengajak.id = teman.diajak_oleh",
        "SELECT teman.nama, pengajak.nama AS pengajak FROM pelanggan teman RIGHT JOIN pelanggan pengajak ON pengajak.id = teman.diajak_oleh",
        "SELECT teman.nama, pengajak.nama AS pengajak FROM pelanggan teman FULL JOIN pelanggan pengajak ON pengajak.id = teman.diajak_oleh",
      ],
      lucky: [
        "SELECT teman.nama, pengajak.nama AS pengajak FROM pelanggan teman LEFT JOIN pelanggan pengajak ON pengajak.id = teman.diajak_oleh LIMIT 6",
        "SELECT teman.nama, pengajak.nama AS pengajak FROM pelanggan teman LEFT JOIN pelanggan pengajak ON pengajak.id = teman.diajak_oleh WHERE teman.id <= 8",
        "SELECT teman.nama, pengajak.nama AS pengajak FROM pelanggan teman LEFT JOIN pelanggan pengajak ON pengajak.id = teman.diajak_oleh AND pengajak.id <= 3",
      ],
    },
    {
      title: "Pengajak teraktif",
      solution: "SELECT pengajak.nama, COUNT(teman.id) AS banyak_teman FROM pelanggan pengajak LEFT JOIN pelanggan teman ON teman.diajak_oleh = pengajak.id GROUP BY pengajak.nama",
      right: [
        "SELECT pengajak.nama, COUNT(teman.id) AS banyak_teman FROM pelanggan pengajak LEFT JOIN pelanggan teman ON teman.diajak_oleh = pengajak.id GROUP BY pengajak.id",
        "SELECT pengajak.nama, COUNT(teman.diajak_oleh) AS banyak_teman FROM pelanggan pengajak LEFT JOIN pelanggan teman ON teman.diajak_oleh = pengajak.id GROUP BY pengajak.nama",
      ],
      wrong: [
        "SELECT pengajak.nama, COUNT(*) AS banyak_teman FROM pelanggan pengajak LEFT JOIN pelanggan teman ON teman.diajak_oleh = pengajak.id GROUP BY pengajak.nama",
        "SELECT teman.nama, COUNT(pengajak.id) AS banyak_teman FROM pelanggan teman LEFT JOIN pelanggan pengajak ON pengajak.id = teman.diajak_oleh GROUP BY teman.nama",
      ],
      lucky: [
        "SELECT pengajak.nama, COUNT(teman.id) AS banyak_teman FROM pelanggan pengajak LEFT JOIN pelanggan teman ON teman.diajak_oleh = pengajak.id GROUP BY pengajak.nama LIMIT 6",
        "SELECT pengajak.nama, COUNT(teman.id) AS banyak_teman FROM pelanggan pengajak LEFT JOIN pelanggan teman ON teman.diajak_oleh = pengajak.id WHERE pengajak.id <= 8 GROUP BY pengajak.nama",
        "SELECT pengajak.nama, COUNT(teman.id) AS banyak_teman FROM pelanggan pengajak LEFT JOIN pelanggan teman ON teman.diajak_oleh = pengajak.id AND teman.id > pengajak.id GROUP BY pengajak.nama",
      ],
    },
  ],
  // Tantangan akhir
  "6.6": [
    {
      title: "Nota pesanan 1",
      solution: "SELECT m.nama, i.jumlah, m.harga * i.jumlah AS subtotal FROM item_pesanan i JOIN menu m ON m.id = i.menu_id WHERE i.pesanan_id = 1",
      right: [
        "SELECT m.nama, i.jumlah, i.jumlah * m.harga AS subtotal FROM item_pesanan i JOIN menu m ON m.id = i.menu_id WHERE i.pesanan_id = 1",
        "SELECT m.nama, i.jumlah, m.harga * i.jumlah AS subtotal FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id WHERE o.id = 1",
      ],
      wrong: [
        "SELECT m.nama, i.jumlah, m.harga * i.jumlah AS subtotal FROM item_pesanan i JOIN menu m ON m.id = i.menu_id WHERE i.id = 1",
        "SELECT m.nama, i.jumlah, m.harga AS subtotal FROM item_pesanan i JOIN menu m ON m.id = i.menu_id WHERE i.pesanan_id = 1",
      ],
      lucky: [
        "SELECT m.nama, i.jumlah, m.harga * i.jumlah AS subtotal FROM item_pesanan i JOIN menu m ON m.id = i.menu_id WHERE i.id <= 2",
        "SELECT m.nama, i.jumlah, m.harga * i.jumlah AS subtotal FROM item_pesanan i JOIN menu m ON m.id = i.menu_id WHERE i.id IN (1, 2)",
        "SELECT m.nama, i.jumlah, m.harga * i.jumlah AS subtotal FROM item_pesanan i JOIN menu m ON m.id = i.menu_id WHERE i.pesanan_id = 1 LIMIT 2",
      ],
    },
    {
      title: "Pemesan Croissant",
      solution: "SELECT o.tanggal, p.nama FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id LEFT JOIN pelanggan p ON p.id = o.pelanggan_id WHERE m.nama = 'Croissant'",
      right: [
        "SELECT o.tanggal, p.nama FROM pesanan o LEFT JOIN pelanggan p ON p.id = o.pelanggan_id JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id WHERE m.nama = 'Croissant'",
      ],
      wrong: [
        "SELECT o.tanggal, p.nama FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id JOIN pelanggan p ON p.id = o.pelanggan_id WHERE m.nama = 'Croissant'",
      ],
      lucky: [
        "SELECT o.tanggal, p.nama FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id LEFT JOIN pelanggan p ON p.id = o.pelanggan_id WHERE m.id = 3",
        "SELECT o.tanggal, p.nama FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id LEFT JOIN pelanggan p ON p.id = o.pelanggan_id WHERE m.kategori = 'makanan'",
        "SELECT o.tanggal, p.nama FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id LEFT JOIN pelanggan p ON p.id = o.pelanggan_id WHERE m.nama LIKE 'Croissant%'",
        "SELECT o.tanggal, p.nama FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id LEFT JOIN pelanggan p ON p.id = o.pelanggan_id WHERE m.harga = 25000",
      ],
    },
    {
      title: "Kota yang sepi",
      solution: "SELECT p.kota, COUNT(o.id) AS banyak_pesanan FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id WHERE p.kota IS NOT NULL GROUP BY p.kota",
      right: [
        "SELECT p.kota, COUNT(o.id) AS banyak_pesanan FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id WHERE p.kota IS NOT NULL GROUP BY 1",
        "SELECT p.kota, COUNT(o.id) AS banyak_pesanan FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id GROUP BY p.kota HAVING p.kota IS NOT NULL",
      ],
      wrong: [
        "SELECT p.kota, COUNT(*) AS banyak_pesanan FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id WHERE p.kota IS NOT NULL GROUP BY p.kota",
        "SELECT p.kota, COUNT(o.id) AS banyak_pesanan FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id WHERE p.kota IS NOT NULL GROUP BY p.kota",
        "SELECT p.kota, COUNT(o.id) AS banyak_pesanan FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id GROUP BY p.kota",
      ],
      lucky: [
        "SELECT p.kota, COUNT(o.id) AS banyak_pesanan FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id WHERE p.kota IN ('Sleman', 'Bantul', 'Yogyakarta') GROUP BY p.kota",
        "SELECT p.kota, COUNT(o.id) AS banyak_pesanan FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id WHERE p.id IN (1, 2, 3, 5) GROUP BY p.kota",
        "SELECT p.kota, COUNT(DISTINCT o.total) AS banyak_pesanan FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id WHERE p.kota IS NOT NULL GROUP BY p.kota",
      ],
    },
    {
      title: "Pembeli tanpa nama",
      solution: "SELECT COUNT(*) AS banyak_pesanan, SUM(total) AS uang FROM pesanan WHERE pelanggan_id IS NULL",
      right: [
        "SELECT COUNT(id) AS banyak_pesanan, SUM(total) AS uang FROM pesanan WHERE pelanggan_id IS NULL",
        "SELECT COUNT(*) AS banyak_pesanan, SUM(o.total) AS uang FROM pesanan o LEFT JOIN pelanggan p ON p.id = o.pelanggan_id WHERE p.id IS NULL",
      ],
      wrong: [
        "SELECT COUNT(*) AS banyak_pesanan, SUM(o.total) AS uang FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id WHERE o.pelanggan_id IS NULL",
        "SELECT COUNT(*) AS banyak_pesanan, SUM(o.total) AS uang FROM pelanggan p FULL JOIN pesanan o ON o.pelanggan_id = p.id WHERE p.id IS NULL OR o.id IS NULL",
      ],
      lucky: [
        "SELECT COUNT(*) AS banyak_pesanan, SUM(total) AS uang FROM pesanan WHERE id IN (3, 7)",
        "SELECT 2 AS banyak_pesanan, 65000 AS uang",
        "SELECT COUNT(*) AS banyak_pesanan, SUM(total) AS uang FROM pesanan WHERE pelanggan_id IS NULL AND total <= 50000",
      ],
    },
    {
      title: "Hadiah untuk pengajak",
      solution: "SELECT pengajak.nama AS pengajak, SUM(o.total) AS belanja_teman FROM pelanggan pengajak JOIN pelanggan teman ON teman.diajak_oleh = pengajak.id JOIN pesanan o ON o.pelanggan_id = teman.id GROUP BY pengajak.nama",
      right: [
        "SELECT pengajak.nama AS pengajak, SUM(o.total) AS belanja_teman FROM pelanggan pengajak JOIN pelanggan teman ON teman.diajak_oleh = pengajak.id JOIN pesanan o ON o.pelanggan_id = teman.id GROUP BY pengajak.id",
        "SELECT pengajak.nama AS pengajak, SUM(o.total) AS belanja_teman FROM pesanan o JOIN pelanggan teman ON teman.id = o.pelanggan_id JOIN pelanggan pengajak ON pengajak.id = teman.diajak_oleh GROUP BY pengajak.nama",
      ],
      wrong: [
        "SELECT pengajak.nama AS pengajak, SUM(o.total) AS belanja_teman FROM pelanggan pengajak JOIN pelanggan teman ON teman.diajak_oleh = pengajak.id JOIN pesanan o ON o.pelanggan_id = pengajak.id GROUP BY pengajak.nama",
        "SELECT teman.nama AS pengajak, SUM(o.total) AS belanja_teman FROM pelanggan pengajak JOIN pelanggan teman ON teman.diajak_oleh = pengajak.id JOIN pesanan o ON o.pelanggan_id = teman.id GROUP BY teman.nama",
      ],
      lucky: [
        "SELECT pengajak.nama AS pengajak, SUM(DISTINCT o.total) AS belanja_teman FROM pelanggan pengajak JOIN pelanggan teman ON teman.diajak_oleh = pengajak.id JOIN pesanan o ON o.pelanggan_id = teman.id GROUP BY pengajak.nama",
        "SELECT pengajak.nama AS pengajak, SUM(o.total) AS belanja_teman FROM pelanggan pengajak JOIN pelanggan teman ON teman.diajak_oleh = pengajak.id JOIN pesanan o ON o.pelanggan_id = teman.id WHERE teman.id <= 8 GROUP BY pengajak.nama",
        "SELECT pengajak.nama AS pengajak, SUM(o.total) AS belanja_teman FROM pelanggan pengajak JOIN pelanggan teman ON teman.diajak_oleh = pengajak.id JOIN pesanan o ON o.pelanggan_id = teman.id WHERE pengajak.id IN (1, 2) GROUP BY pengajak.nama",
      ],
    },
    {
      title: "Laporan Sleman",
      ordered: true,
      solution: "SELECT m.kategori, SUM(m.harga * i.jumlah) AS omzet FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id WHERE p.kota = 'Sleman' GROUP BY m.kategori ORDER BY omzet DESC",
      right: [
        "SELECT m.kategori, SUM(m.harga * i.jumlah) AS omzet FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id AND p.kota = 'Sleman' GROUP BY m.kategori ORDER BY omzet DESC",
        "SELECT m.kategori, SUM(m.harga * i.jumlah) AS omzet FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id WHERE p.kota = 'Sleman' GROUP BY m.kategori ORDER BY SUM(i.jumlah * m.harga) DESC",
      ],
      wrong: [
        "SELECT m.kategori, SUM(o.total) AS omzet FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id WHERE p.kota = 'Sleman' GROUP BY m.kategori ORDER BY omzet DESC",
        "SELECT m.kategori, SUM(m.harga * i.jumlah) AS omzet FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id GROUP BY m.kategori ORDER BY omzet DESC",
      ],
      lucky: [
        "SELECT m.kategori, SUM(m.harga * i.jumlah) AS omzet FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id WHERE p.id IN (1, 2) GROUP BY m.kategori ORDER BY omzet DESC",
        "SELECT m.kategori, SUM(m.harga * i.jumlah) AS omzet FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id WHERE p.kota LIKE 'S%' GROUP BY m.kategori ORDER BY omzet DESC",
        "SELECT m.kategori, SUM(m.harga * i.jumlah) AS omzet FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id WHERE p.kota <> 'Bantul' GROUP BY m.kategori ORDER BY omzet DESC",
      ],
    },
  ],
};
