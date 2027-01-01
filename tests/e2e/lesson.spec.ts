import { expect, test, type Page } from "@playwright/test";
import { recordStage } from "./recorder";

// Tanpa gerak, panggung langsung sampai di langkah terakhir. Prosesnya diuji sendiri di bawah.
test.use({ contextOptions: { reducedMotion: "reduce" } });

const url = "/belajar/menyaring-baris/where/soal-1";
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

/** Di ponsel, editornya ada di tab lain setelah query pertama. */
async function answerAgain(page: Page, sql: string) {
  const tab = page.getByRole("button", { name: "Soal dan query" });
  if (await tab.isVisible()) await tab.click();
  await answer(page, sql);
}

test("soal, isi tabel, dan hasil yang diminta tampil tanpa memuat database", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (request) => requests.push(new URL(request.url()).pathname));
  await page.goto(url);

  await expect(page.getByRole("heading", { name: "Menu untuk promo" })).toBeVisible();
  await expect(rows(page, "Isi tabel menu")).toHaveCount(10);
  await expect(editor(page)).toContainText("FROM menu");
  await page.getByRole("button", { name: "pelanggan", exact: true }).click();
  await expect(table(page, "Isi tabel pelanggan")).toContainText("NULL");
  await page.getByRole("button", { name: "Yang diminta" }).click();
  await expect(rows(page, "Hasil yang diminta")).toHaveCount(8);
  await expect(page.getByRole("button", { name: "Hasilmu" })).toBeDisabled();
  await page.waitForLoadState("networkidle");
  expect(requests.filter((path) => /\.(wasm|data|gz)$/.test(path))).toEqual([]);
});

test("jawaban salah menunjuk baris yang hilang, lalu diperbaiki sampai benar", async ({ page }) => {
  await page.goto(url);
  await editor(page).press("Control+End");
  await page.keyboard.type("\nWHERE harga > 15000");
  await page.keyboard.press("Control+Enter");

  await expect(verdict(page)).toContainText("1 baris hilang: Americano.");
  // Tujuh di tabel, tiga di kolam, dan tempat kosong Americano.
  await expect(rows(page, "Hasilmu")).toHaveCount(11);
  await expect(rows(page, "Hasilmu").filter({ hasText: "tidak ada di hasilmu" })).toHaveText("Americanotidak ada di hasilmu");

  await answer(page, `${base}harga >= 15000`);
  await expect(verdict(page)).toContainText("Benar, semua baris cocok");
  await expect(rows(page, "Hasilmu")).toHaveCount(8);
  await expect(table(page, "Hasilmu")).not.toContainText("tidak ada di hasilmu");
  await expect(page.getByRole("button", { name: "Butuh petunjuk?" })).toBeHidden();

  await answer(page, "SELECT nama, harga FROM menu");
  await expect(verdict(page)).toContainText("2 baris tidak diminta: Teh Melati, Donat Kopi.");
  const tag = (await rows(page, "Hasilmu").filter({ hasText: "Teh Melati" }).getByText("tidak diminta").boundingBox())!;
  const price = (await page.getByText("12.000", { exact: true }).boundingBox())!;
  expect(tag.x + tag.width).toBeLessThanOrEqual(price.x);

  await answer(page, `${base}harga > 14000`);
  await expect(verdict(page)).toContainText("Kebetulan cocok");
});

const step = (page: Page, name: string) => page.getByRole("group", { name: "Langkah query" }).getByRole("button", { name, exact: true });
const lit = (page: Page) => page.locator(".cm-lit");

test("prosesnya diputar dari FROM sampai SELECT, baru dinilai", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const shots = await recordStage(page);
  await page.goto(url);
  await answer(page, `${base}harga > 15000`);
  await expect(verdict(page)).toContainText("1 baris hilang: Americano.");
  await expect(step(page, "SELECT")).toHaveAttribute("aria-current", "step");

  const playing = (await shots()).filter((shot) => !shot.verdict);
  expect(playing).toContainEqual({ caption: "Semua baris di tabel menu diambil dulu. Belum ada yang dibuang.", lit: "FROM menu", verdict: false });
  expect(playing).toContainEqual({
    caption: "Americano, harganya 15.000. Tidak cocok, jadi masuk kolam.", lit: "WHERE harga > 15000", verdict: false,
  });
  // Tiap baris diuji satu kali, urut dari atas.
  const tested = playing.flatMap((shot) => /^(.+?), harganya/.exec(shot.caption)?.[1] ?? []);
  expect(tested.filter((name, i) => name !== tested[i - 1])).toEqual([
    "Kopi Susu", "Matcha", "Croissant", "Americano", "Kopi Susu Gula Aren", "Teh Melati", "Es Kopi Hitam", "Roti Bakar", "Donat Kopi", "Teh Susu",
  ]);
});

test("Lihat penyebabnya membuka langkah yang membuang barisnya", async ({ page }) => {
  await page.goto(url);
  await answer(page, `${base}harga > 15000`);
  await page.getByRole("button", { name: "Lihat penyebabnya" }).click();

  await expect(page.getByText("Americano harganya tepat 15.000. Tanda > tidak menghitung angka yang sama, jadi barisnya terbuang.")).toBeVisible();
  await expect(step(page, "WHERE")).toHaveAttribute("aria-current", "step");
  await expect(page.getByText("15.000 > 15.000? tidak")).toBeVisible();
  await expect(rows(page, "Hasilmu").filter({ hasText: "padahal diminta" })).toHaveText("Americanopadahal diminta");
  await expect(rows(page, "Hasilmu").filter({ hasText: "lolos" })).toHaveCount(7);
  await expect(lit(page)).toHaveText("WHERE harga > 15000");
});

test("langkah dan teks query saling menunjuk", async ({ page }) => {
  await page.goto(url);
  await answer(page, `${base}harga > 15000`);
  await expect(lit(page)).toHaveText("SELECT nama, harga");
  await expect(page.getByRole("button", { name: "Langkah berikutnya" })).toHaveAttribute("aria-disabled", "true");
  await page.getByRole("button", { name: "Langkah sebelumnya" }).click();
  await expect(step(page, "WHERE")).toHaveAttribute("aria-current", "step");
  await step(page, "FROM").press("Enter");
  await expect(lit(page)).toHaveText("FROM menu");
  await expect(rows(page, "Hasilmu")).toHaveCount(10);

  await page.locator(".cm-line").nth(2).click({ position: { x: 60, y: 8 } });
  await expect(step(page, "WHERE")).toHaveAttribute("aria-current", "step");
  // Teks yang sudah diubah belum dijalankan, jadi tidak ada yang disorot.
  await editor(page).press("Control+End");
  await page.keyboard.type("0");
  await expect(lit(page)).toHaveCount(0);
});

test("query yang prosesnya belum bisa digambar tetap menampilkan hasilnya", async ({ page }) => {
  await page.goto(url);
  await answer(page, "SELECT DISTINCT kategori FROM menu");
  await expect(verdict(page)).toContainText("Belum cocok");
  await expect(page.getByText("Prosesnya belum bisa digambar untuk query ini.")).toBeVisible();
  await expect(table(page, "Hasilmu")).toContainText("non-kopi");
  await expect(page.getByRole("group", { name: "Langkah query" })).toHaveCount(0);
});

test("query yang gagal atau mengubah data tidak merusak apa pun", async ({ page }) => {
  await page.goto(url);
  await answer(page, "SELECT nma FROM menu");
  await expect(verdict(page)).toContainText("Kolom nma tidak ada");
  await expect(rows(page, "Isi tabel menu")).toHaveCount(10);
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
  await page.getByRole("button", { name: "Lihat penyebabnya" }).click();
  await expect(page.getByText("Americano harganya tepat 15.000.")).toBeInViewport();
  await expect(page.getByText("padahal diminta")).toBeInViewport();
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
  "banyak terbuang": `${base}harga > 24000`,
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
      if (name === "salah tulis") continue;
      const hidden = () => table(page, "Hasilmu").evaluate((stage) => (stage as HTMLElement).offsetHeight - stage.parentElement!.clientHeight);
      expect.soft(await hidden(), `panggung: ${name}`).toBeLessThanOrEqual(0);
      if (await page.getByRole("button", { name: "Lihat penyebabnya" }).isHidden()) continue;
      await page.getByRole("button", { name: "Lihat penyebabnya" }).filter({ visible: true }).click();
      expect.soft(await hidden(), `penyebab: ${name}`).toBeLessThanOrEqual(0);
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
      ["div[class*=companion]", "[class*=hills]", "[class*=task]", "[class*=actions]"].map((name) => {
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
    const bottom = await rows(page, "Hasilmu").and(page.locator("[data-place=table]")).evaluateAll((all) =>
      Math.max(...all.filter((row) => getComputedStyle(row).opacity === "1").map((row) => row.getBoundingClientRect().bottom)));
    expect((await flag.boundingBox())!.y).toBeGreaterThanOrEqual(bottom);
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
    await expect(page.locator("[class*=guest]")).toHaveCount(6);
  });
}

for (const [width, height, seen] of [[1280, 600, 6], [1366, 650, 6], [1280, 720, 7], [1920, 950, 10], [390, 844, 6]] as const) {
  test(`baris yang tidak muat: panggungnya ikut ke barisnya, ukurannya tetap: ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(url);
    const shown = () => rows(page, "Hasilmu").and(page.locator("[data-place=table]"))
      .evaluateAll((all) => all.filter((row) => getComputedStyle(row).opacity === "1").map((row) => row.textContent));
    const more = (place: string) => page.getByRole("button", { name: `baris di ${place}` });

    await answer(page, "SELECT nama, harga\nFROM menu\nWHERE harga >= 15000 AND id < 8");
    await expect(verdict(page)).toContainText("2 baris hilang: Roti Bakar, Teh Susu.");
    // Empat baris terbuang, jadi kolamnya sudah setinggi mungkin. Roti Bakar ada di bawah tabel.
    await page.getByRole("button", { name: "Lihat penyebabnya" }).filter({ visible: true }).click();
    await expect(page.locator("[class*=gate]").getByText("Roti Bakar")).toBeInViewport();
    if (seen === 10) return expect(page.getByRole("button", { name: /baris di (atas|bawah)/ })).toHaveCount(0);
    await expect.poll(async () => (await shown())[0]).not.toContain("1Kopi Susu");
    await expect(more("atas")).toBeInViewport({ ratio: 1 });
    await more("atas").click();
    await expect.poll(async () => (await shown())[0]).toContain("1Kopi Susu");

    await step(page, "FROM").click();
    await expect.poll(async () => (await shown()).length).toBe(seen);
    await expect(more("bawah")).toHaveText(`↓ ${10 - seen} baris di bawah`);
    const [first, second] = await rows(page, "Hasilmu").evaluateAll((all) => all.slice(0, 2).map((row) => row.getBoundingClientRect()));
    expect(first!.height).toBeGreaterThanOrEqual(26);
    expect(second!.top - first!.bottom).toBeGreaterThanOrEqual(7);
  });
}

for (const [width, height] of [[1280, 600], [390, 844]] as const) {
  test(`syarat yang panjang: alasannya lengkap, dan jawabannya tetap di dalam label: ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(url);
    await answer(page, `${base}NOT (kategori != 'kopi' OR harga < 18000)`);
    await expect(verdict(page)).toContainText("Belum cocok");
    await page.getByRole("button", { name: "Lihat penyebabnya" }).filter({ visible: true }).click();
    await expect(page.locator("[class*=gate]")).toContainText("NOT ('non-kopi' != 'kopi' OR 30.000 < 18.000)? tidak");
    const [label, reply] = await page.locator("[class*=gate] b").evaluate((node) =>
      [node, node.querySelector("em")!].map((item) => item.getBoundingClientRect().right));
    expect(reply!).toBeLessThanOrEqual(label!);
    expect(label!).toBeLessThanOrEqual(width);

    await answerAgain(page, `${base}nama LIKE '%susu' AND harga >= 15000`);
    await expect(verdict(page)).toContainText("8 baris hilang");
    await page.getByRole("button", { name: "Lihat penyebabnya" }).filter({ visible: true }).click();
    await expect(page.getByText("Kopi Susu, namanya tidak diakhiri “susu”. Huruf besar dan kecil dibedakan")).toBeVisible();
  });
}

const reason = (page: Page, name: string) => page.getByRole("button", { name: `Alasan ${name}`, exact: true });

for (const [width, height] of [[1280, 600], [390, 844]] as const) {
  test(`tekan baris untuk membaca alasannya: ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(url);
    await answer(page, `${base}harga > 20000`);
    await expect(verdict(page)).toContainText("Belum cocok");
    await expect(reason(page, "Matcha")).toHaveCount(0);
    await step(page, "WHERE").click();

    const [dropped, hint] = await Promise.all(["terbuang: 7", "tekan baris untuk alasannya"].map((text) => page.getByText(text).boundingBox()));
    expect(dropped!.x + dropped!.width).toBeLessThan(hint!.x);

    await reason(page, "Matcha").click();
    await expect(page.getByText("Matcha, harganya 30.000. Cocok, jadi lolos.")).toBeVisible();
    await expect(reason(page, "Matcha")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("[class*=gate]")).toHaveText("30.000 > 20.000? ya");

    // Kopi Susu sudah di kolam, dan tempatnya di tabel menunjukkan ujiannya.
    await reason(page, "Kopi Susu").click();
    await expect(page.getByText("Kopi Susu harganya tepat 20.000. Tanda > tidak menghitung angka yang sama, jadi barisnya terbuang.")).toBeVisible();
    await expect(page.locator("[class*=gate]")).toContainText("20.000 > 20.000? tidak");

    // Baris yang bermasalah mendapat tempat lebih dulu, jadi "lainnya" Teh Melati dan Donat Kopi.
    const others = page.getByRole("button", { name: "Alasan 2 baris lainnya di kolam, satu per satu" });
    await others.click();
    await expect(page.getByText(/^Teh Melati, harganya/)).toBeVisible();
    await others.click();
    await expect(page.getByText(/^Donat Kopi, harganya/)).toBeVisible();
    // Tempatnya di luar yang terlihat, jadi panggungnya ikut.
    await expect(page.locator("[class*=gate]")).toHaveCSS("opacity", "1");

    await reason(page, "Donat Kopi").focus();
    await page.keyboard.press("ArrowDown");
    await expect(page.getByText(/^Teh Susu, harganya/)).toBeVisible();
    await expect(reason(page, "Teh Susu")).toBeFocused();
    await expect(reason(page, "Teh Susu")).toHaveAttribute("tabindex", "0");
    await page.keyboard.press("Enter");
    await expect(page.getByText(/^Teh Susu, harganya/)).toBeHidden();
    await step(page, "SELECT").click();
    await expect(reason(page, "Matcha")).toHaveCount(0);
  });
}

test("menekan baris menghentikan prosesnya, dan alasannya tidak hilang sendiri", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(url);
  await answer(page, `${base}harga > 15000`);
  // force: barisnya sedang melompat.
  await reason(page, "Teh Melati").click({ force: true });
  const text = page.getByText(/^Teh Melati, harganya 12\.000/);
  await expect(text).toBeVisible();
  await page.waitForTimeout(1500);
  await expect(text).toBeVisible();
  await expect(verdict(page)).toContainText("1 baris hilang: Americano.");
});

test("kolam yang penuh menyebut sisanya", async ({ page }) => {
  await page.goto(url);
  await answer(page, `${base}harga > 24000`);
  await expect(verdict(page)).toContainText("6 baris hilang");
  await expect(page.getByText("terbuang: 8")).toBeVisible();
  await expect(page.getByText("+3 lainnya")).toBeVisible();
});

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
