import { expect, test } from "@playwright/test";

/** Aturan hosting: `cloudflare.config.ts` dan `public/_headers`, dijalankan `scripts/serve.mjs`. */

const lesson = "/belajar/menyaring-baris/where";

test("berkas yang namanya berubah saat isinya berubah disimpan browser, halamannya tidak", async ({ page, request }) => {
  await page.goto("/");
  const script = await page.locator('script[src^="/_next/static/"]').first().getAttribute("src");
  expect((await request.get(script!)).headers()["cache-control"]).toBe("public, max-age=31536000, immutable");
  for (const path of ["/", lesson, "/pglite.data.gz", "/libpg-query.wasm"]) {
    expect((await request.get(path)).headers()["cache-control"], path).toBe("public, max-age=0, must-revalidate");
  }
});

test("alamat yang tidak ada dijawab 404", async ({ request }) => {
  for (const path of ["/tidak-ada", "/belajar/tidak-ada", `${lesson}/99`]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

test("satu halaman satu alamat: .html dan garis miring di belakang dialihkan", async ({ request }) => {
  for (const path of [`${lesson}.html`, `${lesson}/`]) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(307);
    expect(response.headers().location, path).toBe(lesson);
  }
});
