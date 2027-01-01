import { expect, test, type Page } from "@playwright/test";

test.use({ contextOptions: { reducedMotion: "reduce" } });

const settings = (page: Page) => page.getByRole("button", { name: "Pengaturan", exact: true });
const html = (page: Page) => page.locator("html");
/** Membuka menu Pengaturan, memilih suasananya, lalu menutupnya. */
async function pick(page: Page, name: "Siang" | "Malam") {
  await settings(page).click();
  await page.getByRole("radio", { name }).check();
  await page.keyboard.press("Escape");
}
const sky = (page: Page) => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--brand-sky").trim());
const night = (page: Page) => page.addInitScript(() => localStorage.setItem("barissql:suasana", "night"));

test("kunjungan pertama siang, lalu pilihannya diingat di layar lain", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  const day = await sky(page);
  await expect(html(page)).not.toHaveAttribute("data-theme");
  await pick(page, "Malam");
  await expect(html(page)).toHaveAttribute("data-theme", "night");
  expect(await sky(page)).not.toBe(day);

  await page.goto("/belajar/menyaring-baris/where/soal-1");
  await expect(html(page)).toHaveAttribute("data-theme", "night");
  await pick(page, "Siang");
  await expect(html(page)).not.toHaveAttribute("data-theme");
  await page.goto("/belajar/menyaring-baris");
  await expect(html(page)).not.toHaveAttribute("data-theme");
  expect(await sky(page)).toBe(day);
});

test("malamnya terpasang sebelum halaman hidup, jadi tidak berkedip putih", async ({ page }) => {
  await night(page);
  await page.route("**/_next/static/**/*.js", (route) => route.abort());
  await page.goto("/belajar/menyaring-baris/where");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "night");
});

test("isi penyimpanan yang tidak dikenal dianggap siang", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("barissql:suasana", "ungu"));
  await page.goto("/");
  await expect(html(page)).not.toHaveAttribute("data-theme");
  await settings(page).click();
  await expect(page.getByRole("radio", { name: "Siang" })).toBeChecked();
});

test("tab lain ikut berganti", async ({ page, context }) => {
  await page.goto("/belajar/menyaring-baris");
  const other = await context.newPage();
  await other.goto("/");
  await pick(other, "Malam");
  await expect(html(page)).toHaveAttribute("data-theme", "night");
});

test.describe("dengan gerakan", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });
  test("langitnya lewat senja, tulisannya ikut perlahan, lalu berhenti sekitar satu detik kemudian", async ({ page }) => {
    await page.goto("/");
    await settings(page).click();
    const [colors, skyColors] = await page.evaluate(async () => {
      const readSky = () => getComputedStyle(document.documentElement).getPropertyValue("--brand-sky");
      const skies: string[] = [];
      const read = () => getComputedStyle(document.querySelector("h1")!).color;
      const seen = [read()];
      document.querySelectorAll<HTMLInputElement>("input[name=theme]")[1]!.click();
      const start = performance.now();
      while (performance.now() - start < 1600) {
        await new Promise(requestAnimationFrame);
        if (read() !== seen.at(-1)) seen.push(read());
        skies.push(readSky());
      }
      return [seen, skies] as const;
    });
    const skies = new Set(skyColors);
    expect(colors.length).toBeGreaterThan(5);
    await expect(page.locator("html")).not.toHaveAttribute("data-turning");
    expect(skies.size).toBeGreaterThan(5);
  });
});

for (const [width, height] of [[390, 844], [1024, 768], [1366, 650]] as const) {
  test(`tombolnya selalu terlihat dan kepalanya tidak berdesakan, ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const url of ["/", "/belajar/menyaring-baris", "/belajar/menyaring-baris/where", "/belajar/menyaring-baris/where/soal-1", "/belajar/menyaring-baris/where/selesai", "/belajar/menyaring-baris/tantangan-akhir"]) {
      await page.goto(url);
      await expect(settings(page), url).toBeInViewport({ ratio: 1 });
      const clash = await page.evaluate(() => {
        const header = document.querySelector("header")!;
        const parts = [...header.querySelectorAll("a, button, p")].filter((part) => part.checkVisibility()).map((part) => part.getBoundingClientRect());
        const overlaps = parts.some((a, i) => parts.some((b, j) => i < j && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1
          && !(a.left <= b.left && a.right >= b.right)));
        return { overlaps, wide: document.documentElement.scrollWidth > innerWidth, tall: header.getBoundingClientRect().height };
      });
      expect(clash, url).toMatchObject({ overlaps: false, wide: false });
      expect(clash.tall, url).toBeLessThan(75);
    }
  });
}
