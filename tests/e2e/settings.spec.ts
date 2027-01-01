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
  await expect(radio(page, "Balok")).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(radio(page, "Kucing")).toBeChecked();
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

/** Bagian tokoh yang terlihat di satu baris, lalu warna sisi atasnya. */
const look = (page: Page) => page.evaluate(() => {
  const root = getComputedStyle(document.documentElement);
  const on = ["block", "cat", "duck", "bread", "robot"].filter((name) => root.getPropertyValue(`--on-${name}`).trim() === "inline");
  return { on, orange: root.getPropertyValue("--row-orange").trim() };
});

test("tokoh dan warna baris langsung berganti, dan diingat di layar lain sebelum halaman hidup", async ({ page }) => {
  await page.goto(MAP);
  expect(await look(page)).toEqual({ on: ["block"], orange: "#f7a072" });
  await opener(page).click();
  await radio(page, "Robot").check();
  await radio(page, "Kontras").check();
  expect(await look(page)).toEqual({ on: ["robot"], orange: "#f59a23" });

  await page.route("**/_next/static/**/*.js", (route) => route.abort());
  await page.goto("/belajar/menyaring-baris/where");
  expect(await look(page)).toEqual({ on: ["robot"], orange: "#f59a23" });
  const first = page.getByRole("row").filter({ hasText: "Kopi Susu" }).first().locator("> :first-child");
  expect(await first.evaluate((block) => getComputedStyle(block).backgroundColor)).toBe("rgb(245, 154, 35)");
});

for (const name of ["Kucing", "Bebek", "Roti", "Robot"]) {
  test(`isi baris tidak tertutup kepala ${name}`, async ({ page }) => {
    await page.goto("/belajar/menyaring-baris/where");
    await opener(page).click();
    await radio(page, name).check();
    await page.keyboard.press("Escape");
    for (const step of ["FROM", "WHERE"]) {
      await page.getByRole("group", { name: "Langkah query" }).getByRole("button", { name: step }).click();
      await page.waitForTimeout(900);
      const covered = await page.getByRole("row").evaluateAll((rows) => rows.flatMap((row) => {
        const head = row.querySelector("[data-head]");
        const cell = row.querySelector("[role=cell]");
        if (!head || !cell || getComputedStyle(row).opacity === "0") return [];
        const range = document.createRange();
        range.selectNodeContents(cell);
        // Kotak gambar di dalam <use> memuat telinga, kumis, dan pipa yang keluar dari kotak kepalanya.
        const edge = Math.max(...[...head.querySelectorAll("use")].map((use) => use.getBoundingClientRect().right));
        const box = cell.textContent && range.getBoundingClientRect();
        return box && edge > box.left + 1 ? [`${cell.textContent} ${Math.round(edge - box.left)}`] : [];
      }));
      expect(covered, step).toEqual([]);
    }
  });
}

test("jumlah kakinya masuk akal: kucing empat, bebek dua, robot beroda dua di sisi yang terlihat", async ({ page }) => {
  await page.goto("/");
  const legs = () => page.locator("[data-row]").first().locator('use[href="#row-leg"], use[href="#row-far-leg"]')
    .evaluateAll((all) => all.filter((leg) => leg.getBoundingClientRect().height > 0).length);
  for (const [name, count] of [["Balok", 4], ["Kucing", 4], ["Bebek", 2], ["Roti", 4], ["Robot", 2]] as const) {
    await opener(page).click();
    await radio(page, name).check();
    expect(await legs(), name).toBe(count);
    await page.keyboard.press("Escape");
  }
});
