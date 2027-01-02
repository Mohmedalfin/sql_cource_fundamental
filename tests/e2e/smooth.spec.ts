/** Yang bergerak hanya boleh dihitung ulang di tempatnya. Kalau seluruh halaman ikut dihitung, animasinya patah-patah. */
import { expect, type Page, test } from "@playwright/test";

type LayoutEvent = { name: string; args: { beginData?: { totalObjects: number } } };

/** Berapa kali letak dihitung selama `act`, dan berapa di antaranya yang menghitung seluruh halaman. */
async function layoutsDuring(page: Page, act: () => Promise<unknown>) {
  const session = await page.context().newCDPSession(page);
  const events: LayoutEvent[] = [];
  session.on("Tracing.dataCollected", ({ value }) => events.push(...(value as unknown as LayoutEvent[])));
  await session.send("Tracing.start", { transferMode: "ReportEvents", categories: "devtools.timeline" });
  // Satu hitungan seluruh halaman sebagai pembanding.
  await page.evaluate(() => { document.body.style.paddingBottom = "1px"; void document.body.offsetHeight; document.body.style.paddingBottom = ""; void document.body.offsetHeight; });
  await act();
  const complete = new Promise((resolve) => session.once("Tracing.tracingComplete", resolve));
  await session.send("Tracing.end");
  await complete;
  const sizes = events.flatMap(({ name, args }) => (name === "Layout" && args.beginData ? [args.beginData.totalObjects] : []));
  return { all: sizes.length, whole: sizes.filter((size) => size > Math.max(...sizes) * 0.8).length };
}

const step = (page: Page, name: string) => page.getByRole("group", { name: "Langkah query" }).getByRole("button", { name, exact: true });

for (const [lesson, to] of [["menyaring-baris/where", "SELECT"], ["meringkas-penjualan/group-by", "SELECT"], ["menggabungkan-tabel/inner-join", "JOIN"], ["menggabungkan-tabel/alias", "JOIN i"]] as const) {
  test(`baris meluncur tanpa menghitung ulang seluruh halaman: ${lesson}`, async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 650 });
    await page.goto(`/belajar/${lesson}`);
    await step(page, "FROM").click();
    await page.waitForTimeout(1000);
    const { all, whole } = await layoutsDuring(page, async () => {
      await step(page, to).click();
      await page.waitForTimeout(1500);
    });
  expect(all).toBeGreaterThan(20);
    expect(whole).toBeLessThan(12);
  });
}

test("mengetik tidak menghitung ulang seluruh halaman", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 650 });
  await page.goto("/belajar/menggabungkan-tabel/inner-join/soal-1");
  const editor = page.getByLabel("Tulis query SQL");
  await editor.press("Control+End");
  await page.waitForTimeout(1000);
  const { all, whole } = await layoutsDuring(page, () => page.keyboard.type(" AND 1 = 1 AND 2 = 2", { delay: 40 }));
  expect(all).toBeGreaterThan(20);
  expect(whole).toBeLessThan(8);
});
