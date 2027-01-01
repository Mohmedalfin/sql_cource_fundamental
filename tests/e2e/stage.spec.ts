import { expect, test, type Page } from "@playwright/test";

const url = "/contoh/total-dobel";
const copies = (page: Page) => page.locator('[data-seg^="o:(0,1)|p:(0,1)|i:"][data-seg$="#o"]');

test("maju dengan keyboard sampai pesanan #1 menjadi tiga baris, tanpa memuat database", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  await page.goto(`${url}?langkah=2`);
  await expect(page.getByRole("heading", { name: "Baca pelanggan" })).toBeVisible();
  for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowRight");

  await expect(page.getByRole("heading", { name: "Pesanan #1 menjadi tiga baris" })).toBeVisible();
  await expect(copies(page)).toHaveText(["#175.000", "#175.000", "#175.000"]);
  await expect(page.locator('[data-tone="problem"][data-seg$="#o"]')).toHaveCount(3);
  await expect(page.getByText("naik dari 145.000")).toBeVisible();
  await expect(page).toHaveURL(/langkah=5/);

  await page.keyboard.press("r");
  await expect(copies(page)).toHaveCount(3);
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("heading", { name: "Baca item_pesanan" })).toBeVisible();
  await expect(copies(page)).toHaveCount(0);
  expect(requests.filter((item) => /\.(wasm|data|gz)$/.test(item))).toEqual([]);
});

test("tombol yang ditekan beruntun tidak ada yang hilang", async ({ page }) => {
  // Judul langkah 2 baru muncul setelah halaman siap menerima tombol.
  await page.goto(`${url}?langkah=2`);
  await expect(page.getByRole("heading", { name: "Baca pelanggan" })).toBeVisible();
  await page.evaluate(() => {
    for (let i = 0; i < 3; i++) window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight" }));
  });

  await expect(page.getByRole("heading", { name: "Pesanan #1 menjadi tiga baris" })).toBeVisible({ timeout: 3_000 });
});

test("klik potongan query membuka langkahnya", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("button", { name: "GROUP BY p.kota" }).click();

  await expect(page.getByRole("heading", { name: "Kumpulkan per kota" })).toBeVisible();
});

test("alamat dengan nomor langkah langsung membuka langkah itu", async ({ page }) => {
  await page.goto(`${url}?langkah=7`);

  await expect(page.getByRole("heading", { name: "Hasilnya salah, tanpa pesan error" })).toBeVisible();
  await expect(page.locator('[data-seg="group:2#g"]')).toHaveText("Sleman265.0005");
});

test("gerak dikurangi: salinan langsung berada di tempat akhirnya", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(`${url}?langkah=4`);
  await expect(page.getByRole("heading", { name: "Baca item_pesanan" })).toBeVisible();
  await page.keyboard.press("ArrowRight");
  const box = () => copies(page).nth(2).boundingBox();
  await page.waitForTimeout(100);
  const early = await box();
  await page.waitForTimeout(1_300);

  expect(await box()).toEqual(early);
});

test("halaman tidak melebar di ponsel 390 px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const step of [1, 3, 5, 6, 7]) {
    await page.goto(`${url}?langkah=${step}`);
    await expect(page.getByRole("button", { name: `Langkah ${step}:` })).toHaveAttribute("aria-current", "step");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  }
});
