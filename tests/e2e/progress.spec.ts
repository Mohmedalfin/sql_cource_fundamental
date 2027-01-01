import { expect, test, type Page } from "@playwright/test";

test.use({ contextOptions: { reducedMotion: "reduce" } });

const lesson = "/belajar/menyaring-baris/where";
const editor = (page: Page) => page.getByRole("textbox", { name: "Tulis query SQL" });
const verdict = (page: Page) => page.getByRole("status").filter({ visible: true });
const steps = (page: Page) => page.getByRole("navigation", { name: "Langkah pelajaran" });
const follow = (page: Page, name: string) => page.getByRole("link", { name, exact: true }).filter({ visible: true }).click();

/** Di ponsel, langkahnya ada di balik satu tombol. */
async function openSteps(page: Page) {
  const opener = steps(page).getByRole("button");
  if (await opener.isVisible() && (await opener.getAttribute("aria-expanded")) === "false") await opener.click();
}

async function answer(page: Page, sql: string) {
  const tab = page.getByRole("button", { name: "Soal dan query" });
  if (await tab.isVisible()) await tab.click();
  await editor(page).fill(sql);
  await page.getByRole("button", { name: "Jalankan" }).click();
}

const exercises = [
  { title: "Menu untuk promo", wrong: null, right: "SELECT nama, harga\nFROM menu\nWHERE harga >= 15000" },
  {
    title: "Menu hemat", right: "SELECT nama, harga\nFROM menu\nWHERE harga < 20000",
    wrong: { sql: "SELECT nama, harga\nFROM menu\nWHERE harga <= 20000", says: "1 baris tidak diminta: Kopi Susu.", because: "Kopi Susu harganya tepat 20.000." },
  },
  {
    title: "Selain kopi", right: "SELECT nama, kategori\nFROM menu\nWHERE kategori != 'kopi'",
    wrong: { sql: "SELECT nama, kategori\nFROM menu\nWHERE kategori = 'non-kopi'", says: "3 baris hilang: Croissant, Roti Bakar, Donat Kopi.", because: "Croissant, Roti Bakar, dan Donat Kopi terbuang di sini, padahal diminta soal." },
  },
  {
    title: "Pesanan kecil", right: "SELECT id, total\nFROM pesanan\nWHERE total <= 40000",
    wrong: { sql: "SELECT id, total\nFROM pesanan\nWHERE total < 40000", says: "2 baris hilang: pesanan 2, pesanan 6.", because: "Pesanan 2 totalnya tepat 40.000." },
  },
  {
    title: "Etalase kosong", right: "SELECT nama, harga\nFROM menu\nWHERE kategori = 'non-kopi'",
    wrong: { sql: "SELECT nama, harga\nFROM menu\nWHERE kategori = 'Non-Kopi'", says: "3 baris hilang: Matcha, Teh Melati, Teh Susu.", because: "Matcha, kategorinya non-kopi, bukan Non-Kopi." },
  },
  { title: "Kurir ke Bantul", wrong: null, right: "SELECT nama\nFROM pelanggan\nWHERE kota = 'Bantul'" },
];

/** Kemajuan yang sudah tersimpan sebelum halamannya dibuka. */
const remember = (page: Page, solved: number[]) =>
  page.addInitScript((numbers) => {
    localStorage.setItem("barissql:kemajuan", JSON.stringify({ "menyaring-baris/where": Object.fromEntries(numbers.map((number) => [number, { solved: true }])) }));
  }, solved);

for (const [width, height] of [[1280, 600], [1366, 650], [1920, 950], [390, 844]] as const) {
  test(`keenam soal sampai Selesai, dengan satu database: ${width} × ${height}`, async ({ page }) => {
    const downloads: string[] = [];
    page.on("request", (request) => { if (/\.data(\.gz)?$/.test(new URL(request.url()).pathname)) downloads.push(request.url()); });
    await page.setViewportSize({ width, height });
    await page.goto(`${lesson}/soal-1`);
    const fits = async (state: string) => {
      const size = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight] as const);
      expect.soft(size[0], state).toBeLessThanOrEqual(width);
      if (width > 900) expect.soft(size[1], state).toBe(height);
    };

    for (const [index, { title, wrong, right }] of exercises.entries()) {
      await expect(page.getByRole("heading", { name: title })).toBeVisible();
      await expect(steps(page).locator("[aria-current]")).toContainText(`${index + 1}${title}`);
      if (width < 900) await expect(steps(page).getByRole("button", { name: `Soal ${index + 1} dari 6` })).toBeVisible();
      if (wrong) {
        await answer(page, wrong.sql);
        await expect(verdict(page)).toContainText(wrong.says);
        await fits(`${title}, salah`);
        await page.getByRole("button", { name: "Lihat penyebabnya" }).filter({ visible: true }).click();
        await expect(page.getByText(wrong.because)).toBeVisible();
        await fits(`${title}, penyebab`);
      }
      await answer(page, right);
      await expect(verdict(page)).toContainText("Benar, semua baris cocok");
      await openSteps(page);
      await expect(steps(page).getByRole("link", { name: `Soal ${index + 1}, sudah benar` })).toBeVisible();
      if (width < 900) await page.keyboard.press("Escape");
      await fits(`${title}, benar`);
      await follow(page, index < 5 ? "Soal berikutnya" : "Lihat ringkasan");
    }

    await expect(page).toHaveURL(`${lesson}/selesai`);
    await expect(page.getByRole("heading", { name: "Sekarang kamu bisa menyaring baris" })).toBeVisible();
    await expect(page.getByRole("region", { name: "Pelajaran berikutnya" })).toContainText("AND, OR, dan NOT");
    await fits("Selesai");
    await follow(page, "Lanjut ke pelajaran ini");
    await expect(page.getByRole("heading", { name: /^AND butuh semuanya cocok/ })).toBeVisible();
    await page.goto("/belajar/menyaring-baris");
    await expect(page.getByText("1 dari 7 pelajaran selesai")).toBeVisible();
    expect(downloads).toHaveLength(1);
  });
}

test("query terakhir dan soal yang benar masih ada setelah halaman dimuat ulang", async ({ page }) => {
  await page.goto(`${lesson}/soal-1`);
  await answer(page, exercises[0]!.right);
  await expect(verdict(page)).toContainText("Benar");
  await editor(page).fill("SELECT nama");
  await page.reload();
  await expect(editor(page)).toHaveText("SELECT nama");
  await expect(steps(page).getByRole("link", { name: "Soal 1, sudah benar" })).toBeVisible();

  await page.getByRole("button", { name: "Ulang dari awal" }).click();
  await page.reload();
  await expect(editor(page)).toContainText("FROM menu");
  await expect(steps(page).getByRole("link", { name: "Soal 1, sudah benar" })).toBeVisible();
  await steps(page).getByRole("link", { name: "Soal 3" }).click();
  await expect(editor(page)).toContainText("Tulis query-mu di sini");
});

test("setelah soal terakhir, kembali ke soal yang dilewati", async ({ page }) => {
  await remember(page, [1, 3, 4, 5]);
  await page.goto(`${lesson}/soal-6`);
  await answer(page, exercises[5]!.right);
  await follow(page, "Kerjakan Soal 2");
  await expect(page.getByRole("heading", { name: "Menu hemat" })).toBeVisible();
});

test("pergi sebelum prosesnya selesai diputar, jawabannya tetap tercatat", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(`${lesson}/soal-1`);
  await answer(page, exercises[0]!.right);
  await expect(page.getByRole("group", { name: "Langkah query" })).toBeVisible({ timeout: 20_000 });
  await expect(steps(page).getByRole("link", { name: /^Soal 1$/ })).toBeVisible();
  await steps(page).getByRole("link", { name: "Soal 2" }).click();
  await expect(steps(page).getByRole("link", { name: "Soal 1, sudah benar" })).toBeVisible();
});

test("ringkasan sebelum semua soal benar menunjuk soal yang tersisa", async ({ page }) => {
  await remember(page, [1, 2]);
  await page.goto(`${lesson}/selesai`);
  await expect(page.getByRole("heading", { name: "Tinggal Soal 3, 4, 5, dan 6" })).toBeVisible();
  await follow(page, "Kerjakan Soal 3");
  await expect(page).toHaveURL(`${lesson}/soal-3`);
});

test("di ponsel, daftar langkah menutup dengan Escape, tekan di luar, atau setelah memilih", async ({ page }) => {
  await remember(page, [1]);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${lesson}/soal-2`);
  const opener = steps(page).getByRole("button", { name: "Soal 2 dari 6" });
  const links = steps(page).getByRole("link");
  await expect(links).toHaveCount(0);

  await opener.click();
  await expect(links).toHaveText(["Peta Menyaring baris", "Materi", /1Menu untuk promo$/, /2Menu hemat$/, /3Selain kopi$/, /4Pesanan kecil$/, /5Etalase kosong$/, /6Kurir ke Bantul$/]);
  // Tidak ada langkah yang tertutup tab di bawahnya.
  for (const link of await links.all()) await link.click({ trial: true, timeout: 2000 });
  await page.keyboard.press("Escape");
  await expect(links).toHaveCount(0);
  await expect(opener).toBeFocused();

  await opener.click();
  await page.mouse.click(20, 700);
  await expect(links).toHaveCount(0);

  await opener.click();
  await steps(page).getByRole("link", { name: "Soal 5" }).click();
  await expect(page.getByRole("heading", { name: "Etalase kosong" })).toBeVisible();
  await expect(links).toHaveCount(0);
  await expect(steps(page).getByRole("button")).toHaveText("Soal 5 dari 6");
});
