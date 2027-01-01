import { expect, test, type Page } from "@playwright/test";

const scene = (page: Page) => page.getByRole("region", { name: "Contoh query yang bisa diubah" });
/** Baris di adegan yang sedang terlihat; adegan ukuran lain ada tetapi tersembunyi. */
const rows = (page: Page, place: string) => scene(page).locator(`[data-place="${place}"] > svg`).filter({ visible: true });
const machine = (page: Page) => page.getByRole("img", { name: "Baris pesanan digabungkan dengan isinya, lalu dijumlahkan" });

test("barisnya berjalan sendiri sampai ke hasil dan kolam", async ({ page }) => {
  await page.goto("/");
  await expect(rows(page, "result")).toHaveCount(3);
  await expect(rows(page, "pool")).toHaveCount(2);
  await expect(scene(page)).toContainText("hasil: 3 baris");
});

test("mengubah syarat dengan keyboard mengubah baris yang lolos", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await scene(page).getByRole("button", { name: /Ganti tanda pembanding/ }).focus();
  await page.keyboard.press("Enter");
  await expect(scene(page).getByRole("status")).toHaveText("Lolos: Matcha, Croissant.");
  await expect(rows(page, "result")).toHaveCount(2);

  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  await expect(scene(page).getByRole("status")).toHaveText("Lolos: Kopi Susu, Matcha, Croissant, Americano, Teh Melati.");
  await expect(scene(page).getByRole("button", { name: "Kurangi harga" })).toBeDisabled();
});

test("Mulai Belajar dan kartu yang siap membuka peta bab, sisanya bertanda Segera", async ({ page }) => {
  await page.goto("/");
  const cards = page.getByRole("region", { name: /Enam bab/ });
  await expect(cards.getByRole("listitem")).toHaveCount(6);
  await expect(cards.getByText("Segera")).toHaveCount(3);
  await expect(cards.getByRole("link")).toHaveCount(3);
  await expect(cards.getByText("Mulai dari sini")).toHaveCount(1);
  await expect(cards.getByRole("link", { name: /Meringkas penjualan/ })).toHaveAttribute("href", "/belajar/meringkas-penjualan");
  await expect(cards.getByRole("link", { name: /Menggabungkan tabel/ })).toHaveAttribute("href", "/belajar/menggabungkan-tabel");
  await expect(cards.getByRole("link", { name: /Menyaring baris/ })).toHaveAttribute("href", "/belajar/menyaring-baris");
  await page.getByRole("link", { name: "Mulai Belajar" }).first().click();
  await expect(page).toHaveURL("/belajar/menyaring-baris");
  await expect(page.getByRole("heading", { name: "Menyaring baris", exact: true })).toBeVisible();
});

test("Kenapa totalnya dobel baru diputar saat terlihat, dan bisa dipilih per langkah", async ({ page }) => {
  await page.goto("/");
  await expect(machine(page)).toHaveAttribute("data-step", "0");
  await machine(page).scrollIntoViewIfNeeded();
  await page.getByRole("heading", { name: "Kenapa totalnya dobel?" }).scrollIntoViewIfNeeded();
  await expect(machine(page)).toHaveAttribute("data-sum", "265000");

  const section = page.getByRole("region", { name: "Kenapa totalnya dobel?" });
  await section.getByRole("button", { name: "JOIN" }).click();
  await expect(section).toContainText("pesanannya muncul 3 kali");
  await expect(machine(page)).toHaveAttribute("data-sum", "0");
  await section.getByRole("button", { name: "Putar lagi" }).click();
  await expect(machine(page)).toHaveAttribute("data-step", "0");
});

for (const [width, height] of [[1280, 600], [1366, 650], [1440, 780], [1536, 730], [1920, 950], [2560, 1300]] as const) {
  test(`bagian atas mengisi layar ${width} × ${height}, tanpa mengintip bagian berikutnya`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const lessons = page.getByRole("region", { name: /Enam bab/ });
    expect(Math.round((await lessons.boundingBox())!.y)).toBe(height);
    // Isinya sendiri tidak terpotong tepi layar.
    const pill = await page.getByText(/^hasil: \d baris$/).filter({ visible: true }).boundingBox();
    expect(pill!.y + pill!.height).toBeLessThanOrEqual(height);
    expect((await page.getByRole("region", { name: "Kenapa totalnya dobel?" }).boundingBox())!.height).toBeLessThanOrEqual(height);
  });
}

for (const [width, height] of [[360, 640], [375, 553], [390, 664], [390, 844], [820, 1180]] as const) {
  test(`di ${width} × ${height} tulisan dan contoh query masing-masing satu layar, dan barisnya baru jalan saat terlihat`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("link", { name: "Mulai Belajar" }).first()).toBeInViewport({ ratio: 1 });
    const world = (await scene(page).boundingBox())!;
    expect([Math.round(world.y), Math.round(world.height)]).toEqual([height, height]);
    await page.waitForTimeout(1200);
    await expect(rows(page, "table")).toHaveCount(4);

    await scene(page).evaluate((section) => section.scrollIntoView());
    await expect(scene(page).getByText("SELECT")).toBeInViewport({ ratio: 1 });
    await expect(page.getByText(/^hasil: \d baris$/).filter({ visible: true })).toBeInViewport({ ratio: 1 });
    await expect(rows(page, "result")).toHaveCount(3);
  });
}

test("gambar kartu pelajaran tidak gepeng", async ({ page }) => {
  for (const width of [390, 820, 1280, 1920]) {
    await page.setViewportSize({ width, height: 700 });
    await page.goto("/");
    const box = (await page.getByRole("link", { name: /Menyaring baris/ }).locator("svg").boundingBox())!;
    expect(box.width / box.height).toBeLessThan(1.6);
  }
});

test("halaman tidak melebar dan tidak error, dari ponsel sampai laptop", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const width of [360, 390, 600, 820, 1024, 1240, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    await scene(page).scrollIntoViewIfNeeded();
    await expect(rows(page, "gate")).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  expect(errors).toEqual([]);
});

test("pembuatnya ada di kepala dan kaki halaman, menuju Instagram", async ({ page }) => {
  for (const width of [360, 1366]) {
    await page.setViewportSize({ width, height: 650 });
    await page.goto("/");
    const links = page.getByRole("link", { name: /@mohmedalfin_/ });
    await expect(links).toHaveCount(2);
    for (const link of await links.all()) await expect(link).toHaveAttribute("href", "https://www.instagram.com/mohmedalfin_/");
    await expect(page.getByRole("banner").getByRole("link", { name: /@mohmedalfin_/ })).toBeInViewport({ ratio: 1 });
  }
  await page.getByRole("contentinfo").getByRole("link", { name: "Menyaring baris" }).click();
  await expect(page).toHaveURL("/belajar/menyaring-baris");
});

test("tombol Pengaturan tetap di tempatnya saat halaman digulir, dan menunya terbuka di bawahnya", async ({ page }) => {
  const opener = page.getByRole("button", { name: "Pengaturan", exact: true });
  for (const [width, height] of [[390, 844], [1366, 650], [1920, 950]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const before = (await opener.boundingBox())!;
    const creator = (await page.getByRole("banner").getByRole("link", { name: /@mohmedalfin_/ }).boundingBox())!;
    expect(creator.x + creator.width).toBeLessThanOrEqual(before.x);
    for (const name of [/^Enam bab/, "Kenapa totalnya dobel?", /^Barisnya sudah siap/]) {
      await page.getByRole("heading", { name }).evaluate((heading) => heading.scrollIntoView());
      expect(await opener.boundingBox(), `${width}, ${name}`).toEqual(before);
    }
    // Klik sungguhan: gagal kalau ada yang menutupi tombolnya.
    await opener.click();
    const menu = page.getByRole("dialog", { name: "Pengaturan" });
    await expect(menu).toBeInViewport({ ratio: 1 });
    if (width > 559) expect((await menu.boundingBox())!.y).toBeGreaterThan(before.y + before.height);
  }
});
