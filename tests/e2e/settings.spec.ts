import { expect, test, type Page } from "@playwright/test";

const MAP = "/belajar/menyaring-baris";
const opener = (page: Page) => page.getByRole("button", { name: "Pengaturan", exact: true });
const menu = (page: Page) => page.getByRole("dialog", { name: "Pengaturan" });
const radio = (page: Page, name: string) => page.getByRole("radio", { name });
/** Teman yang terlihat di meja kedai, tanpa yang di dalam menu. */
const companion = (page: Page) => page.locator("[data-name]").evaluateAll((all) =>
  all.filter((one) => !one.closest("[popover]") && getComputedStyle(one).display !== "none").map((one) => one.getAttribute("data-name")));
const rates = (page: Page) => page.evaluate(() => [...new Set(document.getAnimations().map((animation) => animation.playbackRate))]);

test("teman di kedai langsung berganti, dan diingat di layar lain sebelum halaman hidup", async ({ page }) => {
  await page.goto(MAP);
  expect(await companion(page)).toEqual(["orange"]);
  await opener(page).click();
  await radio(page, "Anjing").check();
  expect(await companion(page)).toEqual(["dog"]);

  await page.route("**/_next/static/**/*.js", (route) => route.abort());
  await page.goto("/belajar/menyaring-baris/where/soal-1");
  expect(await companion(page)).toEqual(["dog"]);
  await opener(page).click();
  await expect(menu(page)).toBeVisible();
});

test("menunya bisa dipakai dengan keyboard dan menutup dengan Escape, tombol tutup, atau tekanan di luar", async ({ page }) => {
  await page.goto(MAP);
  await opener(page).focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Tutup pengaturan" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(radio(page, "Oranye")).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(radio(page, "Hitam")).toBeChecked();
  await page.keyboard.press("Escape");
  await expect(menu(page)).toBeHidden();
  await expect(opener(page)).toBeFocused();

  await opener(page).click();
  await page.getByRole("button", { name: "Tutup pengaturan" }).click();
  await expect(menu(page)).toBeHidden();
  await opener(page).click();
  await page.mouse.click(30, 300);
  await expect(menu(page)).toBeHidden();
});

test("kecepatannya berlaku untuk gerakan yang sedang jalan dan yang baru mulai", async ({ page }) => {
  await page.goto("/");
  expect(await rates(page)).toEqual([1]);
  await opener(page).click();
  await radio(page, "Santai").check();
  await expect.poll(() => rates(page)).toEqual([0.6]);
  await radio(page, "Cepat").check();
  await expect.poll(() => rates(page)).toEqual([1.8]);
  await page.keyboard.press("Escape");

  // Baris di contoh query melompat ke gerbang: gerakan baru, dimulai setelah pilihannya dibuat.
  await page.getByRole("button", { name: "Tambah harga" }).click();
  await page.waitForTimeout(700);
  expect(await rates(page)).toEqual([1.8]);

  await page.reload();
  await expect.poll(() => rates(page)).toEqual([1.8]);
});

test("langkah pertunjukannya ikut lebih cepat", async ({ page }) => {
  const length = async (speed: string) => {
    await page.goto("/");
    await opener(page).click();
    await radio(page, speed).check();
    await page.keyboard.press("Escape");
    const walkers = () => page.locator("[data-place]").evaluateAll((all) => all.map((one) => one.getAttribute("data-place")).join());
    await page.getByRole("button", { name: "Tambah harga" }).click();
    const start = Date.now();
    let [last, at] = [await walkers(), 0];
    while (Date.now() - start < at + 4000) {
      await page.waitForTimeout(40);
      const now = await walkers();
      if (now !== last) [last, at] = [now, Date.now() - start];
    }
    return at;
  };
  const [calm, fast] = [await length("Santai"), await length("Cepat")];
  expect(calm / fast).toBeGreaterThan(2);
});

for (const [width, height] of [[390, 844], [1024, 768], [1280, 600], [1366, 650], [2560, 1300]] as const) {
  test(`menunya muat tanpa digulir dan di dalam layar, ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const url of ["/", MAP, "/belajar/menyaring-baris/where/soal-1"]) {
      await page.goto(url);
      await opener(page).click();
      await expect(menu(page), url).toBeInViewport({ ratio: 1 });
      const [button, box] = [(await opener(page).boundingBox())!, (await menu(page).boundingBox())!];
      if (width > 559) expect(Math.abs(button.x + button.width - box.x - box.width), url).toBeLessThan(2);
      expect(await menu(page).evaluate((box) => [box.scrollHeight - box.clientHeight, box.scrollWidth - box.clientWidth]), url).toEqual([0, 0]);
    }
  });
}
