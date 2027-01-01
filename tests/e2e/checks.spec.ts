/** Keadaan yang jarang dilihat saat mengerjakan proyek ini: tanpa mouse, internet pelan, dan internet putus. */
import { expect, test, type Page } from "@playwright/test";

test.use({ contextOptions: { reducedMotion: "reduce" } });

const url = "/belajar/menyaring-baris/where";
const verdict = (page: Page) => page.getByRole("status").filter({ visible: true });
const focused = (page: Page) => page.locator(":focus");

/** Tekan Tab sampai fokusnya di tujuan. Tiap pemberhentian harus terlihat dan punya garis fokus. */
async function tabTo(page: Page, name: string) {
  for (let presses = 0; presses < 60; presses++) {
    await page.keyboard.press("Tab");
    const stop = await focused(page).evaluate((element) => ({
      name: (element.getAttribute("aria-label") ?? element.textContent ?? "").trim(),
      // Editor memakai garis di bingkainya.
      outlined: getComputedStyle(element).outlineStyle !== "none" || element.closest(".cm-editor") !== null,
    }));
    expect(stop.outlined, stop.name).toBe(true);
    await expect(focused(page)).toBeInViewport();
    if (stop.name.startsWith(name)) return;
  }
  throw new Error(`Tab tidak pernah sampai ke ${name}`);
}

test("satu soal selesai hanya dengan keyboard", async ({ page }) => {
  await page.goto(url);
  await tabTo(page, "Kerjakan Soal 1");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Menu untuk promo" })).toBeVisible();

  await tabTo(page, "Tulis query SQL");
  await page.keyboard.press("Control+End");
  await page.keyboard.type("\nWHERE harga > 15000");
  await page.keyboard.press("Control+Enter");
  await expect(verdict(page)).toContainText("1 baris hilang: Americano.");
  await tabTo(page, "Lihat penyebabnya");
  await page.keyboard.press("Enter");
  await expect(page.getByText("Americano harganya tepat 15.000.")).toBeVisible();

  await page.getByRole("textbox", { name: "Tulis query SQL" }).focus();
  for (let i = 0; i < " 15000".length; i++) await page.keyboard.press("ArrowLeft");
  await page.keyboard.type("=");
  await page.keyboard.press("Control+Enter");
  await expect(verdict(page)).toContainText("Benar, semua baris cocok");
  await tabTo(page, "Soal berikutnya");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Menu hemat" })).toBeVisible();
});

for (const [width, height] of [[1280, 600], [390, 844]] as const) {
  test(`unduhan database yang lama dijelaskan: ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    let release = () => {};
    const held = new Promise<void>((resolve) => { release = resolve; });
    await page.route("**/pglite.data.gz", async (route) => { await held; await route.continue(); });
    await page.goto(`${url}/soal-1`);
    await page.getByRole("button", { name: "Jalankan" }).click();
    await expect(page.getByRole("button", { name: "Memuat…" })).toBeVisible();
    await expect(verdict(page)).toContainText("Menyiapkan database");
    await expect(verdict(page)).toBeInViewport();
    if (width > 900) expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(height);
    release();
    await expect(verdict(page)).toContainText("Belum cocok");
  });
}

test("internet putus saat memuat, lalu berhasil setelah dijalankan lagi", async ({ page }) => {
  await page.route(/\.wasm$/, (route) => route.abort());
  await page.goto(`${url}/soal-1`);
  await page.getByRole("button", { name: "Jalankan" }).click();
  await expect(verdict(page)).toContainText("Database tidak bisa dimuat");
  await expect(verdict(page)).toContainText("Periksa koneksi internetmu, lalu jalankan lagi.");
  await page.unroute(/\.wasm$/);
  await page.getByRole("button", { name: "Jalankan" }).click();
  await expect(verdict(page)).toContainText("Belum cocok");
});

test("unduhan databasenya tetap kecil walau hosting tidak mengompresinya", async ({ page }) => {
  const files: string[] = [];
  page.on("request", (request) => files.push(new URL(request.url()).pathname));
  await page.goto(`${url}/soal-1`);
  await page.getByRole("button", { name: "Jalankan" }).click();
  await expect(verdict(page)).toContainText("Belum cocok");
  expect(files).toContain("/pglite.data.gz");
  expect(files.filter((path) => path.endsWith(".data"))).toEqual([]);
});
