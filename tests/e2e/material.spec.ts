import { expect, test, type Page } from "@playwright/test";
import { recordStage } from "./recorder";

const url = "/belajar/3/2";
const step = (page: Page, name: string) => page.getByRole("group", { name: "Langkah query" }).getByRole("button", { name, exact: true });
const stage = (page: Page) => page.getByRole("table", { name: "Contoh query, langkah demi langkah" });
const isCurrent = (page: Page, name: string) => expect(step(page, name)).toHaveAttribute("aria-current", "step");

test("dari landing page ke peta, Materi, lalu ke Soal 1 dan kembali, tanpa memuat database", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (request) => requests.push(new URL(request.url()).pathname));
  await page.goto("/");
  await page.getByRole("link", { name: "Mulai Belajar" }).first().click();
  await page.getByRole("link", { name: /WHERE dan pembanding/ }).click();
  await expect(page.getByRole("heading", { name: "WHERE membuang baris yang tidak kamu minta" })).toBeVisible();

  await page.getByRole("link", { name: "Kerjakan Soal 1" }).click();
  await expect(page).toHaveURL("/belajar/3/2/1");
  await expect(page.getByRole("heading", { name: "Menu untuk promo" })).toBeVisible();
  await page.getByRole("link", { name: "Materi" }).click();
  await expect(page).toHaveURL(url);
  expect(requests.filter((path) => /\.(wasm|data|gz)$/.test(path))).toEqual([]);
});

test("contohnya berputar sendiri: FROM, tiap baris di gerbang, lalu SELECT", async ({ page }) => {
  const shots = await recordStage(page);
  await page.goto(url);
  await isCurrent(page, "SELECT");
  const where = "WHERE kategori = 'kopi'";
  const seen = (await shots()).map(({ caption, lit }) => [lit, caption]);
  expect(seen[0]).toEqual(["FROM menu", "Sepuluh baris datang dulu. Belum ada yang dibuang."]);
  expect(seen).toContainEqual([where, "Matcha, kategorinya non-kopi. Tidak cocok, jadi masuk kolam."]);
  expect(seen).toContainEqual([where, "Empat baris lolos, enam terbuang ke kolam."]);
  await expect(stage(page).getByRole("columnheader")).toHaveText(["nama", "harga"]);
});

test.describe("dengan gerak dikurangi", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("tidak bergerak sendiri; langkah dipilih lewat kartu, titik, atau keyboard", async ({ page }) => {
    await page.goto(url);
    const card = page.getByRole("button", { name: /WHERE menguji barisnya/ });
    await card.click();
    await expect(card).toHaveAttribute("aria-pressed", "true");
    await isCurrent(page, "WHERE");
    await expect(stage(page).locator("[data-place=pool]")).toHaveText(["Matcha", "Croissant", "Teh Melati", "Roti Bakar", "Donat Kopi", "Teh Susu"]);

    await page.keyboard.press("ArrowRight");
    await isCurrent(page, "SELECT");
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowLeft");
    await isCurrent(page, "FROM");
    await page.keyboard.press("r");
    await isCurrent(page, "SELECT");
  });

  test("baris contoh bisa ditekan untuk membaca alasannya", async ({ page }) => {
    await page.goto("/belajar/3/2");
    const steps = page.getByRole("group", { name: "Langkah query" });
    await steps.getByRole("button", { name: "WHERE", exact: true }).click();
    await page.getByRole("button", { name: "Alasan Matcha", exact: true }).click();
    await expect(page.getByText(/^Matcha, .+ jadi masuk kolam\.$/)).toBeVisible();
  });

  test("ganti tandanya: yang ikut berdiri, yang tidak masuk air", async ({ page }) => {
    await page.goto(url);
    const joining = page.getByRole("listitem").and(page.locator("[data-joins=true]"));
    const scene = page.getByRole("region", { name: "Ganti tandanya, lihat siapa yang ikut" });
    await expect(joining).toHaveText([/25\.000/, /30\.000/]);
    for (const [name, count] of [["= sama dengan", 1], ["!= tidak sama dengan", 4], ["< kurang dari", 2], [">= lebih dari atau sama", 3]] as const) {
      await scene.getByRole("button", { name, exact: true }).click();
      await expect(joining).toHaveCount(count);
    }
    await expect(scene.getByRole("status")).toContainText("WHERE harga >= 20000");
    await expect(scene.getByRole("status")).toContainText("dan angka 20.000 juga ikut");
  });

  test("aturan menulis: tiap aturan membuka contohnya sendiri", async ({ page }) => {
    await page.goto(url);
    const rules = page.getByRole("region", { name: "Aturan menulisnya" });
    const example = rules.getByRole("group");
    await expect(example).toHaveCount(1);
    await expect(example).toContainText("6 dari 10 baris lolos.");

    await rules.getByRole("button", { name: /^Menulis nilai/ }).click();
    await expect(example).toHaveCount(1);
    await expect(example).toHaveAccessibleName("Contoh: Menulis nilai");
    await expect(example.getByRole("table").getByRole("row")).toHaveCount(3);
    await expect(example.getByRole("listitem")).toHaveText(["Tekskopi", "Tanggal2026-12-01", "Angka20000"]);
  });

  test("kelihatannya benar: etalasenya terisi setelah query-nya diperbaiki", async ({ page }) => {
    await page.goto(url);
    const trap = page.getByRole("region", { name: "Kelihatannya benar" });
    await expect(trap.getByRole("status")).toHaveText("Hasilnya 0 baris");
    await expect(trap.getByText("tidak muncul")).toHaveCount(3);
    const height = (await trap.boundingBox())!.height;

    await trap.getByRole("button", { name: "Lihat yang salah" }).click();
    await expect(trap.getByRole("status")).toHaveText("Hasilnya 3 baris");
    await expect(trap.locator("mark")).toHaveText("'makanan'");
    await expect(trap.getByText(/huruf besar dan kecil di dalam teks dianggap berbeda/)).toBeVisible();
    expect((await trap.boundingBox())!.height).toBe(height);
    await trap.getByRole("button", { name: "Lihat lagi yang salah" }).click();
    await expect(trap.getByRole("status")).toHaveText("Hasilnya 0 baris");
  });

  for (const [width, height] of [[1280, 600], [1366, 650], [1536, 730], [1920, 950], [1920, 1080]] as const) {
    test(`tiap bagian muat satu layar di ${width} × ${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(url);
      for (const name of ["FROM", "WHERE", "SELECT"]) {
        await step(page, name).click();
        const { sky, hidden, sections } = await page.evaluate(() => {
          const stage = document.querySelector<HTMLElement>("[role=table]")!;
          return {
            sky: document.querySelector("[class*=sky]")!.getBoundingClientRect().height,
            hidden: stage.offsetHeight - stage.parentElement!.clientHeight,
            sections: [...document.querySelectorAll("section")].map((section) => section.getBoundingClientRect().height),
          };
        });
        expect.soft(sky, name).toBe(height);
        expect.soft(hidden, name).toBeLessThanOrEqual(0);
        expect.soft(sections).toHaveLength(6);
        expect.soft(Math.max(...sections)).toBeLessThanOrEqual(height);
      }
    });
  }

  test("di ponsel 390 px tidak ada yang keluar layar", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(url);
    for (const rule of await page.getByRole("region", { name: "Aturan menulisnya" }).getByRole("button").all()) {
      await rule.click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
      await expect(rule).toBeInViewport();
    }
    // Hanya tiga baris yang ikut bermain, dan yang tepat di batas ada di tengah.
    await expect(page.locator("[data-joins]").filter({ visible: true })).toHaveText([/^15\.000/, /^20\.000/, /^25\.000/]);
  });
});
