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
  const tag = (await page.getByText("tidak diminta", { exact: true }).boundingBox())!;
  const price = (await page.getByText("12.000", { exact: true }).boundingBox())!;
  expect(tag.y + tag.height).toBeLessThanOrEqual(price.y + 2);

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

const longQuery = `SELECT nama, harga\nFROM menu\nWHERE harga >= 15000${"\n  AND harga >= 0".repeat(27)}`;

for (const [width, height] of [[1280, 600], [1366, 650], [1920, 950], [390, 844]] as const) {
  test(`query panjang digulir di dalam editor, layarnya diam: ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(url);
    await expect(editor(page)).toBeVisible();
    const places = () => page.evaluate(() =>
      ["[class*=cat]", "[class*=hills]", "[class*=task]", "[class*=actions]"].map((name) => {
        const box = document.querySelector(name)!.getBoundingClientRect();
        return [Math.round(box.top), Math.round(box.height)];
      }).concat([[document.documentElement.scrollHeight]]));
    const before = await places();

    await editor(page).fill(longQuery);
    await editor(page).press("Control+End");
    await page.keyboard.press("Enter");
    await page.keyboard.type("  AND 1 = 1");
    await expect(page.locator(".cm-line").last()).toBeInViewport();
    await expect(page.locator(".cm-lineNumbers")).toContainText("31");
    await page.evaluate(() => scrollTo(0, 0));
    expect(await places()).toEqual(before);
  });
}

for (const [width, height] of [[1024, 700], [1280, 600], [1366, 650], [1920, 950]] as const) {
  test(`hasil yang benar mengisi panel, benderanya di bawah tabel: ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(url);
    const box = async (name: string) => (await table(page, name).boundingBox())!;
    const data = await box("Isi tabel menu");
    await answer(page, `${base}harga >= 15000`);
    await expect(verdict(page)).toContainText("Benar");
    const result = await box("Hasilmu");
    expect([result.x, result.width]).toEqual([data.x, data.width]);

    const flag = page.locator("[class*=flag]");
    await expect(flag).toBeInViewport({ ratio: 1 });
    expect((await flag.boundingBox())!.y).toBeGreaterThanOrEqual(result.y + result.height);
  });
}

for (const [width, height] of [[1280, 540], [1366, 480], [1093, 500]] as const) {
  test(`perayaannya tetap ada di jendela pendek: ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(url);
    await answer(page, `${base}harga >= 15000`);
    await expect(verdict(page)).toContainText("Benar");
    const flag = page.locator("[class*=flag]");
    await flag.scrollIntoViewIfNeeded();
    await expect(flag).toBeInViewport({ ratio: 1 });
    expect((await flag.boundingBox())!.height).toBeGreaterThan(70);
    await expect(page.locator("[class*=guest]")).toHaveCount(5);
  });
}

test("hasil yang barisnya banyak digulir di dalam panelnya", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 650 });
  await page.goto(url);
  await answer(page, "SELECT a.nama, b.harga FROM menu a CROSS JOIN menu b");
  await expect(verdict(page)).toContainText("Belum cocok");
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(650);
  await rows(page, "Hasilmu").last().scrollIntoViewIfNeeded();
  await expect(rows(page, "Hasilmu").last()).toBeInViewport();
  await expect(table(page, "Hasilmu").getByRole("columnheader", { name: "nama" })).toBeInViewport();
});
