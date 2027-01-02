import { expect, test, type Page } from "@playwright/test";
import { addressOf } from "@/content/outline";
import { lessonPath } from "@/content/paths";
import { recordStage } from "./recorder";

const url = "/belajar/menyaring-baris/where";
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
  await expect(page).toHaveURL("/belajar/menyaring-baris/where/soal-1");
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
    await page.goto("/belajar/menyaring-baris/where");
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

  test("3.1, nyalakan kolomnya: tabelnya mengikuti urutan menekan", async ({ page }) => {
    await page.goto("/belajar/menyaring-baris/select-from");
    const play = page.getByRole("region", { name: "Nyalakan kolomnya, lihat tabelnya berubah" });
    const table = play.getByRole("table");
    await expect(table.getByRole("columnheader")).toHaveText(["nama"]);
    await play.getByRole("button", { name: "harga" }).click();
    await play.getByRole("button", { name: "nama" }).click();
    await play.getByRole("button", { name: "nama" }).click();
    await expect(play.getByRole("status")).toContainText("SELECT harga, nama");
    await expect(table.getByRole("columnheader")).toHaveText(["harga", "nama"]);
    await expect(table.getByRole("row").nth(1)).toHaveText("20.000Kopi Susu");

    const height = (await play.boundingBox())!.height;
    await play.getByRole("button", { name: "harga" }).click();
    await play.getByRole("button", { name: "nama" }).click();
    await expect(play.getByRole("status")).toContainText("Belum ada kolom yang menyala");
    expect((await play.boundingBox())!.height).toBe(height);
  });

  test("5.1, ganti fungsinya: baris yang tidak dipakai tertidur", async ({ page }) => {
    await page.goto("/belajar/meringkas-penjualan/count-sum-avg");
    const play = page.getByRole("region", { name: "Ganti fungsinya, lihat baris mana yang dipakai" });
    const asleep = play.locator("[data-asleep]");
    const height = (await play.boundingBox())!.height;
    for (const [call, says, unused] of [
      ["COUNT(*)", "Semua baris dihitung, apa pun isinya.", 0],
      ["COUNT(bayar)", "Kolom bayar di pesanan 17 berisi NULL, jadi barisnya dilewati.", 1],
      ["MAX(total)", "Yang terbesar ada di pesanan 18.", 9],
    ] as const) {
      await play.getByRole("button", { name: call, exact: true }).click();
      await expect(play.getByRole("status")).toContainText(says);
      await expect(asleep).toHaveCount(unused);
      expect((await play.boundingBox())!.height).toBe(height);
    }
  });

  test("5.2, nyalakan kolomnya: barisnya pindah nampan", async ({ page }) => {
    await page.goto("/belajar/meringkas-penjualan/group-by");
    const play = page.getByRole("region", { name: "Nyalakan kolomnya, barisnya pindah nampan" });
    const trays = play.locator("[data-tray]");
    await expect(play.getByRole("status")).toContainText("4 nampan, satu untuk tiap tanggal. Hasilnya 4 baris.");
    await expect(trays).toHaveCount(4);
    await play.getByRole("button", { name: "bayar" }).click();
    await expect(play.getByRole("status")).toContainText("7 nampan");
    await expect(trays).toHaveCount(7);
    await play.getByRole("button", { name: "tanggal" }).click();
    await expect(trays).toHaveCount(3);
    const height = (await play.boundingBox())!.height;
    await play.getByRole("button", { name: "bayar" }).click();
    await expect(play.getByRole("status")).toContainText("Tanpa GROUP BY");
    await expect(trays).toHaveCount(1);
    expect((await play.boundingBox())!.height).toBe(height);
  });

  test("5.3, geser batasnya: yang tidak lolos masuk kolam sebelum naik nampan", async ({ page }) => {
    await page.goto("/belajar/meringkas-penjualan/where-sebelum-group-by");
    const play = page.getByRole("region", { name: "Geser batasnya, lihat siapa yang naik nampan" });
    const [says, pool, gone] = [play.getByRole("status"), play.locator("[data-pooled=pool]:not([data-tray])"), play.locator("[data-vacant]")];
    await expect(says).toContainText("5 pesanan terbuang lebih dulu. 5 sisanya naik ke 3 nampan. Tanggal 6 hilang.");
    await expect(gone).toHaveText([/2027-01-06.*semua barisnya di kolam/]);
    const height = (await play.boundingBox())!.height;
    await play.getByRole("button", { name: "Tambah batasnya" }).click();
    await expect(pool).toHaveCount(7);
    const slider = play.getByRole("slider", { name: "Batas, geser" });
    await slider.press("End");
    await expect(says).toContainText("Semua pesanan terbuang.");
    await expect(gone).toHaveCount(4);
    await expect(play.getByRole("button", { name: "Tambah batasnya" })).toHaveAttribute("aria-disabled", "true");
    await slider.press("Home");
    await expect(pool).toHaveCount(0);
    expect((await play.boundingBox())!.height).toBe(height);
  });

  for (const [id, step, name] of [
    ["3.2", "WHERE", "Alasan Americano"],
    ["5.3", "WHERE", "Alasan pesanan 10"],
    ["5.4", "HAVING", "Alasan tanggal 2027-01-05"],
  ] as const) {
    test(`${id}, gerbangnya memagari seluruh baris atau nampan yang diuji`, async ({ page }) => {
      await page.goto(lessonPath(addressOf(id)));
      await page.getByRole("group", { name: "Langkah query" }).getByRole("button", { name: step, exact: true }).click();
      const item = page.getByRole("button", { name });
      await item.click();
      await expect(async () => {
        const [gate, tested] = [(await page.locator("[data-gate]").boundingBox())!, (await item.boundingBox())!];
        expect(gate.y).toBeLessThan(tested.y);
        expect(gate.y + gate.height).toBeGreaterThan(tested.y + tested.height);
        expect(gate.height - tested.height).toBeLessThan(16);
      }).toPass({ timeout: 5000 });
    });
  }

  test("5.4, nampannya tidak berubah ukuran saat ada yang gagal", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 600 });
    await page.goto("/belajar/meringkas-penjualan/having");
    await page.getByRole("group", { name: "Langkah query" }).getByRole("button", { name: "HAVING", exact: true }).click();
    const first = page.locator('[data-tray="2027-01-04"]').first();
    const sizes: (number | undefined)[] = [];
    for (const name of ["Alasan tanggal 2027-01-05", "Alasan tanggal 2027-01-06", "Alasan tanggal 2027-01-07"]) {
      await page.getByRole("button", { name }).click();
      await page.waitForTimeout(700);
      sizes.push((await first.boundingBox())?.height);
    }
    expect(new Set(sizes).size).toBe(1);
  });

  test("5.4, satu batas di dua tempat: WHERE membuang baris, HAVING membuang nampan", async ({ page }) => {
    await page.goto("/belajar/meringkas-penjualan/having");
    const play = page.getByRole("region", { name: "Satu syarat, dua tempat" });
    const [where, having] = [play.getByRole("button", { name: /^WHERE/ }), play.getByRole("button", { name: /^HAVING/ })];
    await expect(having).toHaveAttribute("aria-pressed", "true");
    await expect(where).toContainText("1 hari tanggal 7");
    await expect(having).toContainText("3 hari tanggal 4, 5, dan 7");
    await expect(play.locator("[data-tray][data-pooled=pool]")).toHaveCount(1);
    const height = (await play.boundingBox())!.height;
    await where.click();
    await expect(play.getByRole("status")).toContainText("Hanya satu pesanan yang sampai 90.000.");
    await expect(play.locator("[data-pooled=pool]:not([data-tray])")).toHaveCount(9);
    await play.getByRole("button", { name: "100.000" }).click();
    await expect(where).toContainText("0 hari tidak ada yang lolos");
    await expect(having).toContainText("2 hari tanggal 4 dan 5");
    expect((await play.boundingBox())!.height).toBe(height);
  });

  test("5.5, pilih kolomnya lalu arahnya: barisnya bertukar tempat", async ({ page }) => {
    await page.goto("/belajar/meringkas-penjualan/order-by-limit");
    const play = page.getByRole("region", { name: "Pilih kolomnya, lalu arahnya" });
    const press = (name: string) => play.getByRole("button", { name }).click();
    const days = async () => {
      const rows = await Promise.all((await play.locator("[data-day]").all()).map(async (row) => [(await row.boundingBox())!.y, await row.getAttribute("data-day")] as const));
      return rows.sort((a, b) => a[0] - b[0]).map(([, day]) => Number(day!.slice(-2)));
    };
    await expect.poll(days).toEqual([4, 5, 7, 6]);
    await expect(play.getByRole("columnheader", { name: "penjualan" })).toHaveAttribute("aria-sort", "descending");
    const height = (await play.boundingBox())!.height;
    await press("Tanpa DESC");
    await expect.poll(days).toEqual([6, 7, 5, 4]);
    await press("banyak_pesanan");
    await expect.poll(days).toEqual([7, 5, 4, 6]);
    await expect(play.getByRole("status")).toContainText("ORDER BY banyak_pesanan");
    await expect(play.getByRole("status")).toContainText("Hari paling sepi di atas: tanggal 7, hanya 1 pesanan.");
    await press("tanggal");
    await expect.poll(days).toEqual([4, 5, 6, 7]);
    await expect(play.getByRole("columnheader", { name: "tanggal" })).toHaveAttribute("aria-sort", "ascending");
    expect((await play.boundingBox())!.height).toBe(height);
  });

  test("6.1, pilih kuncinya: garis dan hasilnya ikut berubah", async ({ page }) => {
    await page.goto("/belajar/menggabungkan-tabel/inner-join");
    const play = page.getByRole("region", { name: "Pilih kuncinya, lihat garisnya pindah" });
    const pairs = play.getByRole("table", { name: "Hasil" }).getByRole("row");
    const height = (await play.boundingBox())!.height;
    await expect(pairs).toHaveText(["idnama", "1Bima", "2Ayu", "4Citra", "5Ayu", "6Fitri", "8Bima"]);
    await play.getByRole("button", { name: "id nomor pesanan" }).click();
    await expect(play.getByRole("status")).toContainText("orangnya salah");
    await expect(pairs).toHaveText(["idnama", "1Ayu", "2Bima", "3Citra", "4Dimas", "5Eka", "8Fitri"]);
    await play.getByRole("button", { name: "total total belanja" }).click();
    await expect(pairs).toHaveCount(1);
    await expect(play.getByText("kosong")).toBeVisible();
    expect((await play.boundingBox())!.height).toBe(height);
  });

  test("6.1, baris yang ditekan menunjukkan pasangannya, termasuk yang di kolam", async ({ page }) => {
    await page.goto("/belajar/menggabungkan-tabel/inner-join");
    await page.getByRole("group", { name: "Langkah query" }).getByRole("button", { name: "JOIN", exact: true }).click();
    await page.getByRole("button", { name: "Alasan Ayu" }).first().click();
    await expect(page.getByText(/^Ayu mencari pesanan/)).toContainText("lalu bertemu pesanan 2 dan 5. Setelah menyatu, ia muncul dua kali.");
    await page.getByRole("button", { name: "Alasan pesanan 3" }).click();
    await expect(page.getByText(/^Pesanan 3 tidak punya garis/)).toContainText("NULL");
  });

  test("6.2, nyalakan tabelnya: kolomnya bertambah dan jumlah barisnya ikut berubah", async ({ page }) => {
    await page.goto("/belajar/menggabungkan-tabel/alias");
    const play = page.getByRole("region", { name: "Nyalakan tabelnya satu per satu" });
    const rows = play.getByRole("table", { name: "Hasil" }).getByRole("row");
    const toggle = (name: string) => play.getByRole("button", { name: new RegExp(`JOIN ${name}`) });
    const height = (await play.boundingBox())!.height;
    await expect(rows).toHaveCount(9);
    // Menu menunggu item_pesanan, karena kuncinya ada di sana.
    await expect(toggle("menu")).toHaveAttribute("aria-disabled", "true");
    await toggle("menu").click({ force: true });
    await expect(toggle("menu")).toHaveAttribute("aria-pressed", "false");
    await toggle("item_pesanan").click();
    await expect(rows).toHaveCount(12);
    await toggle("menu").click();
    await expect(rows).toHaveCount(12);
    await expect(play.getByRole("status")).toContainText("Tetap sebelas.");
    await toggle("pelanggan").click();
    await expect(rows).toHaveCount(10);
    await expect(rows.nth(1)).toHaveText("Bima1222Matcha");
    await expect(play.getByRole("status")).toContainText("Pesanan 3 dan 7 tidak punya nama pelanggan.");
    // Mematikan item_pesanan ikut mematikan menu.
    await toggle("item_pesanan").click();
    await expect(toggle("menu")).toHaveAttribute("aria-pressed", "false");
    await expect(rows).toHaveCount(7);
    expect((await play.boundingBox())!.height).toBe(height);
  });

  test("3.3, gabungkan syaratnya: baris berpindah antara yang ikut dan yang terbuang", async ({ page }) => {
    await page.goto("/belajar/menyaring-baris/and-or-not");
    const play = page.getByRole("region", { name: "Gabungkan syaratnya, lihat siapa yang ikut" });
    const joining = play.locator("[data-joins=true]");
    await expect(joining).toHaveText([/^Americano/, /^Es Kopi Hitam/]);
    await play.getByRole("button", { name: /^NOT/ }).click();
    await expect(joining).toHaveCount(8);
    await play.getByRole("button", { name: /^OR/ }).click();
    await expect(joining).toHaveText([/^Matcha/, /^Croissant/]);
    await expect(play.getByRole("status")).toContainText("WHERE NOT (kategori = 'kopi' OR harga < 20000)");
    await play.getByRole("button", { name: /^NOT/ }).click();
    await expect(joining).toHaveCount(8);

    // Yang ikut berdiri di atas yang terbuang, dan tidak ada yang bertumpuk.
    const boxes = await play.getByRole("listitem").evaluateAll((items) => items.map((item) => {
      const { left, top, bottom } = item.getBoundingClientRect();
      return { at: `${Math.round(left)},${Math.round(top)}`, top, bottom, joins: (item as HTMLElement).dataset.joins === "true" };
    }));
    expect(new Set(boxes.map((box) => box.at)).size).toBe(10);
    expect(Math.max(...boxes.filter((box) => box.joins).map((box) => box.bottom))).toBeLessThan(Math.min(...boxes.filter((box) => !box.joins).map((box) => box.top)));
  });

  test("3.4, geser batasnya: kedua batas ikut, dan batas terbalik tidak memilih siapa pun", async ({ page }) => {
    await page.goto("/belajar/menyaring-baris/between-in");
    const play = page.getByRole("region", { name: "Geser batasnya, lihat siapa yang menyala" });
    const joining = play.locator("[data-joins=true]");
    await expect(joining).toHaveText([/^Americano/, /^Teh Susu/, /^Es Kopi Hitam/, /^Roti Bakar/, /^Kopi Susu/]);
    await play.getByRole("button", { name: "Kurangi batas kedua" }).click();
    await expect(joining).toHaveCount(4);
    await expect(play.getByRole("status")).toContainText("BETWEEN 15000 AND 19000");

    const first = play.getByRole("slider", { name: "Batas pertama, geser" });
    await first.focus();
    await page.keyboard.press("ArrowRight");
    await expect(first).toHaveAttribute("aria-valuetext", "16.000");
    await expect(joining).toHaveText([/^Teh Susu/, /^Es Kopi Hitam/, /^Roti Bakar/]);
    await page.keyboard.press("Home");
    await expect(play.getByRole("button", { name: "Kurangi batas pertama" })).toHaveAttribute("aria-disabled", "true");
    await play.getByRole("button", { name: "Kurangi batas pertama" }).press("Enter");
    await expect(first).toHaveAttribute("aria-valuetext", "10.000");

    await play.getByRole("button", { name: "Tukar kedua batasnya" }).click();
    await expect(joining).toHaveCount(0);
    await expect(play.getByRole("status")).toContainText("BETWEEN 19000 AND 10000");
    await expect(play.getByRole("status")).toContainText("jadi nol baris");
  });

  test("3.4, kedua bulatan bisa ditarik, juga setelah bertemu", async ({ page }) => {
    await page.goto("/belajar/menyaring-baris/between-in");
    const play = page.getByRole("region", { name: "Geser batasnya, lihat siapa yang menyala" });
    const [first, second] = [play.getByRole("slider", { name: "Batas pertama, geser" }), play.getByRole("slider", { name: "Batas kedua, geser" })];
    const drag = async (from: number, to: number) => {
      await first.scrollIntoViewIfNeeded();
      const { x, y, width, height } = (await first.boundingBox())!;
      const at = (value: number) => x + 17 + ((value - 10000) / 20000) * (width - 34);
      await page.mouse.move(at(from), y + height / 2);
      await page.mouse.down();
      await page.mouse.move(at(to), y + height / 2, { steps: 5 });
      await page.mouse.up();
    };
    await drag(15000, 20000);
    await expect(first).toHaveValue("20000");
    await drag(20000, 25000);
    await expect(second).toHaveValue("25000");
    await drag(20000, 12000);
    await expect(first).toHaveValue("12000");
  });

  test("3.5, susun polanya: kata yang ditemukan ditandai, letaknya menentukan siapa yang ikut", async ({ page }) => {
    await page.goto("/belajar/menyaring-baris/like");
    const play = page.getByRole("region", { name: "Susun polanya, lihat nama yang cocok" });
    const joining = play.locator("[data-joins=true]");
    await expect(joining).toHaveText([/^Kopi Susu/, /^Kopi Susu Gula Aren/]);
    await expect(play.locator("mark")).toHaveCount(4);
    await play.getByRole("button", { name: "di mana saja" }).click();
    await expect(joining).toHaveCount(4);
    await play.getByRole("button", { name: "di akhir" }).click();
    await expect(joining).toHaveText([/^Donat Kopi/]);
    await play.getByRole("button", { name: "Teh", exact: true }).click();
    await expect(joining).toHaveCount(0);
    await expect(play.getByRole("status")).toContainText("LIKE '%Teh'");
    await expect(play.getByRole("status")).toContainText("Tidak ada nama yang diakhiri Teh.");
    await expect(play.getByRole("listitem").filter({ hasText: "Teh Melati" })).toContainText("bukan di akhir");
  });

  test("3.6, tanya kotanya: yang NULL tidak bisa menjawab, kecuali ditanya dengan IS NULL", async ({ page }) => {
    await page.goto("/belajar/menyaring-baris/null");
    const play = page.getByRole("region", { name: "Tanya kotanya, lihat siapa yang bisa menjawab" });
    const joining = play.locator("[data-joins=true]");
    const unknown = play.getByRole("listitem").filter({ hasText: "tidak diketahui" });
    await expect(joining).toHaveText([/^Citra/, /^Eka/, /^Dimaz/]);
    await expect(unknown).toHaveText([/^Dimas NULL/, /^Fitri NULL/]);
    await play.getByRole("button", { name: "= 'Sleman'", exact: true }).click();
    await expect(joining).toHaveCount(3);
    await expect(unknown).toHaveCount(2);
    await play.getByRole("button", { name: "= NULL", exact: true }).click();
    await expect(joining).toHaveCount(0);
    await expect(unknown).toHaveCount(8);
    await play.getByRole("button", { name: "IS NULL", exact: true }).click();
    await expect(joining).toHaveText([/^Dimas NULL/, /^Fitri NULL/]);
    await expect(unknown).toHaveCount(0);
    await expect(play.getByRole("status")).toContainText("WHERE kota IS NULL");
  });

  for (const [id, title] of [["3.7", "Enam pertanyaan dari pemilik kedai"], ["5.6", "Enam pertanyaan tentang minggu ini"]] as const)
  for (const [width, height] of [[1280, 600], [1366, 650], [1920, 950], [1920, 1080], [390, 844]] as const) {
    test(`${id}, halaman pembuka dan catatan kata di ${width} × ${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(lessonPath(addressOf(id)));
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
      const size = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight] as const);
      expect(size[0]).toBe(width);
      if (width > 900) expect(size[1]).toBe(height);
      const table = await page.getByRole("table").innerText();
      await page.getByRole("link", { name: "Kerjakan Soal 1" }).click();

      const opener = page.getByRole("button", { name: "Catatan kata" });
      const note = page.getByRole("dialog", { name: "Catatan kata" });
      await opener.click();
      await expect(note).toBeInViewport({ ratio: 1 });
      expect(await note.getByRole("table").innerText()).toBe(table);
      expect(await note.evaluate((item) => [item.scrollWidth - item.clientWidth, item.scrollHeight - item.clientHeight])).toEqual([0, 0]);
      await page.keyboard.press("Escape");
      await expect(note).toBeHidden();
      await expect(opener).toBeFocused();
      await opener.press("Enter");
      await note.getByRole("button", { name: "Tutup" }).click();
      await expect(note).toBeHidden();
      await opener.click();
      await page.mouse.click(5, height - 5);
      await expect(note).toBeHidden();
    });
  }

  for (const lesson of ["3.1", "3.2", "3.3", "3.4", "3.5", "3.6", "5.1", "5.2", "5.3", "5.4", "5.5", "6.1", "6.2"]) {
    for (const [width, height] of [[1280, 600], [1366, 650], [1536, 730], [1920, 950], [1920, 1080]] as const) {
      test(`${lesson}, tiap bagian muat satu layar di ${width} × ${height}`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await page.goto(lessonPath(addressOf(lesson)));
        const sectionHeights = () => page.evaluate(() => [...document.querySelectorAll("section")].map((section) => section.getBoundingClientRect().height));
        for (const button of await page.getByRole("group", { name: "Langkah query" }).getByRole("button", { name: /^(FROM|JOIN( \w)?|WHERE|GROUP BY|HAVING|Hitung|SELECT|ORDER BY)$/ }).all()) {
          await button.click();
          const { sky, hidden } = await page.evaluate(() => {
            const stage = document.querySelector<HTMLElement>("[role=table]")!;
            return {
              sky: document.querySelector("[class*=sky]")!.getBoundingClientRect().height,
              hidden: stage.offsetHeight - stage.parentElement!.clientHeight,
            };
          });
          expect.soft(sky).toBe(height);
          expect.soft(hidden).toBeLessThanOrEqual(0);
        }
        const before = await sectionHeights();
        expect(before).toHaveLength(6);
        expect.soft(Math.max(...before)).toBeLessThanOrEqual(height);
        // Mengganti aturan tidak menggeser bagian di bawahnya.
        for (const rule of await page.getByRole("region", { name: "Aturan menulisnya" }).getByRole("button").all()) {
          await rule.click();
          expect.soft(await sectionHeights()).toEqual(before);
        }
      });
    }

    test(`${lesson}, di ponsel 390 px tidak ada yang keluar layar`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(lessonPath(addressOf(lesson)));
      for (const rule of await page.getByRole("region", { name: "Aturan menulisnya" }).getByRole("button").all()) {
        await rule.click();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
        await expect(rule).toBeInViewport();
      }
    });
  }

  test("ganti tandanya di ponsel: tiga baris, yang tepat di batas ada di tengah", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(url);
    await expect(page.locator("[data-joins]").filter({ visible: true })).toHaveText([/^15\.000/, /^20\.000/, /^25\.000/]);
  });
});
