/** Soal di semua pelajaran selain 3.2 (progress.spec.ts): kesalahan yang dipancing, lalu keenam jawabannya sampai layar selesai. */
import { expect, test, type Page } from "@playwright/test";
import { addressOf } from "@/content/outline";
import { lessonPath } from "@/content/paths";
import { lessons } from "@/content/modules";

test.use({ contextOptions: { reducedMotion: "reduce" } });

const verdict = (page: Page) => page.getByRole("status").filter({ visible: true });
const menu = (where: string) => `SELECT nama, harga\nFROM menu\nWHERE ${where}`;
const people = (where: string) => `SELECT nama, kota\nFROM pelanggan\nWHERE ${where}`;

/** Jawaban salah per soal (dengan nomor pelajaran kalau judulnya dipakai dua kali), dan yang dibaca user. */
const mistakes: Record<string, [sql: string, says: string][]> = {
  "Papan menu": [["SELECT nama, kategori harga FROM menu", "Yang muncul: nama, lalu harga."]],
  "Kota dulu": [["SELECT nama, kota FROM pelanggan", "Isinya sudah benar, urutan kolomnya belum."]],
  "Rekap kasir": [["SELECT tanggal, total FROM menu", "Kolom tanggal tidak ada."]],
  "Harga ojek online": [
    ["SELECT nama, harga, harga + 2000 FROM menu", "lalu kolom tanpa judul."],
    ["SELECT nama, harga, harga AS harga_online FROM menu", "Di baris Kopi Susu harusnya 22.000, bukan 20.000."],
  ],
  "Dua kota": [["SELECT nama, kota FROM pelanggan WHERE kota = 'Sleman' OR 'Yogyakarta'", "'Yogyakarta' belum menjadi syarat."]],
  "Minuman murah": [[menu("harga <= 16000"), "1 baris tidak diminta: Donat Kopi."]],
  "Terlalu banyak yang lolos": [[menu("kategori = 'kopi' OR (kategori = 'non-kopi' AND harga < 16000)"), "3 baris tidak diminta: Kopi Susu, Kopi Susu Gula Aren, Es Kopi Hitam."]],
  "Paket hadiah": [
    [menu("harga > 18000 AND harga < 25000"), "3 baris hilang: Croissant, Es Kopi Hitam, Roti Bakar."],
    [menu("harga BETWEEN 25000 AND 18000"), "5 baris hilang"],
  ],
  "Rute kurir": [["SELECT nama, kota FROM pelanggan WHERE kota IN ('Bantul, Yogyakarta')", "3 baris hilang: Citra, Eka, Dimaz."]],
  "Pemenang undian": [["SELECT id, nama FROM pelanggan WHERE id BETWEEN 1 AND 5", "2 baris tidak diminta: pelanggan 2, pelanggan 4."]],
  "Pencinta teh": [[menu("nama LIKE 'Teh'"), "2 baris hilang: Teh Melati, Teh Susu."], [menu("nama LIKE '%Teh%'"), "Kebetulan cocok"]],
  "Dimas atau Dimaz": [["SELECT nama, kota FROM pelanggan WHERE nama LIKE 'Dima%'", "1 baris tidak diminta: Dimas Aji."]],
  "Minuman bernama Kopi": [[menu("nama LIKE '%Kopi%' AND harga <= 20000"), "1 baris tidak diminta: Donat Kopi."]],
  "3.6 Kota yang kosong": [[people("kota = NULL"), "2 baris hilang: Dimas, Fitri."]],
  "Dimas yang mana": [[people("nama LIKE 'Dima%' OR kota IS NULL"), "3 baris tidak diminta: Dimaz, Dimas Aji, Fitri."]],
  "Bantul atau belum diisi": [[people("kota IN ('Bantul', NULL)"), "2 baris hilang: Dimas, Fitri."]],
  "Di luar dua kota": [[people("kota NOT IN ('Sleman', 'Bantul', NULL)"), "3 baris hilang: Dimas, Eka, Fitri."]],
  "Promo sore": [[menu("harga BETWEEN 15000 AND 20000"), "1 baris tidak diminta: Roti Bakar."]],
  "3.7 Dua kesalahan": [[menu("nama NOT LIKE '%susu%' AND kategori != 'makanan' AND harga <= 18000"), "1 baris tidak diminta: Teh Susu."]],
  "Undangan": [[people("kota != 'Sleman' OR kota IS NULL AND nama != 'Citra'"), "1 baris tidak diminta: Citra."]],
  "Harga mulai besok": [["SELECT nama, harga, harga + 2000 AS harga_baru FROM menu WHERE harga_baru > 20000", "harga_baru baru dibuat di SELECT"]],
  "Uang satu minggu": [["SELECT COUNT(total) AS penjualan FROM pesanan", "Harusnya 413.000, bukan 10."]],
  "Ujung harga": [["SELECT MAX(harga) AS termurah, MIN(harga) AS termahal FROM menu", "Untuk termurah, harusnya 12.000, bukan 30.000."]],
  "Sudah bayar berapa": [["SELECT COUNT(*) AS banyak_pesanan, COUNT(*) AS sudah_dibayar FROM pesanan", "Harusnya 9, bukan 10."]],
  "Satu angka saja": [["SELECT menu_id, SUM(jumlah) AS porsi FROM item_pesanan", "Kolom menu_id belum dikelompokkan."]],
  "Isi laci kasir": [
    ["SELECT COUNT(*) AS banyak_pesanan, SUM(total) AS uang_tunai, ROUND(AVG(total)) AS rata_rata FROM pesanan", "Yang dihitung 10 baris, padahal seharusnya 5."],
    ["SELECT COUNT(*) AS banyak_pesanan, SUM(total) AS uang_tunai, ROUND(AVG(total)) AS rata_rata FROM pesanan WHERE bayar = 'Tunai'", "Yang dihitung 0 baris, padahal seharusnya 5."],
  ],
  "Menu tiap kategori": [
    ["SELECT kategori, COUNT(*) AS banyak_menu FROM menu", "Kolom kategori belum dikelompokkan."],
    ["SELECT kategori, COUNT(*) AS banyak_menu FROM menu GROUP BY kategori, nama", "Kelompoknya terlalu kecil: ada 10, padahal yang diminta 3."],
  ],
  "Antrean kasir": [["SELECT tanggal, MIN(bayar) AS bayar, COUNT(*) AS banyak_pesanan FROM pesanan GROUP BY tanggal", "Kolom bayar belum ada di GROUP BY."]],
  "Harga tiap kategori": [["SELECT kategori, MAX(harga) AS termurah, MIN(harga) AS termahal FROM menu GROUP BY kategori", "isi kolom termurah"]],
  "Kebiasaan bayar": [["SELECT pelanggan_id, bayar, SUM(total) AS belanja FROM pesanan WHERE bayar IS NOT NULL GROUP BY pelanggan_id, bayar", "1 baris hilang: pelanggan 8 · NULL."]],
  "5.2 Kota yang kosong": [["SELECT kota, COUNT(kota) AS banyak_pelanggan FROM pelanggan GROUP BY kota", "Di baris NULL harusnya 2, bukan 0."]],
  "Laci tiap hari": [
    ["SELECT tanggal, SUM(total) AS uang_tunai FROM pesanan GROUP BY tanggal", "5 baris ikut dihitung, padahal tidak diminta."],
    ["SELECT tanggal, SUM(total) AS uang_tunai FROM pesanan WHERE bayar = 'Tunai' GROUP BY tanggal", "5 baris terbuang di WHERE, padahal harus ikut dihitung."],
  ],
  "5.3 Menu untuk promo": [["SELECT kategori, COUNT(*) AS banyak_menu FROM menu WHERE harga > 16000 GROUP BY kategori", "Di baris non-kopi harusnya 2, bukan 1."]],
  "Kota yang jelas": [["SELECT kota, COUNT(*) AS banyak_pelanggan FROM pelanggan WHERE kota != NULL GROUP BY kota", "6 baris terbuang di WHERE"]],
  "Urutan yang salah": [["SELECT kategori, COUNT(*) AS banyak_menu FROM menu GROUP BY kategori WHERE kategori != 'makanan'", "WHERE"]],
  "Pelanggan setia": [
    ["SELECT pelanggan_id, COUNT(*) AS banyak_pesanan FROM pesanan GROUP BY pelanggan_id HAVING COUNT(*) > 9", "3 baris hilang: pelanggan 3, pelanggan 2, pelanggan 1."],
    ["SELECT pelanggan_id, COUNT(*) AS banyak_pesanan FROM pesanan GROUP BY pelanggan_id HAVING COUNT(*) >= 1", "3 baris tidak diminta: pelanggan 5, pelanggan 4, pelanggan 8."],
  ],
  "Belanja 100 ribu": [["SELECT pelanggan_id, SUM(total) AS belanja FROM pesanan WHERE total >= 40000 GROUP BY pelanggan_id", "Syarat untuk hitungan tiap kelompok ditulis di HAVING."]],
  "Salah tempat": [["SELECT tanggal, COUNT(*) AS banyak_pesanan FROM pesanan WHERE COUNT(*) >= 3 GROUP BY tanggal", "HAVING"]],
  "Hadiah tunai": [["SELECT pelanggan_id, SUM(total) AS belanja FROM pesanan GROUP BY pelanggan_id HAVING SUM(total) >= 40000", "Di baris 1 harusnya 40.000, bukan 110.000."]],
  "Pelanggan terbaik": [["SELECT pelanggan_id, SUM(total) AS belanja FROM pesanan GROUP BY pelanggan_id ORDER BY belanja", "urutan barisnya belum. Yang paling atas harusnya pelanggan 2."]],
  "Kategori terbanyak": [["SELECT kategori, COUNT(*) AS banyak_menu FROM menu GROUP BY kategori ORDER BY banyak_menu DESC, kategori DESC", "Di tempat kedua harusnya makanan."]],
  "Hari paling ramai": [["SELECT tanggal, COUNT(*) AS banyak_pesanan FROM pesanan GROUP BY tanggal ORDER BY SUM(total) DESC", "Yang paling atas harusnya 2027-01-06."]],
  "Tiga terlaris": [
    ["SELECT menu_id, SUM(jumlah) AS porsi FROM item_pesanan GROUP BY menu_id ORDER BY porsi LIMIT 3", "2 baris hilang: menu 2, menu 1."],
    ["SELECT menu_id, SUM(jumlah) AS porsi FROM item_pesanan GROUP BY menu_id ORDER BY porsi DESC", "Soal hanya meminta 3 baris."],
  ],
  "Urutan tertutup tanggal": [["SELECT tanggal, SUM(total) AS penjualan FROM pesanan GROUP BY tanggal ORDER BY COUNT(*) DESC", "Yang paling atas harusnya 2027-01-04."]],
  "Jawara QRIS": [["SELECT pelanggan_id, SUM(total) AS belanja FROM pesanan WHERE bayar = 'qris' GROUP BY pelanggan_id HAVING SUM(total) > 70000 ORDER BY belanja DESC", "1 baris hilang: pelanggan 1."]],
  "Lama tidak datang": [["SELECT pelanggan_id, MAX(tanggal) AS terakhir FROM pesanan GROUP BY pelanggan_id ORDER BY terakhir DESC, pelanggan_id", "Yang paling atas harusnya pelanggan 5."]],
  "Tujuan kurir": [["SELECT kota, COUNT(*) AS banyak_pelanggan FROM pelanggan GROUP BY kota HAVING COUNT(*) > 1", "1 baris tidak diminta: NULL."]],
  "Jajan kecil": [["SELECT pelanggan_id, COUNT(*) AS banyak_pesanan FROM pesanan WHERE total <= 30000 GROUP BY pelanggan_id", "1 baris tidak diminta: pelanggan 1."]],
  "5.6 Dua kesalahan": [["SELECT tanggal, ROUND(AVG(total)) AS rata_rata FROM pesanan WHERE total > 45000 GROUP BY tanggal ORDER BY rata_rata DESC", "Syarat untuk hitungan tiap kelompok ditulis di HAVING."]],
  "Dua menu andalan": [["SELECT menu_id, COUNT(*) AS kali, SUM(jumlah) AS porsi FROM item_pesanan GROUP BY menu_id ORDER BY porsi DESC LIMIT 3", "1 baris tidak diminta: menu 4."]],
  "Laporan minggu ini": [["SELECT tanggal, bayar, COUNT(*) AS banyak_pesanan, SUM(total) AS uang FROM pesanan WHERE total >= 20000 GROUP BY tanggal, bayar HAVING SUM(total) > 30000 ORDER BY uang DESC", "1 baris hilang: 2027-01-06 · qris."]],
  "Lembar setoran": [["SELECT tanggal, bayar, COUNT(*) AS banyak_pesanan, SUM(total) AS setoran, AVG(jumlah) AS rata_rata FROM pesanan GROUP BY tanggal, bayar", "Kolom jumlah tidak ada."]],
  "Nama menunya": [
    ["SELECT menu.nama, item_pesanan.jumlah FROM item_pesanan", "menu dipakai, tetapi belum ada di FROM atau JOIN."],
    ["SELECT menu.nama, item_pesanan.jumlah FROM item_pesanan JOIN menu", "JOIN-nya belum punya ON."],
    ["SELECT menu.nama, item_pesanan.jumlah FROM item_pesanan JOIN menu ON menu.id = item_pesanan.id", "Yang muncul 6 baris, padahal seharusnya 11, karena pasangannya salah."],
  ],
  "Siapa memesan berapa": [["SELECT pesanan.id, pelanggan.nama, pesanan.total FROM pesanan JOIN pelanggan ON pelanggan.id = pesanan.id", "Jumlahnya sudah 6 baris, tetapi pasangannya salah."]],
  "Isi tiap pesanan": [["SELECT pesanan.tanggal, item_pesanan.menu_id, item_pesanan.jumlah FROM pesanan JOIN item_pesanan ON item_pesanan.id = pesanan.id", "Yang muncul 8 baris, padahal seharusnya 11, karena pasangannya salah."]],
  "Dua nomor": [["SELECT id AS nomor_pelanggan, nama, pesanan.id AS nomor_pesanan FROM pelanggan JOIN pesanan ON pesanan.pelanggan_id = pelanggan.id", "Kolom id ada di lebih dari satu tabel. Sebut nama tabelnya, misalnya pelanggan.id."]],
  "Dapur protes": [["SELECT item_pesanan.pesanan_id, menu.nama FROM item_pesanan JOIN menu ON menu.id = item_pesanan.pesanan_id", "Yang muncul 8 baris, padahal seharusnya 11, karena pasangannya salah."]],
  "Tiga belanja terbesar": [["SELECT pelanggan.nama, pesanan.total FROM pesanan JOIN pelanggan ON pelanggan.id = pesanan.pelanggan_id ORDER BY pesanan.total LIMIT 3", "3 baris hilang: Bima, Citra, Ayu."]],
  "Nama yang lebih pendek": [
    ["SELECT m.nama, m.harga FROM item_pesanan i JOIN menu ON menu.id = i.menu_id", "m belum dikenal. Kalau maksudnya menu, tulis JOIN menu m."],
    ["SELECT menu.nama, menu.harga FROM item_pesanan i JOIN menu m ON m.id = i.menu_id", "menu"],
  ],
  "Isi tiap nota": [["SELECT o.id, m.nama, i.jumlah FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = o.id", "pasangannya salah"]],
  "Siapa memesan berapa porsi": [["SELECT p.nama, i.menu_id, i.jumlah FROM pelanggan p JOIN pesanan o ON o.pelanggan_id = p.id JOIN item_pesanan i ON i.id = o.id", "pasangannya salah"]],
  "Siapa memesan apa": [["SELECT p.nama AS pelanggan, m.nama AS menu FROM pelanggan p JOIN item_pesanan i ON i.id = p.id JOIN menu m ON m.id = i.menu_id", "5 baris hilang: Bima, Ayu, Citra, dan 2 lainnya. 2 baris tidak diminta: Dimas, Eka."]],
  "Menu yang salah": [["SELECT o.tanggal, m.nama FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.id", "Yang muncul 6 baris, padahal seharusnya 11, karena pasangannya salah."]],
  "Buku penjualan": [["SELECT o.tanggal, p.nama AS pelanggan, m.nama AS menu, i.jumlah FROM pesanan o JOIN pelanggan p ON p.id = o.id JOIN item_pesanan i ON i.pesanan_id = o.id JOIN menu m ON m.id = i.menu_id ORDER BY o.tanggal, m.nama", "pasangannya salah"]],
};

for (const { id, exercises, achievement } of lessons.filter((lesson) => lesson.id !== "3.2")) {
  for (const [width, height] of [[1280, 600], [390, 844]] as const) {
    test(`${id}, keenam soal sampai Selesai: ${width} × ${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      const path = lessonPath(addressOf(id));
      await page.goto(`${path}/soal-1`);
      const answer = async (sql: string) => {
        const tab = page.getByRole("button", { name: "Soal dan query" });
        if (await tab.isVisible()) await tab.click();
        await page.getByRole("textbox", { name: "Tulis query SQL" }).fill(sql);
        await page.getByRole("button", { name: "Jalankan" }).click();
      };
      const fits = async (state: string) => {
        const size = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight] as const);
        expect.soft(size[0], state).toBeLessThanOrEqual(width);
        if (width > 900) expect.soft(size[1], state).toBe(height);
      };
      for (const [index, { title, solution }] of exercises.entries()) {
        await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
        for (const [sql, says] of mistakes[title] ?? mistakes[`${id} ${title}`] ?? []) {
          await answer(sql);
          await expect(verdict(page)).toContainText(says);
          await fits(`${title}: ${says}`);
        }
        await answer(solution);
        await expect(verdict(page)).toContainText("Benar, semua baris cocok");
        await fits(`${title}, benar`);
        await page.getByRole("link", { name: index < 5 ? "Soal berikutnya" : "Lihat ringkasan", exact: true }).filter({ visible: true }).click();
      }
      await expect(page).toHaveURL(`${path}/selesai`);
      await expect(page.getByRole("heading", { name: achievement })).toBeVisible();
      await fits("Selesai");
    });
  }
}

test("LIMIT memotong di bawah garisnya, dan yang diminta tetapi terpotong ditandai", async ({ page }) => {
  await page.goto("/belajar/meringkas-penjualan/order-by-limit/soal-4");
  const run = async (sql: string) => {
    await page.getByRole("textbox", { name: "Tulis query SQL" }).fill(sql);
    await page.getByRole("button", { name: "Jalankan" }).click();
  };
  const portions = "SELECT menu_id, SUM(jumlah) AS porsi FROM item_pesanan GROUP BY menu_id";
  const result = page.getByRole("table", { name: "Hasilmu" });
  await run(`${portions} ORDER BY porsi LIMIT 3`);
  await expect(result.getByRole("row", { name: "terpotong, padahal diminta" })).toHaveCount(2);
  await expect(result.getByRole("row", { name: "tidak diminta" })).toHaveCount(2);
  await expect(page.getByText("tidak ada di hasilmu")).toHaveCount(0);
  await page.getByRole("button", { name: "Lihat penyebabnya" }).click();
  await expect(page.getByText("Menu 1 dan menu 2 terpotong, padahal diminta soal. Periksa urutannya.")).toBeVisible();
  await run(`${portions} ORDER BY porsi DESC LIMIT 3`);
  await expect(verdict(page)).toContainText("Benar, semua baris cocok");
  await expect(result.getByRole("row", { name: /terpotong$/ })).toHaveCount(2);
  await page.getByRole("group", { name: "Langkah query" }).getByRole("button", { name: "ORDER BY" }).click();
  await expect(result.getByRole("columnheader", { name: "porsi" })).toHaveAttribute("aria-sort", "descending");
  await expect(result.getByRole("row", { name: /terpotong$/ })).toHaveCount(0);
});

test("nampan yang salah di HAVING: penyebabnya disebut, dan tiap nampan bisa ditanyai", async ({ page }) => {
  await page.goto("/belajar/meringkas-penjualan/having/soal-6");
  await page.getByRole("textbox", { name: "Tulis query SQL" }).fill("SELECT pelanggan_id, SUM(total) AS belanja FROM pesanan WHERE bayar = 'tunai' GROUP BY pelanggan_id HAVING SUM(total) > 40000");
  await page.getByRole("button", { name: "Jalankan" }).click();
  await page.getByRole("button", { name: "Lihat penyebabnya" }).click();
  await expect(page.getByRole("group", { name: "Langkah query" }).getByRole("button", { name: "HAVING" })).toHaveAttribute("aria-current", "step");
  await expect(page.getByText("Pelanggan 1 SUM(total)-nya tepat 40.000. Tanda > tidak menghitung angka yang sama, jadi nampannya terbuang.")).toBeVisible();
  const pooled = page.locator("[data-tray][data-pooled=pool]");
  await expect(pooled).toHaveCount(2);
  await expect(pooled.filter({ hasText: "padahal diminta" })).toHaveAttribute("data-tray", "1");
  await page.getByRole("button", { name: "Alasan pelanggan 4" }).click();
  await expect(page.getByText("Pelanggan 4, SUM(total)-nya 15.000. Tidak cocok, jadi masuk kolam.")).toBeVisible();
  // Setelah semua diuji, nampan yang lolos terlihat walau layarnya pendek.
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.getByRole("button", { name: "Langkah sebelumnya" }).click();
  await page.getByRole("button", { name: "Langkah berikutnya" }).click();
  await expect(page.locator("[data-tray][data-state=passed]").first()).toBeInViewport();
});

for (const [width, height] of [[1280, 600], [390, 844]] as const) {
  test(`pasangan yang salah: garisnya ditunjuk bersama yang seharusnya: ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/belajar/menggabungkan-tabel/inner-join/soal-2");
    await page.getByRole("button", { name: "Jalankan" }).click();
    await expect(verdict(page)).toContainText("pasangannya salah");
    await expect(page.getByText("tidak ada di hasilmu")).toHaveCount(0);
    await page.getByRole("button", { name: "Lihat penyebabnya" }).filter({ visible: true }).click();
    await expect(page.getByRole("group", { name: "Langkah query" }).getByRole("button", { name: "JOIN", exact: true })).toHaveAttribute("aria-current", "step");
    await expect(page.getByText(/^Pesanan 1 tersambung ke Ayu karena nomornya sama-sama 1/)).toContainText("nya 2, yaitu Bima.");
    await expect(page.getByText("seharusnya", { exact: true }).filter({ visible: true })).toBeInViewport();
    await page.getByRole("button", { name: "Alasan pesanan 4" }).click();
    await expect(page.getByText(/^Pesanan 4 tersambung ke Dimas/)).toContainText("nya 3, yaitu Citra.");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

for (const [width, height] of [[1280, 600], [390, 844]] as const) {
  test(`tiga tabel: yang ditunjuk JOIN kedua, dan tiap langkahnya muat: ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/belajar/menggabungkan-tabel/alias/soal-5");
    await page.getByRole("button", { name: "Jalankan" }).click();
    await expect(verdict(page)).toContainText("pasangannya salah");
    await page.getByRole("button", { name: "Lihat penyebabnya" }).filter({ visible: true }).click();
    const steps = page.getByRole("group", { name: "Langkah query" });
    await expect(steps.getByRole("button", { name: "JOIN m", exact: true })).toHaveAttribute("aria-current", "step");
    await expect(page.getByText("seharusnya", { exact: true }).filter({ visible: true })).toBeInViewport();
    for (const name of ["FROM", "JOIN i", "JOIN m"]) {
      await steps.getByRole("button", { name, exact: true }).click();
      // Isi baris yang terpotong berarti kolomnya tidak muat. Nama menu yang panjang boleh dipotong.
      const cut = await page.locator("[data-side] [data-key], [data-side] [class*=cells] > span").evaluateAll((cells) =>
        cells.filter((cell) => (cell as HTMLElement).offsetParent && cell.scrollWidth > cell.clientWidth + 1).map((cell) => cell.textContent));
      expect.soft(cut.filter((text) => text !== "Kopi Susu Gula Aren")).toEqual([]);
    }
    // Baris yang sudah menyatu bisa ditekan di semua bagiannya.
    await page.getByRole("button", { name: "Alasan Item 2", exact: true }).click({ position: { x: 20, y: 10 } });
    await expect(page.getByText(/^Item 2 tersambung ke Matcha/)).toContainText("nya 3, yaitu Croissant.");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
