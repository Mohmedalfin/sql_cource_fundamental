import { expect, test, type Page } from "@playwright/test";

test.use({ contextOptions: { reducedMotion: "reduce" } });

const url = "/belajar/menyaring-baris";
const links = (page: Page) => page.getByRole("listitem").getByRole("link");
const lesson = (page: Page, title: string) => links(page).filter({ hasText: title });

/** Kemajuan yang sudah tersimpan sebelum halamannya dibuka. */
const remember = (page: Page, exercises: Record<number, { sql?: string; solved?: true }>) =>
  page.addInitScript((saved) => localStorage.setItem("barissql:kemajuan", JSON.stringify({ "menyaring-baris/where": saved })), exercises);
const solved = (...numbers: number[]) => Object.fromEntries(numbers.map((number) => [number, { solved: true as const }]));

test("ketujuh pelajarannya terbuka", async ({ page }) => {
  await page.goto(url);
  await expect(page.getByRole("listitem").getByRole("heading")).toHaveText([
    "1. SELECT dan FROM", "2. WHERE dan pembanding", "3. AND, OR, dan NOT", "4. BETWEEN dan IN", "5. LIKE", "6. NULL", "7. Tantangan akhir",
  ]);
  await expect(page.getByText("Segera")).toHaveCount(0);
  await expect(page.getByText("0 dari 7 pelajaran selesai")).toBeVisible();
  await expect(links(page)).toHaveCount(7);
  await expect(page.getByText("Mulai dari sini")).toHaveCount(1);
  await expect(lesson(page, "SELECT dan FROM")).toContainText("Mulai dari sini");
  await lesson(page, "SELECT dan FROM").click();
  await expect(page).toHaveURL("/belajar/menyaring-baris/select-from");
});

test("dari kartu GROUP BY ke petanya: semua pelajarannya terbuka", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("region", { name: /Enam bab/ }).getByRole("link", { name: /Meringkas penjualan/ }).click();
  await expect(page).toHaveURL("/belajar/meringkas-penjualan");
  await expect(page.getByRole("heading", { name: "Meringkas penjualan", exact: true })).toBeVisible();
  await expect(page.getByRole("listitem")).toHaveCount(6);
  await expect(page.getByText("Segera")).toHaveCount(0);
  await expect(links(page)).toHaveCount(6);
  await lesson(page, "2. GROUP BY").click();
  await expect(page).toHaveURL("/belajar/meringkas-penjualan/group-by");
  await page.getByRole("link", { name: "Meringkas penjualan", exact: true }).click();
  await expect(page).toHaveURL("/belajar/meringkas-penjualan");
});

test("dari kartu JOIN ke petanya: yang belum ada bertanda Segera", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("region", { name: /Enam bab/ }).getByRole("link", { name: /Menggabungkan tabel/ }).click();
  await expect(page).toHaveURL("/belajar/menggabungkan-tabel");
  await expect(page.getByRole("listitem")).toHaveCount(6);
  await expect(page.getByText("Segera")).toHaveCount(5);
  await expect(links(page)).toHaveCount(1);
  await lesson(page, "1. INNER JOIN dan ON").click();
  await expect(page).toHaveURL("/belajar/menggabungkan-tabel/inner-join");
});

test("melanjutkan dari soal pertama yang belum benar", async ({ page }) => {
  await remember(page, { ...solved(1, 2, 4), 5: { sql: "SELECT" } });
  await page.goto(url);
  // Yang sudah mulai dikerjakan didahulukan dari pelajaran sebelumnya.
  await expect(page.getByText("Mulai dari sini")).toHaveCount(0);
  await expect(lesson(page, "WHERE dan pembanding")).toContainText("Lanjutkan, Soal 3 dari 6");
  await lesson(page, "WHERE dan pembanding").click();
  await expect(page).toHaveURL("/belajar/menyaring-baris/where/soal-3");
  // Judul bab di kepala pelajaran kembali ke peta.
  await page.getByRole("link", { name: "Menyaring baris", exact: true }).click();
  await expect(page).toHaveURL(url);
});

test("pelajaran yang selesai terhitung di peta dan di kartu beranda", async ({ page }) => {
  await remember(page, solved(1, 2, 3, 4, 5, 6));
  await page.goto(url);
  await expect(lesson(page, "WHERE dan pembanding")).toContainText("Selesai");
  await expect(lesson(page, "SELECT dan FROM")).toContainText("Mulai dari sini");
  await expect(page.getByText("1 dari 7 pelajaran selesai")).toBeVisible();
  await page.getByRole("link", { name: "Semua bab" }).click();
  await expect(page.getByRole("region", { name: /Enam bab/ }).getByRole("link", { name: /Menyaring baris/ })).toContainText("1 dari 7 selesai");
});

test("kartu beranda mengajak melanjutkan sebelum ada pelajaran yang selesai", async ({ page }) => {
  await remember(page, solved(1));
  await page.goto("/");
  await expect(page.getByRole("region", { name: /Enam bab/ }).getByRole("link", { name: /Menyaring baris/ })).toContainText("Lanjutkan");
});

for (const [width, height] of [[1000, 700], [1280, 600], [1366, 650], [1536, 730], [1920, 950], [1920, 1080]] as const) {
  for (const chapter of ["menyaring-baris", "meringkas-penjualan", "menggabungkan-tabel"]) {
    test(`peta bab ${chapter} muat satu layar di ${width} × ${height}`, async ({ page }) => {
      await remember(page, solved(1));
      await page.setViewportSize({ width, height });
      await page.goto(`/belajar/${chapter}`);
      expect(await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight])).toEqual([width, height]);
      for (const stop of await page.getByRole("listitem").all()) await expect(stop).toBeInViewport({ ratio: 1 });
    });
  }
}

test("di ponsel petanya turun, tanpa melebar", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  const tops = await page.getByRole("listitem").evaluateAll((items) => items.map((item) => item.getBoundingClientRect().top));
  expect(tops).toHaveLength(7);
  expect(tops).toEqual([...tops].sort((a, b) => a - b));

  // Dari layar soal, petanya ada di daftar langkah.
  await page.goto("/belajar/menyaring-baris/where/soal-1");
  await page.getByRole("button", { name: "Soal 1 dari 6" }).click();
  await page.getByRole("link", { name: "Peta Menyaring baris" }).click();
  await expect(page).toHaveURL(url);
});
