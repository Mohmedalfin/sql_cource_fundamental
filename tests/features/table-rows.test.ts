import { describe, expect, test } from "vitest";
import type { Difference } from "@/engine/grade";
import { colorByGroup, groupedColumns } from "@/features/animation/grouped";
import { columnTracks, formatCell, resultRows, rowName, tableRows } from "@/features/animation/table-rows";

const menu = {
  columns: ["id", "nama", "kategori", "harga"],
  rows: [
    ["1", "Kopi Susu", "kopi", "20000"],
    ["2", "Matcha", "non-kopi", "30000"],
    ["3", "Croissant", "makanan", "25000"],
    ["4", "Americano", "kopi", "15000"],
  ],
};
const expected = {
  columns: ["nama", "harga"],
  rows: [["Kopi Susu", "20000"], ["Matcha", "30000"], ["Americano", "15000"]],
};
const same: Difference = { columns: "same", missing: [], extra: [], order: "same" };
const brief = (rows: ReturnType<typeof resultRows>) => rows.map((row) => [row.cells[0], row.color, row.state]);

describe("warna baris", () => {
  test("baris hasil memakai warna baris asalnya di tabel", () => {
    expect(tableRows(menu.rows).map((row) => row.color)).toEqual([0, 1, 2, 3]);
    expect(brief(resultRows(expected, expected, null, menu))).toEqual([
      ["Kopi Susu", 0, "normal"], ["Matcha", 1, "normal"], ["Americano", 3, "normal"],
    ]);
  });

  test("dua baris yang nilainya sama tetap memakai warnanya sendiri", () => {
    const twins = { columns: ["nama", "harga"], rows: [["Es Kopi", "18000"], ["Roti", "18000"]] };
    const prices = { columns: ["menu", "harga"], rows: twins.rows };
    expect(resultRows(prices, prices, null, twins).map((row) => row.color)).toEqual([0, 1]);
  });

  test("hasil yang bukan baris tabel, misalnya hitungan, tetap punya warna", () => {
    const totals = { columns: ["jumlah"], rows: [["6"], ["7"]] };
    expect(resultRows(totals, totals, null, menu).map((row) => row.color)).toEqual([0, 1]);
  });
});

describe("baris yang berbeda dari permintaan soal", () => {
  test("baris hilang muncul di tempat seharusnya", () => {
    const result = { columns: ["nama", "harga"], rows: [["Kopi Susu", "20000"], ["Americano", "15000"]] };
    expect(brief(resultRows(result, expected, { ...same, missing: [1] }, menu))).toEqual([
      ["Kopi Susu", 0, "normal"], ["Matcha", 1, "missing"], ["Americano", 3, "normal"],
    ]);
  });

  test("baris hilang pertama ada di atas, yang berurutan tetap berurutan", () => {
    const result = { columns: ["nama", "harga"], rows: [["Americano", "15000"]] };
    expect(brief(resultRows(result, expected, { ...same, missing: [0, 1] }, menu)).map(([name]) => name))
      .toEqual(["Kopi Susu", "Matcha", "Americano"]);
  });

  test("baris yang tidak diminta ditandai", () => {
    const result = { columns: ["nama", "harga"], rows: [...expected.rows, ["Croissant", "25000"]] };
    expect(brief(resultRows(result, expected, { ...same, extra: [3] }, menu)).at(-1)).toEqual(["Croissant", 2, "extra"]);
  });

  test("kolom terbalik: baris hilang mengikuti urutan kolom user", () => {
    const result = { columns: ["harga", "nama"], rows: [["20000", "Kopi Susu"], ["15000", "Americano"]] };
    expect(resultRows(result, expected, { ...same, columns: "reordered", missing: [1] }, menu)[1])
      .toEqual({ cells: ["30000", "Matcha"], color: 1, state: "missing" });
  });
});

test("lebar kolom mengikuti isinya: angka tetap, teks melebar", () => {
  expect(columnTracks([{ name: "id" }, { name: "nama" }, { name: "harga" }], [["1", "Kopi Susu", "20000"]])).toEqual({
    template: "2ch minmax(9ch, 9fr) 6ch",
    minimum: 17,
    tail: 6,
    numeric: [false, false, true],
  });
});

test("baris ringkasan yang isinya angka semua dibagi rata, bukan hanya kolom terakhir", () => {
  const { template } = columnTracks([{ name: "banyak" }, { name: "uang" }], [["10", "413000"]]);
  expect(template).toBe("minmax(6ch, 1fr) minmax(7ch, 1fr)");
});

test("rata-rata yang panjang ditulis dua angka di belakang koma, angka lain tetap", () => {
  expect(["46666.666666666667", "41300.0000000000000000", "1234.5", "20000"].map((value) => formatCell(value, true))).toEqual(["46.666,67", "41.300", "1.234,5", "20.000"]);
  expect(formatCell("15.000", false)).toBe("15.000");
});

describe("hasil GROUP BY", () => {
  const orders = { columns: ["id", "tanggal", "bayar"], rows: [["9", "2027-01-04", "tunai"], ["10", "2027-01-04", "qris"], ["12", "2027-01-05", null]] };

  test.each([
    ["SELECT kota, COUNT(*) FROM pelanggan GROUP BY kota", ["kota"]],
    ["SELECT p.tanggal, bayar\nFROM pesanan p\nGROUP BY p.tanggal,\n  bayar\nHAVING COUNT(*) > 1", ["tanggal", "bayar"]],
    ["SELECT tanggal FROM pesanan group by tanggal ORDER BY tanggal", ["tanggal"]],
    ["SELECT nama FROM menu", []],
  ])("%s", (sql, columns) => { expect(groupedColumns(sql)).toEqual(columns); });

  test("barisnya berwarna menurut kolom pengelompok pertamanya, dan yang hilang juga", () => {
    const summary = { columns: ["tanggal", "bayar", "n"], rows: [["2027-01-05", null, "1"], ["2027-01-04", "qris", "1"], ["2027-01-04", "tunai", "1"]] };
    const color = colorByGroup("SELECT 1 FROM pesanan GROUP BY tanggal, bayar", orders);
    const colors = resultRows({ ...summary, rows: summary.rows.slice(0, 2) }, summary, { ...same, missing: [2] }, orders, color).map((row) => row.color);
    expect(colors[1]).toBe(colors[2]);
    expect(colors[0]).not.toBe(colors[1]);
    expect(colorByGroup("SELECT nama FROM menu", orders)).toBeUndefined();
  });

  test("sebutannya memakai semua kolom pengelompoknya", () => {
    expect(rowName(["tanggal", "bayar", "n"], ["2027-01-06", null, "1"], "pesanan", ["tanggal", "bayar"])).toBe("2027-01-06 · NULL");
    expect(rowName(["pelanggan_id", "belanja"], ["1", "40000"], "pesanan", ["pelanggan_id", "bayar"])).toBe("pelanggan 1");
    expect(rowName(["id", "total"], ["9", "40000"], "pesanan")).toBe("pesanan 9");
  });
});
