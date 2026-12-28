import { expect, test, type Page } from "@playwright/test";

const url = "/belajar/3/2";
const editor = (page: Page) => page.getByRole("textbox", { name: "Tulis query SQL" });
const verdict = (page: Page) => page.getByRole("status");
const table = (page: Page, name: string) => page.getByRole("table", { name });
const base = "SELECT nama, harga\nFROM menu\nWHERE ";

async function answer(page: Page, sql: string) {
  await editor(page).fill(sql);
  await page.getByRole("button", { name: "Jalankan" }).click();
}

test("soal, isi tabel, dan hasil yang diminta tampil tanpa memuat database", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (request) => requests.push(new URL(request.url()).pathname));
  await page.goto(url);

  await expect(page.getByRole("heading", { name: "Menu untuk promo" })).toBeVisible();
  await expect(table(page, "Isi tabel menu").locator("tbody tr")).toHaveCount(6);
  await expect(table(page, "Hasil yang diminta").locator("tbody tr")).toHaveCount(5);
  await expect(editor(page)).toContainText("FROM menu");
  await page.getByRole("button", { name: "pelanggan", exact: true }).click();
  await expect(table(page, "Isi tabel pelanggan")).toContainText("NULL");
  await page.waitForLoadState("networkidle");
  expect(requests.filter((path) => /\.(wasm|data)$/.test(path))).toEqual([]);
});

test("jawaban salah menunjuk baris yang hilang, lalu diperbaiki sampai benar", async ({ page }) => {
  await page.goto(url);
  await editor(page).press("Control+End");
  await page.keyboard.type("\nWHERE harga > 15000");
  await page.keyboard.press("Control+Enter");

  await expect(verdict(page)).toContainText("1 baris hilang: Americano.");
  await expect(table(page, "Hasilmu").locator("tbody tr")).toHaveCount(4);
  await expect(table(page, "Hasil yang diminta").locator("tr[data-marked]")).toHaveText(/Americano/);

  await answer(page, `${base}harga >= 15000`);
  await expect(verdict(page)).toContainText("Benar, semua baris cocok");
  await expect(page.locator("tr[data-marked]")).toHaveCount(0);

  await answer(page, `${base}harga > 12000`);
  await expect(verdict(page)).toContainText("Kebetulan cocok");
});

test("query yang gagal atau mengubah data tidak merusak apa pun", async ({ page }) => {
  await page.goto(url);
  await answer(page, "SELECT nma FROM menu");
  await expect(verdict(page)).toContainText("Kolom nma tidak ada");
  await answer(page, "DELETE FROM menu");
  await expect(verdict(page)).toContainText("Datanya tidak diubah");
  await answer(page, `${base}harga >= 15000`);
  await expect(verdict(page)).toContainText("Benar");
});

test("Ulang dari Awal mengembalikan isi editor dan bisa dibatalkan", async ({ page }) => {
  await page.goto(url);
  await editor(page).fill("SELECT 1");
  await page.getByRole("button", { name: "Ulang dari Awal" }).click();
  await expect(editor(page)).toContainText("FROM menu");
  await editor(page).press("Control+z");
  await expect(editor(page)).toHaveText("SELECT 1");
});

test("Tab keluar dari editor", async ({ page }) => {
  await page.goto(url);
  await editor(page).focus();
  await page.keyboard.press("Tab");
  await expect(editor(page)).not.toBeFocused();
});

test("di ponsel 390 px: baca soal, tulis, lalu langsung pindah ke hasil", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(url);
  const width = () => page.evaluate(() => document.documentElement.scrollWidth);
  expect(await width()).toBeLessThanOrEqual(390);
  await expect(editor(page)).toBeHidden();

  await page.getByRole("button", { name: "Query", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Menu untuk promo" })).toBeHidden();
  expect(await width()).toBeLessThanOrEqual(390);
  await answer(page, `${base}harga > 15000`);

  await expect(verdict(page)).toContainText("Americano");
  await expect(verdict(page)).toBeInViewport();
  await expect(editor(page)).toBeHidden();
  expect(await width()).toBeLessThanOrEqual(390);
});
