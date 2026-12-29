import { expect, test, type Page } from "@playwright/test";

const editor = (page: Page) => page.getByRole("textbox", { name: "Query SQL" });

async function open(page: Page) {
  await page.goto("/coba");
  await editor(page).click();
  await expect(page.getByRole("status")).toHaveText("Siap");
}

async function run(page: Page, sql: string) {
  await editor(page).fill(sql);
  await editor(page).press("Control+Enter");
}

const steps = (page: Page) => page.getByTestId("steps").getByRole("listitem");
const rows = (page: Page) => page.getByTestId("result").locator("tbody tr");

test("PGlite dan parser berjalan di worker pada build produksi", async ({ page }) => {
  await open(page);
  await editor(page).press("Control+Enter");

  await expect(page.getByTestId("coverage")).toHaveText("full");
  await expect(steps(page)).toHaveText([
    /^scan/, /^scan/, /^join/, /^scan/, /^join: 9 baris masuk, 6 keluar/, /^group: 6 baris masuk, 2 keluar/, /^project/,
  ]);
  await expect(rows(page).filter({ hasText: "Sleman" })).toContainText("265000");
});

test("database belum dimuat sebelum user mulai menulis", async ({ page }) => {
  const downloads: string[] = [];
  page.on("request", (request) => downloads.push(new URL(request.url()).pathname));
  await page.goto("/coba");
  await page.waitForLoadState("networkidle");

  await expect(page.getByRole("status")).toHaveText("Database belum dimuat");
  const engineFiles = () => downloads.filter((path) => /\.(wasm|data|gz)$/.test(path));
  expect(engineFiles()).toEqual([]);

  // Pembanding: permintaan dari worker memang terpantau setelah user mulai menulis.
  await editor(page).click();
  await expect(page.getByRole("status")).toHaveText("Siap");
  expect(engineFiles()).toContain("/libpg-query.wasm");
});

test("error PostgreSQL sampai ke halaman", async ({ page }) => {
  await open(page);
  await run(page, "SELECT kategori, nama FROM menu GROUP BY kategori");

  await expect(page.getByTestId("error-code")).toHaveText("42803");
});

const endless: [string, string][] = [
  ["rekursi tanpa akhir", "WITH RECURSIVE r(n) AS (SELECT 1 UNION ALL SELECT n FROM r) SELECT count(*) FROM r"],
  [
    "perkalian baris raksasa",
    "SELECT count(*) FROM generate_series(1, 100000) a, generate_series(1, 100000) b WHERE a + b < 0",
  ],
  ["pg_sleep", "SELECT pg_sleep(3600)"],
];

for (const [name, sql] of endless) {
  test(`query tanpa akhir dihentikan dan database pulih: ${name}`, async ({ page }) => {
    await open(page);
    // Rusak data dulu, supaya terlihat bahwa database dibuat ulang dari titik simpan.
    await run(page, "DELETE FROM item_pesanan");
    await expect(page.getByTestId("coverage")).toHaveText("result_only");

    await run(page, sql);
    await expect(page.getByTestId("error-code")).toHaveText("TIMEOUT", { timeout: 10_000 });

    await run(page, "SELECT * FROM item_pesanan");
    await expect(page.getByTestId("coverage")).toHaveText("full");
    await expect(rows(page)).toHaveCount(6);
  });
}

test("Kembalikan data membuat ulang database", async ({ page }) => {
  await open(page);
  await run(page, "DROP TABLE item_pesanan");
  await expect(page.getByTestId("coverage")).toHaveText("result_only");

  await page.getByRole("button", { name: "Kembalikan data" }).click();
  await expect(page.getByRole("status")).toHaveText("Siap");
  await run(page, "SELECT * FROM item_pesanan");

  await expect(rows(page)).toHaveCount(6);
});
