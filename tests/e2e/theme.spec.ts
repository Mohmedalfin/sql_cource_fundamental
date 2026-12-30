import { expect, test, type Page } from "@playwright/test";

test.use({ contextOptions: { reducedMotion: "reduce" } });

const toggle = (page: Page) => page.getByRole("button", { name: "Mode malam" });
const sky = (page: Page) => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--brand-sky").trim());
const night = (page: Page) => page.addInitScript(() => localStorage.setItem("barissql:suasana", "night"));

test("kunjungan pertama siang, lalu pilihannya diingat di layar lain", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  const day = await sky(page);
  await expect(toggle(page)).toHaveAttribute("aria-pressed", "false");
  await toggle(page).click();
  await expect(toggle(page)).toHaveAttribute("aria-pressed", "true");
  expect(await sky(page)).not.toBe(day);

  await page.goto("/belajar/menyaring-baris/where/soal-1");
  await expect(toggle(page)).toHaveAttribute("aria-pressed", "true");
  await toggle(page).press("Enter");
  await expect(toggle(page)).toHaveAttribute("aria-pressed", "false");
  await page.goto("/belajar/menyaring-baris");
  await expect(toggle(page)).toHaveAttribute("aria-pressed", "false");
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
  await expect(toggle(page)).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("html")).not.toHaveAttribute("data-theme");
});

test("tab lain ikut berganti", async ({ page, context }) => {
  await page.goto("/belajar/menyaring-baris");
  const other = await context.newPage();
  await other.goto("/");
  await toggle(other).click();
  await expect(toggle(page)).toHaveAttribute("aria-pressed", "true");
});

test.describe("dengan gerakan", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });
  test("langitnya lewat senja, tulisannya ikut perlahan, lalu berhenti sekitar satu detik kemudian", async ({ page }) => {
    await page.goto("/");
    await expect(toggle(page)).toHaveAttribute("aria-pressed", "false");
    const [colors, skyColors] = await page.evaluate(async () => {
      const readSky = () => getComputedStyle(document.documentElement).getPropertyValue("--brand-sky");
      const skies: string[] = [];
      const read = () => getComputedStyle(document.querySelector("h1")!).color;
      const seen = [read()];
      document.querySelector<HTMLButtonElement>("button[aria-pressed]")!.click();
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
      await expect(toggle(page), url).toBeInViewport({ ratio: 1 });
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
