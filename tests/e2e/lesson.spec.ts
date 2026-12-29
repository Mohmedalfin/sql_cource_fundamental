import { expect, test, type Page } from "@playwright/test";

const url = "/belajar/3/2";
const editor = (page: Page) => page.getByRole("textbox", { name: "Tulis query SQL" });
/** Di ponsel penilaiannya juga muncul di tab Data; hanya satu yang terlihat. */
const verdict = (page: Page) => page.getByRole("status").filter({ visible: true });
const table = (page: Page, name: string) => page.getByRole("table", { name });
/** Baris isi, tanpa baris judul kolom. */
const rows = (page: Page, name: string) => table(page, name).getByRole("row").filter({ hasNot: page.getByRole("columnheader") });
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
  await expect(rows(page, "Isi tabel menu")).toHaveCount(6);
  await expect(editor(page)).toContainText("FROM menu");
  await page.getByRole("button", { name: "pelanggan", exact: true }).click();
  await expect(table(page, "Isi tabel pelanggan")).toContainText("NULL");
  await page.getByRole("button", { name: "Yang diminta" }).click();
  await expect(rows(page, "Hasil yang diminta")).toHaveCount(5);
  await expect(page.getByRole("button", { name: "Hasilmu" })).toBeDisabled();
  await page.waitForLoadState("networkidle");
  expect(requests.filter((path) => /\.(wasm|data)$/.test(path))).toEqual([]);
});

test("jawaban salah menunjuk baris yang hilang, lalu diperbaiki sampai benar", async ({ page }) => {
  await page.goto(url);
  await editor(page).press("Control+End");
  await page.keyboard.type("\nWHERE harga > 15000");
  await page.keyboard.press("Control+Enter");

  await expect(verdict(page)).toContainText("1 baris hilang: Americano.");
  await expect(rows(page, "Hasilmu")).toHaveCount(5);
  // Americano berdiri di tempat seharusnya, antara Croissant dan Kopi Susu Gula Aren.
  await expect(rows(page, "Hasilmu").nth(3)).toHaveText("Americanotidak ada di hasilmu");

  await answer(page, `${base}harga >= 15000`);
  await expect(verdict(page)).toContainText("Benar, semua baris cocok");
  await expect(rows(page, "Hasilmu")).toHaveCount(5);
  await expect(table(page, "Hasilmu")).not.toContainText("tidak ada di hasilmu");
  await expect(page.getByRole("button", { name: "Butuh petunjuk?" })).toBeHidden();

  await answer(page, "SELECT nama, harga FROM menu");
  await expect(verdict(page)).toContainText("1 baris tidak diminta: Teh Melati.");
  await expect(rows(page, "Hasilmu").last()).toContainText("tidak diminta");

  await answer(page, `${base}harga > 12000`);
  await expect(verdict(page)).toContainText("Kebetulan cocok");
});

test("query yang gagal atau mengubah data tidak merusak apa pun", async ({ page }) => {
  await page.goto(url);
  await answer(page, "SELECT nma FROM menu");
  await expect(verdict(page)).toContainText("Kolom nma tidak ada");
  await expect(rows(page, "Isi tabel menu")).toHaveCount(6);
  await answer(page, "DELETE FROM menu");
  await expect(verdict(page)).toContainText("Datanya tidak diubah");
  await answer(page, `${base}harga >= 15000`);
  await expect(verdict(page)).toContainText("Benar");
});

test("Ulang dari awal mengembalikan isi editor dan bisa dibatalkan", async ({ page }) => {
  await page.goto(url);
  await editor(page).fill("SELECT 1");
  await page.getByRole("button", { name: "Ulang dari awal" }).click();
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

test("di ponsel 390 px: tulis di satu tab, lalu langsung pindah ke hasilnya", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(url);
  const width = () => page.evaluate(() => document.documentElement.scrollWidth);
  expect(await width()).toBeLessThanOrEqual(390);
  await expect(table(page, "Isi tabel menu")).toBeHidden();

  await answer(page, "SELECT nma FROM menu");
  await expect(verdict(page)).toContainText("Kolom nma tidak ada");
  await expect(verdict(page)).toBeInViewport();
  await expect(editor(page)).toBeVisible();

  await answer(page, `${base}harga > 15000`);
  await expect(verdict(page)).toContainText("Americano");
  await expect(verdict(page)).toBeInViewport();
  await expect(editor(page)).toBeHidden();
  expect(await width()).toBeLessThanOrEqual(390);

  await page.getByRole("button", { name: "Data kedai" }).click();
  for (const name of ["menu", "pelanggan", "pesanan", "item_pesanan"]) {
    await page.getByRole("button", { name, exact: true }).click();
    const cut = await table(page, `Isi tabel ${name}`).evaluate((node) => node.parentElement!.scrollWidth - node.parentElement!.clientWidth);
    expect(cut).toBeLessThanOrEqual(0);
  }
  expect(await width()).toBeLessThanOrEqual(390);
});

const states = {
  hilang: `${base}harga > 15000`,
  "tidak diminta": "SELECT nama, harga\nFROM menu",
  "semua hilang": `${base}harga > 90000`,
  "semua kolom": "SELECT *\nFROM menu",
  "salah tulis": "SELECT nma\nFROM menu",
  benar: `${base}harga >= 15000`,
};
for (const [width, height] of [[1280, 600], [1366, 650], [1536, 730], [1920, 950]] as const) {
  test(`semua keadaan muat satu layar di ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(url);
    const tall = () => page.evaluate(() => document.documentElement.scrollHeight);
    expect(await tall()).toBe(height);
    await page.getByRole("button", { name: "Butuh petunjuk?" }).click();
    await page.getByRole("button", { name: "Petunjuk berikutnya" }).click();
    for (const [name, sql] of Object.entries(states)) {
      await answer(page, sql);
      await expect(page.getByRole("button", { name: "Jalankan" })).toBeEnabled();
      await expect(verdict(page)).toContainText(name === "benar" ? "Benar" : name === "salah tulis" ? "belum bisa" : "Belum cocok");
      expect.soft(await tall(), name).toBe(height);
    }
  });
}
