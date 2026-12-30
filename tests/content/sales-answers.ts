/**
 * Jawaban untuk 36 soal bab "Meringkas penjualan": yang benar, yang salah, dan yang hanya
 * cocok karena kebetulan. Ditulis sebelum pelajarannya ada, untuk menguji datanya.
 */
export type SalesExercise = {
  title: string;
  solution: string;
  ordered?: true;
  /** Isi awal editor. Kosong kalau menulis dari nol. */
  starter?: string;
  right: string[];
  /** Jalan, tetapi hasilnya beda di data yang terlihat. */
  wrong: string[];
  /** Ditolak PostgreSQL, dengan kode kesalahannya. */
  rejected?: [sql: string, code: string][];
  /** Cocok dengan data yang terlihat, tetapi tidak dengan data tersembunyi. */
  lucky: string[];
};

const deposits = "SELECT tanggal, bayar, COUNT(*) AS banyak_pesanan, SUM(total) AS setoran, ROUND(AVG(total)) AS rata_rata FROM pesanan GROUP BY tanggal, bayar";
const loyal = "SELECT pelanggan_id, COUNT(*) AS banyak_pesanan FROM pesanan";
const spending = "SELECT pelanggan_id, SUM(total) AS belanja FROM pesanan";
const portions = "SELECT menu_id, SUM(jumlah) AS porsi FROM item_pesanan GROUP BY menu_id";
const averages = "SELECT tanggal, ROUND(AVG(total)) AS rata_rata FROM pesanan";
const visits = "SELECT pelanggan_id, MAX(tanggal) AS terakhir FROM pesanan";
const report = (where: string, having: string, order = "uang DESC") =>
  `SELECT tanggal, bayar, COUNT(*) AS banyak_pesanan, SUM(total) AS uang FROM pesanan ${where} GROUP BY tanggal, bayar ${having} ORDER BY ${order}`;

export const salesAnswers: Record<string, SalesExercise[]> = {
  "5.1": [
    {
      title: "Uang satu minggu",
      starter: "SELECT COUNT(total) AS penjualan FROM pesanan",
      solution: "SELECT SUM(total) AS penjualan FROM pesanan",
      right: ["SELECT sum(p.total) penjualan FROM pesanan p"],
      wrong: ["SELECT SUM(total) FROM pesanan", "SELECT SUM(DISTINCT total) AS penjualan FROM pesanan"],
      lucky: ["SELECT 413000 AS penjualan", "SELECT SUM(total) AS penjualan FROM pesanan WHERE id BETWEEN 9 AND 18", "SELECT SUM(total) AS penjualan FROM pesanan WHERE tanggal >= '2027-01-04'"],
    },
    {
      title: "Rata-rata belanja",
      starter: "SELECT SUM(total) AS rata_rata FROM pesanan",
      solution: "SELECT ROUND(AVG(total)) AS rata_rata FROM pesanan",
      right: ["SELECT ROUND(AVG(total), 0) AS rata_rata FROM pesanan"],
      wrong: ["SELECT ROUND(AVG(DISTINCT total)) AS rata_rata FROM pesanan"],
      lucky: ["SELECT AVG(total) AS rata_rata FROM pesanan", "SELECT SUM(total) / COUNT(*) AS rata_rata FROM pesanan", "SELECT SUM(total) / 10 AS rata_rata FROM pesanan"],
    },
    {
      title: "Ujung harga",
      solution: "SELECT MIN(harga) AS termurah, MAX(harga) AS termahal FROM menu",
      right: ["SELECT MIN(m.harga) termurah, MAX(m.harga) termahal FROM menu m"],
      wrong: ["SELECT MAX(harga) AS termurah, MIN(harga) AS termahal FROM menu", "SELECT MAX(harga) AS termahal, MIN(harga) AS termurah FROM menu"],
      lucky: ["SELECT MIN(harga) AS termurah, MAX(harga) AS termahal FROM menu WHERE kategori = 'non-kopi'", "SELECT MIN(harga) AS termurah, MAX(harga) AS termahal FROM menu WHERE id <= 10", "SELECT 12000 AS termurah, 30000 AS termahal"],
    },
    {
      title: "Sudah bayar berapa",
      solution: "SELECT COUNT(*) AS banyak_pesanan, COUNT(bayar) AS sudah_dibayar FROM pesanan",
      right: ["SELECT COUNT(id) AS banyak_pesanan, COUNT(*) FILTER (WHERE bayar IS NOT NULL) AS sudah_dibayar FROM pesanan"],
      wrong: ["SELECT COUNT(*) AS banyak_pesanan, COUNT(*) AS sudah_dibayar FROM pesanan", "SELECT COUNT(bayar) AS banyak_pesanan, COUNT(bayar) AS sudah_dibayar FROM pesanan"],
      lucky: ["SELECT COUNT(*) AS banyak_pesanan, COUNT(*) - 1 AS sudah_dibayar FROM pesanan", "SELECT COUNT(*) AS banyak_pesanan, SUM(CASE WHEN bayar IN ('tunai', 'qris') THEN 1 ELSE 0 END) AS sudah_dibayar FROM pesanan"],
    },
    {
      title: "Satu angka saja",
      starter: "SELECT menu_id, SUM(jumlah) AS porsi FROM item_pesanan",
      solution: "SELECT SUM(jumlah) AS porsi FROM item_pesanan",
      right: ["SELECT SUM(i.jumlah) AS porsi FROM item_pesanan AS i"],
      wrong: ["SELECT COUNT(*) AS porsi FROM item_pesanan", "SELECT SUM(jumlah) AS porsi FROM item_pesanan GROUP BY menu_id"],
      rejected: [["SELECT menu_id, SUM(jumlah) AS porsi FROM item_pesanan", "42803"]],
      lucky: ["SELECT SUM(jumlah) AS porsi FROM item_pesanan WHERE menu_id <= 10", "SELECT SUM(jumlah) AS porsi FROM item_pesanan WHERE jumlah <= 3", "SELECT 18 AS porsi"],
    },
    {
      title: "Isi laci kasir",
      solution: "SELECT COUNT(*) AS banyak_pesanan, SUM(total) AS uang_tunai, ROUND(AVG(total)) AS rata_rata FROM pesanan WHERE bayar = 'tunai'",
      right: ["SELECT COUNT(bayar) AS banyak_pesanan, SUM(total) AS uang_tunai, ROUND(AVG(total)) AS rata_rata FROM pesanan WHERE bayar IN ('tunai')"],
      wrong: [
        "SELECT COUNT(*) AS banyak_pesanan, SUM(total) AS uang_tunai, ROUND(AVG(total)) AS rata_rata FROM pesanan",
        "SELECT COUNT(*) AS banyak_pesanan, SUM(total) AS uang_tunai, ROUND(AVG(total)) AS rata_rata FROM pesanan WHERE bayar = 'Tunai'",
      ],
      lucky: [
        "SELECT COUNT(*) AS banyak_pesanan, SUM(total) AS uang_tunai, ROUND(AVG(total)) AS rata_rata FROM pesanan WHERE bayar != 'qris'",
        "SELECT COUNT(*) AS banyak_pesanan, SUM(total) AS uang_tunai, AVG(total) AS rata_rata FROM pesanan WHERE bayar = 'tunai'",
        "SELECT COUNT(*) AS banyak_pesanan, SUM(total) AS uang_tunai, SUM(total) / COUNT(*) AS rata_rata FROM pesanan WHERE bayar = 'tunai'",
      ],
    },
  ],
  "5.2": [
    {
      title: "Menu tiap kategori",
      starter: "SELECT kategori, COUNT(*) AS banyak_menu FROM menu",
      solution: "SELECT kategori, COUNT(*) AS banyak_menu FROM menu GROUP BY kategori",
      right: ["SELECT kategori, COUNT(id) AS banyak_menu FROM menu GROUP BY 1 ORDER BY kategori"],
      wrong: ["SELECT kategori, COUNT(*) AS banyak_menu FROM menu GROUP BY kategori, nama"],
      rejected: [["SELECT kategori, COUNT(*) AS banyak_menu FROM menu", "42803"]],
      lucky: ["SELECT kategori, COUNT(DISTINCT harga) AS banyak_menu FROM menu GROUP BY kategori", "SELECT kategori, COUNT(*) AS banyak_menu FROM menu WHERE id <= 10 GROUP BY kategori"],
    },
    {
      title: "Antrean kasir",
      starter: "SELECT tanggal, bayar, COUNT(*) AS banyak_pesanan FROM pesanan GROUP BY tanggal",
      solution: "SELECT tanggal, bayar, COUNT(*) AS banyak_pesanan FROM pesanan GROUP BY tanggal, bayar",
      right: ["SELECT tanggal, bayar, COUNT(total) AS banyak_pesanan FROM pesanan GROUP BY bayar, tanggal"],
      wrong: ["SELECT tanggal, bayar, COUNT(bayar) AS banyak_pesanan FROM pesanan GROUP BY tanggal, bayar", "SELECT tanggal, bayar, COUNT(*) AS banyak_pesanan FROM pesanan GROUP BY tanggal, bayar, id"],
      rejected: [["SELECT tanggal, bayar, COUNT(*) AS banyak_pesanan FROM pesanan GROUP BY tanggal", "42803"]],
      lucky: ["SELECT tanggal, bayar, COUNT(DISTINCT total) AS banyak_pesanan FROM pesanan GROUP BY tanggal, bayar", "SELECT tanggal, bayar, COUNT(DISTINCT pelanggan_id) AS banyak_pesanan FROM pesanan GROUP BY tanggal, bayar"],
    },
    {
      title: "Harga tiap kategori",
      solution: "SELECT kategori, MIN(harga) AS termurah, MAX(harga) AS termahal FROM menu GROUP BY kategori",
      right: ["SELECT m.kategori, MIN(m.harga) AS termurah, MAX(m.harga) AS termahal FROM menu m GROUP BY m.kategori"],
      wrong: ["SELECT kategori, nama, MIN(harga) AS termurah, MAX(harga) AS termahal FROM menu GROUP BY kategori, nama", "SELECT kategori, MIN(harga) AS termurah, MAX(harga) AS termahal FROM menu GROUP BY kategori, harga"],
      lucky: ["SELECT kategori, MIN(harga) AS termurah, MAX(harga) AS termahal FROM menu WHERE id <= 10 GROUP BY kategori", "SELECT kategori, MIN(harga) AS termurah, MAX(harga) AS termahal FROM menu WHERE harga <= 30000 GROUP BY kategori"],
    },
    {
      title: "Kebiasaan bayar",
      solution: "SELECT pelanggan_id, bayar, SUM(total) AS belanja FROM pesanan GROUP BY pelanggan_id, bayar",
      right: ["SELECT pelanggan_id, bayar, SUM(total) AS belanja FROM pesanan GROUP BY 2, 1"],
      wrong: ["SELECT pelanggan_id, SUM(total) AS belanja FROM pesanan GROUP BY pelanggan_id, bayar", "SELECT pelanggan_id, bayar, MAX(total) AS belanja FROM pesanan GROUP BY pelanggan_id, bayar"],
      lucky: ["SELECT pelanggan_id, bayar, SUM(DISTINCT total) AS belanja FROM pesanan GROUP BY pelanggan_id, bayar", "SELECT pelanggan_id, bayar, SUM(total) AS belanja FROM pesanan WHERE tanggal BETWEEN '2027-01-04' AND '2027-01-07' GROUP BY pelanggan_id, bayar"],
    },
    {
      title: "Kota yang kosong",
      starter: "SELECT kota, COUNT(kota) AS banyak_pelanggan FROM pelanggan GROUP BY kota",
      solution: "SELECT kota, COUNT(*) AS banyak_pelanggan FROM pelanggan GROUP BY kota",
      right: ["SELECT kota, COUNT(nama) AS banyak_pelanggan FROM pelanggan GROUP BY kota"],
      wrong: ["SELECT kota, COUNT(*) AS banyak_pelanggan FROM pelanggan WHERE kota IS NOT NULL GROUP BY kota", "SELECT COALESCE(kota, 'belum diisi') AS kota, COUNT(*) AS banyak_pelanggan FROM pelanggan GROUP BY 1"],
      lucky: ["SELECT kota, COUNT(DISTINCT nama) AS banyak_pelanggan FROM pelanggan GROUP BY kota", "SELECT kota, COUNT(*) AS banyak_pelanggan FROM pelanggan WHERE id <= 8 GROUP BY kota"],
    },
    {
      title: "Lembar setoran",
      solution: deposits,
      right: [deposits.replace("tanggal, bayar, COUNT(*)", "tanggal, bayar, COUNT(id)")],
      wrong: [`${deposits}, total`, deposits.replace("AVG(total)", "MAX(total)")],
      lucky: [deposits.replace("ROUND(AVG(total))", "AVG(total)"), deposits.replace("ROUND(AVG(total))", "SUM(total) / COUNT(*)")],
    },
  ],
  "5.3": [
    {
      title: "Laci tiap hari",
      starter: "SELECT tanggal, SUM(total) AS uang_tunai FROM pesanan GROUP BY tanggal",
      solution: "SELECT tanggal, SUM(total) AS uang_tunai FROM pesanan WHERE bayar = 'tunai' GROUP BY tanggal",
      right: ["SELECT tanggal, SUM(total) AS uang_tunai FROM pesanan WHERE bayar LIKE 'tunai' GROUP BY tanggal"],
      wrong: ["SELECT tanggal, SUM(total) AS uang_tunai FROM pesanan WHERE bayar = 'tunai' GROUP BY tanggal, bayar, total", "SELECT tanggal, SUM(total) AS uang_tunai FROM pesanan WHERE bayar = 'Tunai' GROUP BY tanggal"],
      lucky: ["SELECT tanggal, SUM(total) AS uang_tunai FROM pesanan WHERE bayar != 'qris' GROUP BY tanggal", "SELECT tanggal, SUM(total) AS uang_tunai FROM pesanan WHERE bayar = 'tunai' AND total <= 90000 GROUP BY tanggal"],
    },
    {
      title: "Menu untuk promo",
      starter: "SELECT kategori, COUNT(*) AS banyak_menu FROM menu GROUP BY kategori",
      solution: "SELECT kategori, COUNT(*) AS banyak_menu FROM menu WHERE harga >= 16000 GROUP BY kategori",
      right: ["SELECT kategori, COUNT(*) AS banyak_menu FROM menu WHERE NOT harga < 16000 GROUP BY kategori"],
      wrong: ["SELECT kategori, COUNT(*) AS banyak_menu FROM menu WHERE harga > 16000 GROUP BY kategori"],
      rejected: [["SELECT kategori, COUNT(*) AS banyak_menu FROM menu GROUP BY kategori HAVING harga >= 16000", "42803"]],
      lucky: ["SELECT kategori, COUNT(*) AS banyak_menu FROM menu WHERE harga > 15000 GROUP BY kategori", "SELECT kategori, COUNT(*) AS banyak_menu FROM menu WHERE harga BETWEEN 16000 AND 30000 GROUP BY kategori"],
    },
    {
      title: "Kota yang jelas",
      solution: "SELECT kota, COUNT(*) AS banyak_pelanggan FROM pelanggan WHERE kota IS NOT NULL GROUP BY kota",
      right: ["SELECT kota, COUNT(*) AS banyak_pelanggan FROM pelanggan GROUP BY kota HAVING kota IS NOT NULL", "SELECT kota, COUNT(kota) AS banyak_pelanggan FROM pelanggan GROUP BY kota HAVING COUNT(kota) > 0"],
      wrong: ["SELECT kota, COUNT(*) AS banyak_pelanggan FROM pelanggan GROUP BY kota", "SELECT kota, COUNT(*) AS banyak_pelanggan FROM pelanggan WHERE kota != NULL GROUP BY kota"],
      lucky: ["SELECT kota, COUNT(*) AS banyak_pelanggan FROM pelanggan WHERE kota IN ('Sleman', 'Bantul', 'Yogyakarta') GROUP BY kota", "SELECT kota, COUNT(*) AS banyak_pelanggan FROM pelanggan WHERE id NOT IN (4, 8) GROUP BY kota"],
    },
    {
      title: "Dua hari pertama",
      solution: "SELECT bayar, MAX(total) AS terbesar FROM pesanan WHERE tanggal BETWEEN '2027-01-04' AND '2027-01-05' GROUP BY bayar",
      right: ["SELECT bayar, MAX(total) AS terbesar FROM pesanan WHERE tanggal IN ('2027-01-04', '2027-01-05') GROUP BY bayar", "SELECT bayar, MAX(total) AS terbesar FROM pesanan WHERE tanggal >= '2027-01-04' AND tanggal < '2027-01-06' GROUP BY bayar"],
      wrong: ["SELECT bayar, MAX(total) AS terbesar FROM pesanan WHERE tanggal > '2027-01-04' AND tanggal <= '2027-01-05' GROUP BY bayar", "SELECT bayar, MAX(total) AS terbesar FROM pesanan GROUP BY bayar"],
      lucky: ["SELECT bayar, MAX(total) AS terbesar FROM pesanan WHERE tanggal <= '2027-01-05' GROUP BY bayar", "SELECT bayar, MAX(total) AS terbesar FROM pesanan WHERE id <= 13 GROUP BY bayar"],
    },
    {
      title: "Urutan yang salah",
      starter: "SELECT kategori, COUNT(*) AS banyak_menu FROM menu GROUP BY kategori WHERE kategori != 'makanan'",
      solution: "SELECT kategori, COUNT(*) AS banyak_menu FROM menu WHERE kategori != 'makanan' GROUP BY kategori",
      right: ["SELECT kategori, COUNT(*) AS banyak_menu FROM menu WHERE kategori IN ('kopi', 'non-kopi') GROUP BY kategori", "SELECT kategori, COUNT(*) AS banyak_menu FROM menu GROUP BY kategori HAVING kategori <> 'makanan'"],
      wrong: ["SELECT kategori, COUNT(*) AS banyak_menu FROM menu GROUP BY kategori", "SELECT kategori, COUNT(*) AS banyak_menu FROM menu WHERE kategori != 'Makanan' GROUP BY kategori"],
      rejected: [["SELECT kategori, COUNT(*) AS banyak_menu FROM menu GROUP BY kategori WHERE kategori != 'makanan'", "42601"]],
      lucky: ["SELECT kategori, COUNT(*) AS banyak_menu FROM menu WHERE id NOT IN (3, 8, 9) GROUP BY kategori", "SELECT kategori, COUNT(DISTINCT harga) AS banyak_menu FROM menu WHERE kategori != 'makanan' GROUP BY kategori"],
    },
    {
      title: "Tiga pelanggan lama",
      solution: "SELECT pelanggan_id, COUNT(*) AS banyak_pesanan, SUM(total) AS belanja FROM pesanan WHERE pelanggan_id IN (1, 2, 3) AND total >= 30000 GROUP BY pelanggan_id",
      right: ["SELECT pelanggan_id, COUNT(*) AS banyak_pesanan, SUM(total) AS belanja FROM pesanan WHERE pelanggan_id BETWEEN 1 AND 3 AND total >= 30000 GROUP BY pelanggan_id"],
      wrong: [
        "SELECT pelanggan_id, COUNT(*) AS banyak_pesanan, SUM(total) AS belanja FROM pesanan WHERE pelanggan_id IN (1, 2, 3) AND total > 30000 GROUP BY pelanggan_id",
        "SELECT pelanggan_id, COUNT(*) AS banyak_pesanan, SUM(total) AS belanja FROM pesanan WHERE total >= 30000 GROUP BY pelanggan_id",
      ],
      lucky: [
        "SELECT pelanggan_id, COUNT(*) AS banyak_pesanan, SUM(total) AS belanja FROM pesanan WHERE pelanggan_id IN (1, 2, 3) AND total > 25000 GROUP BY pelanggan_id",
        "SELECT pelanggan_id, COUNT(*) AS banyak_pesanan, SUM(total) AS belanja FROM pesanan WHERE pelanggan_id IN (1, 2, 3) AND total BETWEEN 30000 AND 90000 GROUP BY pelanggan_id",
        "SELECT pelanggan_id, COUNT(*) AS banyak_pesanan, SUM(total) AS belanja FROM pesanan WHERE pelanggan_id IN (1, 2) AND total >= 30000 GROUP BY pelanggan_id",
      ],
    },
  ],
  "5.4": [
    {
      title: "Pelanggan setia",
      starter: "SELECT pelanggan_id, COUNT(*) AS banyak_pesanan FROM pesanan GROUP BY pelanggan_id",
      solution: `${loyal} GROUP BY pelanggan_id HAVING COUNT(*) > 1`,
      right: [`${loyal} GROUP BY pelanggan_id HAVING COUNT(*) >= 2`, `${loyal} GROUP BY pelanggan_id HAVING NOT COUNT(*) = 1`],
      wrong: [`${loyal} GROUP BY pelanggan_id HAVING COUNT(*) >= 1`, `${loyal} GROUP BY pelanggan_id HAVING COUNT(*) > 2`],
      rejected: [[`${loyal} GROUP BY pelanggan_id HAVING banyak_pesanan > 1`, "42703"], [`${loyal} WHERE COUNT(*) > 1 GROUP BY pelanggan_id`, "42803"]],
      lucky: [`${loyal} GROUP BY pelanggan_id HAVING COUNT(DISTINCT tanggal) > 1`, `${loyal} WHERE pelanggan_id <= 3 GROUP BY pelanggan_id`, `${loyal} GROUP BY pelanggan_id HAVING COUNT(*) BETWEEN 2 AND 3`],
    },
    {
      title: "Menu laris",
      starter: `${portions} HAVING COUNT(*) >= 5`,
      solution: `${portions} HAVING SUM(jumlah) >= 5`,
      right: [`${portions} HAVING SUM(jumlah) > 4`],
      wrong: [`${portions} HAVING SUM(jumlah) > 5`, `${portions} HAVING COUNT(*) >= 3`],
      lucky: [`${portions} HAVING AVG(jumlah) > 1.5`, `${portions} HAVING SUM(jumlah) BETWEEN 5 AND 7`, `${portions} HAVING menu_id <= 2`],
    },
    {
      title: "Hari dengan pesanan kecil",
      solution: `${averages} GROUP BY tanggal HAVING AVG(total) < 50000`,
      right: [`${averages} GROUP BY tanggal HAVING ROUND(AVG(total)) < 50000`, `${averages} GROUP BY tanggal HAVING SUM(total) < 50000 * COUNT(*)`],
      wrong: [`${averages} GROUP BY tanggal HAVING AVG(total) <= 50000`, `${averages} WHERE total < 50000 GROUP BY tanggal`],
      lucky: [`${averages} GROUP BY tanggal HAVING COUNT(*) > 2`, `${averages} GROUP BY tanggal HAVING AVG(total) < 49000`],
    },
    {
      title: "Belanja 100 ribu",
      solution: `${spending} GROUP BY pelanggan_id HAVING SUM(total) >= 100000`,
      right: [`${spending} GROUP BY pelanggan_id HAVING NOT SUM(total) < 100000`],
      wrong: [`${spending} WHERE total >= 100000 GROUP BY pelanggan_id`, `${spending} GROUP BY pelanggan_id HAVING SUM(total) >= 60000`],
      lucky: [`${spending} GROUP BY pelanggan_id HAVING SUM(total) > 100000`, `${spending} WHERE pelanggan_id <= 2 GROUP BY pelanggan_id`, `${spending} GROUP BY pelanggan_id HAVING SUM(total) >= 75000`],
    },
    {
      title: "Salah tempat",
      starter: "SELECT tanggal, COUNT(*) AS banyak_pesanan FROM pesanan WHERE COUNT(*) >= 3 GROUP BY tanggal",
      solution: "SELECT tanggal, COUNT(*) AS banyak_pesanan FROM pesanan GROUP BY tanggal HAVING COUNT(*) >= 3",
      right: ["SELECT tanggal, COUNT(*) AS banyak_pesanan FROM pesanan GROUP BY tanggal HAVING COUNT(id) > 2"],
      wrong: ["SELECT tanggal, COUNT(*) AS banyak_pesanan FROM pesanan GROUP BY tanggal HAVING COUNT(*) > 3", "SELECT tanggal, COUNT(*) AS banyak_pesanan FROM pesanan GROUP BY tanggal"],
      rejected: [["SELECT tanggal, COUNT(*) AS banyak_pesanan FROM pesanan WHERE COUNT(*) >= 3 GROUP BY tanggal", "42803"]],
      lucky: ["SELECT tanggal, COUNT(*) AS banyak_pesanan FROM pesanan GROUP BY tanggal HAVING COUNT(bayar) >= 3", "SELECT tanggal, COUNT(*) AS banyak_pesanan FROM pesanan GROUP BY tanggal HAVING COUNT(DISTINCT pelanggan_id) >= 3"],
    },
    {
      title: "Hadiah tunai",
      solution: `${spending} WHERE bayar = 'tunai' GROUP BY pelanggan_id HAVING SUM(total) >= 40000`,
      right: [`${spending} WHERE bayar = 'tunai' GROUP BY pelanggan_id, bayar HAVING SUM(total) >= 40000`],
      wrong: [`${spending} GROUP BY pelanggan_id HAVING SUM(total) >= 40000`, `${spending} WHERE bayar = 'tunai' AND total >= 40000 GROUP BY pelanggan_id`, `${spending} WHERE bayar = 'tunai' GROUP BY pelanggan_id HAVING SUM(total) > 40000`],
      lucky: [`${spending} WHERE bayar != 'qris' GROUP BY pelanggan_id HAVING SUM(total) >= 40000`, `${spending} WHERE bayar = 'tunai' GROUP BY pelanggan_id HAVING SUM(total) >= 20000`, `${spending} WHERE bayar = 'tunai' GROUP BY pelanggan_id HAVING SUM(total) BETWEEN 40000 AND 90000`],
    },
  ],
  "5.5": [
    {
      title: "Pelanggan terbaik", ordered: true,
      starter: `${spending} GROUP BY pelanggan_id`,
      solution: `${spending} GROUP BY pelanggan_id ORDER BY belanja DESC`,
      right: [`${spending} GROUP BY pelanggan_id ORDER BY SUM(total) DESC`, `${spending} GROUP BY pelanggan_id ORDER BY 2 DESC, 1`],
      wrong: [`${spending} GROUP BY pelanggan_id ORDER BY belanja`, `${spending} GROUP BY pelanggan_id ORDER BY pelanggan_id, belanja DESC`],
      lucky: [`${spending} GROUP BY pelanggan_id ORDER BY belanja DESC LIMIT 6`, `${spending} WHERE tanggal >= '2027-01-04' GROUP BY pelanggan_id ORDER BY belanja DESC`],
    },
    {
      title: "Kategori terbanyak", ordered: true,
      starter: "SELECT kategori, COUNT(*) AS banyak_menu FROM menu GROUP BY kategori ORDER BY banyak_menu",
      solution: "SELECT kategori, COUNT(*) AS banyak_menu FROM menu GROUP BY kategori ORDER BY banyak_menu DESC, kategori",
      right: ["SELECT kategori, COUNT(*) AS banyak_menu FROM menu GROUP BY kategori ORDER BY COUNT(*) DESC, kategori ASC"],
      wrong: ["SELECT kategori, COUNT(*) AS banyak_menu FROM menu GROUP BY kategori ORDER BY banyak_menu DESC, kategori DESC"],
      lucky: ["SELECT kategori, COUNT(*) AS banyak_menu FROM menu GROUP BY kategori ORDER BY kategori", "SELECT kategori, COUNT(DISTINCT harga) AS banyak_menu FROM menu GROUP BY kategori ORDER BY banyak_menu DESC, kategori"],
    },
    {
      title: "Hari paling ramai", ordered: true,
      solution: "SELECT tanggal, COUNT(*) AS banyak_pesanan FROM pesanan GROUP BY tanggal ORDER BY banyak_pesanan DESC",
      right: ["SELECT tanggal, COUNT(*) AS banyak_pesanan FROM pesanan GROUP BY tanggal ORDER BY COUNT(id) DESC, tanggal"],
      wrong: ["SELECT tanggal, COUNT(*) AS banyak_pesanan FROM pesanan GROUP BY tanggal ORDER BY SUM(total) DESC", "SELECT tanggal, COUNT(*) AS banyak_pesanan FROM pesanan GROUP BY tanggal ORDER BY banyak_pesanan"],
      lucky: ["SELECT tanggal, COUNT(*) AS banyak_pesanan FROM pesanan GROUP BY tanggal ORDER BY COUNT(DISTINCT pelanggan_id) DESC", "SELECT tanggal, COUNT(*) AS banyak_pesanan FROM pesanan GROUP BY tanggal ORDER BY banyak_pesanan DESC LIMIT 4"],
    },
    {
      title: "Tiga terlaris", ordered: true,
      solution: `${portions} ORDER BY porsi DESC LIMIT 3`,
      right: [`${portions} ORDER BY SUM(jumlah) DESC, menu_id FETCH FIRST 3 ROWS ONLY`],
      wrong: [`${portions} ORDER BY porsi LIMIT 3`, `${portions} ORDER BY porsi DESC`],
      lucky: [`${portions} HAVING SUM(jumlah) >= 4 ORDER BY porsi DESC`, `${portions} ORDER BY COUNT(*) DESC, porsi DESC LIMIT 3`],
    },
    {
      title: "Urutan tertutup tanggal", ordered: true,
      starter: "SELECT tanggal, SUM(total) AS penjualan FROM pesanan GROUP BY tanggal ORDER BY tanggal, penjualan DESC",
      solution: "SELECT tanggal, SUM(total) AS penjualan FROM pesanan GROUP BY tanggal ORDER BY penjualan DESC",
      right: ["SELECT tanggal, SUM(total) AS penjualan FROM pesanan GROUP BY tanggal ORDER BY penjualan DESC, tanggal"],
      wrong: ["SELECT tanggal, SUM(total) AS penjualan FROM pesanan GROUP BY tanggal ORDER BY COUNT(*) DESC"],
      lucky: ["SELECT tanggal, SUM(total) AS penjualan FROM pesanan GROUP BY tanggal HAVING SUM(total) > 80000 ORDER BY penjualan DESC", "SELECT tanggal, SUM(total) AS penjualan FROM pesanan WHERE total >= 15000 GROUP BY tanggal ORDER BY penjualan DESC", "SELECT tanggal, SUM(total) AS penjualan FROM pesanan GROUP BY tanggal ORDER BY penjualan DESC LIMIT 4"],
    },
    {
      title: "Jawara QRIS", ordered: true,
      solution: `${spending} WHERE bayar = 'qris' GROUP BY pelanggan_id HAVING SUM(total) >= 70000 ORDER BY belanja DESC`,
      right: [`${spending} WHERE bayar = 'qris' GROUP BY pelanggan_id HAVING NOT SUM(total) < 70000 ORDER BY SUM(total) DESC`],
      wrong: [`${spending} WHERE bayar = 'qris' GROUP BY pelanggan_id HAVING SUM(total) > 70000 ORDER BY belanja DESC`, `${spending} GROUP BY pelanggan_id HAVING SUM(total) >= 70000 ORDER BY belanja DESC`],
      lucky: [`${spending} WHERE bayar != 'tunai' GROUP BY pelanggan_id HAVING SUM(total) >= 70000 ORDER BY belanja DESC`, `${spending} WHERE bayar = 'qris' GROUP BY pelanggan_id HAVING SUM(total) > 60000 ORDER BY belanja DESC`, `${spending} WHERE bayar = 'qris' GROUP BY pelanggan_id HAVING SUM(total) >= 70000 ORDER BY pelanggan_id DESC`],
    },
  ],
  "5.6": [
    {
      title: "Lama tidak datang", ordered: true,
      solution: `${visits} GROUP BY pelanggan_id ORDER BY terakhir, pelanggan_id`,
      right: [`${visits} GROUP BY pelanggan_id ORDER BY MAX(tanggal) ASC, 1`],
      wrong: [`${visits.replace("MAX", "MIN")} GROUP BY pelanggan_id ORDER BY terakhir, pelanggan_id`, `${visits} GROUP BY pelanggan_id ORDER BY terakhir DESC, pelanggan_id`, `${visits} GROUP BY pelanggan_id ORDER BY pelanggan_id`],
      lucky: [`${visits} WHERE tanggal >= '2027-01-04' GROUP BY pelanggan_id ORDER BY terakhir, pelanggan_id`, `${visits} GROUP BY pelanggan_id ORDER BY terakhir, pelanggan_id LIMIT 6`],
    },
    {
      title: "Tujuan kurir",
      solution: "SELECT kota, COUNT(*) AS banyak_pelanggan FROM pelanggan WHERE kota IS NOT NULL GROUP BY kota HAVING COUNT(*) > 1",
      right: ["SELECT kota, COUNT(*) AS banyak_pelanggan FROM pelanggan GROUP BY kota HAVING COUNT(*) > 1 AND kota IS NOT NULL", "SELECT kota, COUNT(*) AS banyak_pelanggan FROM pelanggan GROUP BY kota HAVING COUNT(kota) >= 2"],
      wrong: ["SELECT kota, COUNT(*) AS banyak_pelanggan FROM pelanggan GROUP BY kota HAVING COUNT(*) > 1", "SELECT kota, COUNT(*) AS banyak_pelanggan FROM pelanggan WHERE kota IS NOT NULL GROUP BY kota"],
      lucky: ["SELECT kota, COUNT(*) AS banyak_pelanggan FROM pelanggan WHERE kota != 'Yogyakarta' GROUP BY kota", "SELECT kota, COUNT(*) AS banyak_pelanggan FROM pelanggan WHERE kota IS NOT NULL GROUP BY kota HAVING COUNT(DISTINCT nama) > 1"],
    },
    {
      title: "Jajan kecil",
      solution: `${loyal} WHERE total < 30000 GROUP BY pelanggan_id`,
      right: [`${loyal} WHERE NOT total >= 30000 GROUP BY pelanggan_id`],
      wrong: [`${loyal} WHERE total <= 30000 GROUP BY pelanggan_id`, `${loyal} GROUP BY pelanggan_id HAVING SUM(total) < 30000`],
      lucky: [`${loyal} WHERE total <= 25000 GROUP BY pelanggan_id`, `${loyal} WHERE total < 30000 AND pelanggan_id > 2 GROUP BY pelanggan_id`],
    },
    {
      title: "Dua kesalahan", ordered: true,
      starter: `${averages} WHERE total > 45000 GROUP BY tanggal ORDER BY rata_rata`,
      solution: `${averages} GROUP BY tanggal HAVING AVG(total) > 45000 ORDER BY rata_rata DESC`,
      right: [`${averages} GROUP BY tanggal HAVING ROUND(AVG(total)) > 45000 ORDER BY AVG(total) DESC`],
      wrong: [`${averages} WHERE total > 45000 GROUP BY tanggal ORDER BY rata_rata DESC`, `${averages} GROUP BY tanggal HAVING AVG(total) > 45000 ORDER BY rata_rata`],
      lucky: [`${averages} GROUP BY tanggal HAVING AVG(total) >= 45000 ORDER BY rata_rata DESC`, `${averages} GROUP BY tanggal HAVING AVG(total) > 40000 ORDER BY rata_rata DESC`, `${averages} GROUP BY tanggal HAVING AVG(total) > 45000 ORDER BY tanggal DESC`, `${averages} GROUP BY tanggal HAVING SUM(total) >= 90000 ORDER BY rata_rata DESC`],
    },
    {
      title: "Dua menu andalan", ordered: true,
      solution: "SELECT menu_id, COUNT(*) AS kali, SUM(jumlah) AS porsi FROM item_pesanan GROUP BY menu_id ORDER BY porsi DESC LIMIT 2",
      right: ["SELECT menu_id, COUNT(id) AS kali, SUM(jumlah) AS porsi FROM item_pesanan GROUP BY menu_id ORDER BY SUM(jumlah) DESC, menu_id LIMIT 2"],
      wrong: ["SELECT menu_id, COUNT(*) AS kali, SUM(jumlah) AS porsi FROM item_pesanan GROUP BY menu_id ORDER BY porsi LIMIT 2", "SELECT menu_id, COUNT(*) AS kali, SUM(jumlah) AS porsi FROM item_pesanan GROUP BY menu_id ORDER BY porsi DESC LIMIT 3"],
      lucky: ["SELECT menu_id, COUNT(*) AS kali, SUM(jumlah) AS porsi FROM item_pesanan GROUP BY menu_id ORDER BY kali DESC, porsi DESC LIMIT 2", "SELECT menu_id, COUNT(*) AS kali, SUM(jumlah) AS porsi FROM item_pesanan GROUP BY menu_id HAVING SUM(jumlah) >= 5 ORDER BY porsi DESC"],
    },
    {
      title: "Laporan minggu ini", ordered: true,
      solution: report("WHERE total >= 20000", "HAVING SUM(total) >= 30000"),
      right: [report("WHERE NOT total < 20000", "HAVING SUM(total) >= 30000", "SUM(total) DESC, tanggal")],
      wrong: [report("", "HAVING SUM(total) >= 30000"), report("WHERE total >= 20000", "HAVING SUM(total) > 30000"), report("WHERE total >= 20000", "")],
      lucky: [report("WHERE total > 20000", "HAVING SUM(total) >= 30000"), report("WHERE total > 18000", "HAVING SUM(total) >= 30000"), report("WHERE total >= 20000", "HAVING SUM(total) > 20000"), report("WHERE total >= 20000 AND bayar IS NOT NULL", "HAVING SUM(total) >= 30000")],
    },
  ],
};
