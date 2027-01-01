import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestEngine, type TestEngine } from "./setup";

let engine: TestEngine;
beforeAll(async () => { engine = await createTestEngine(); });
afterAll(async () => { await engine.close(); });

describe("JOIN", () => {
  it("memperlihatkan pesanan #1 menjadi tiga baris", async () => {
    const sql =
      "SELECT o.id, o.total FROM pesanan o JOIN item_pesanan i ON i.pesanan_id = o.id WHERE i.jumlah > 0";
    const trace = await engine.trace(sql);

    expect(trace.coverage).toBe("full");
    expect(trace.steps.map((step) => step.kind)).toEqual(["scan", "scan", "join", "filter", "project"]);
    expect(trace.steps.slice(0, 3).map((step) => sql.slice(...step.sqlRange))).toEqual([
      "FROM pesanan o",
      "item_pesanan i",
      "JOIN item_pesanan i ON i.pesanan_id = o.id",
    ]);

    const join = trace.steps[2]!;
    expect(join.stats).toEqual({ rowsIn: 9, rowsOut: 6 });
    const fromOrderOne = join.rowsOut.filter((row) => row.cells["o.id"] === "1");
    expect(fromOrderOne.map((row) => row.key)).toEqual([
      "o:(0,1)|i:(0,1)",
      "o:(0,1)|i:(0,2)",
      "o:(0,1)|i:(0,3)",
    ]);
    expect(fromOrderOne[0]!.sources).toEqual([
      { table: "pesanan", rid: "(0,1)" },
      { table: "item_pesanan", rid: "(0,1)" },
    ]);
    expect(fromOrderOne[0]!.cells["o.total"]).toBe("75000");
  });

  it("membuang baris tanpa pasangan pada INNER JOIN", async () => {
    const trace = await engine.trace(
      "SELECT p.nama FROM pelanggan p INNER JOIN pesanan o ON o.pelanggan_id = p.id",
    );

    expect(trace.coverage).toBe("full");
    expect(trace.steps[2]!.dropped).toEqual([
      { key: "p:(0,4)", reason: "no_match" },
      { key: "p:(0,5)", reason: "no_match" },
    ]);
  });

  it("mempertahankan baris kiri pada LEFT JOIN dengan sel NULL", async () => {
    const sql =
      "SELECT p.nama, o.total FROM pelanggan p LEFT OUTER JOIN pesanan o ON o.pelanggan_id = p.id";
    const trace = await engine.trace(sql);

    expect(trace.coverage).toBe("full");
    const join = trace.steps[2]!;
    expect(sql.slice(...join.sqlRange)).toBe("LEFT OUTER JOIN pesanan o ON o.pelanggan_id = p.id");
    expect(join.dropped).toEqual([]);
    expect(join.rowsOut).toHaveLength(5);
    const dimas = join.rowsOut.find((row) => row.cells["p.nama"] === "Dimas")!;
    expect(dimas.key).toBe("p:(0,4)");
    expect(dimas.cells["o.total"]).toBeNull();
    expect(dimas.sources).toEqual([{ table: "pelanggan", rid: "(0,4)" }]);
  });

  it("menggabungkan empat tabel, satu langkah per JOIN", async () => {
    const trace = await engine.trace(`
      SELECT p.kota, m.nama, i.jumlah
      FROM pesanan o
      JOIN pelanggan p ON p.id = o.pelanggan_id
      JOIN item_pesanan i ON i.pesanan_id = o.id
      JOIN menu m ON m.id = i.menu_id`);

    expect(trace.coverage).toBe("full");
    expect(trace.steps.map((step) => step.kind)).toEqual([
      "scan", "scan", "join", "scan", "join", "scan", "join", "project",
    ]);
    expect(trace.steps.filter((step) => step.kind === "join").map((step) => step.rowsOut.length)).toEqual([3, 6, 6]);
  });

  it("menyorot seluruh FROM, bukan tabel yang salah, kalau JOIN diberi kurung", async () => {
    const sql =
      "SELECT m.nama FROM (menu m JOIN item_pesanan i ON i.menu_id = m.id) JOIN pesanan o ON o.id = i.pesanan_id";
    const trace = await engine.trace(sql);

    expect(trace.coverage).toBe("full");
    const from = sql.slice(sql.indexOf("FROM"));
    expect(trace.steps.slice(0, -1).map((step) => sql.slice(...step.sqlRange))).toEqual(Array(5).fill(from));
  });

  it("membedakan dua salinan tabel pada self join", async () => {
    const trace = await engine.trace(
      "SELECT a.nama, b.nama FROM pelanggan a JOIN pelanggan b ON a.kota = b.kota AND a.id < b.id",
    );

    expect(trace.coverage).toBe("full");
    expect(trace.steps[2]!.rowsOut.map((row) => row.key)).toEqual(["a:(0,1)|b:(0,2)"]);
    expect(Object.values(trace.steps.at(-1)!.rowsOut[0]!.cells)).toEqual(["Ayu", "Bima"]);
  });
});

describe("RIGHT, FULL, dan CROSS JOIN", () => {
  const joinOf = async (sql: string) => {
    const trace = await engine.trace(sql);
    expect(trace.unsupported).toBeUndefined();
    return trace.steps.filter((step) => step.kind === "join").at(-1)!;
  };

  it("RIGHT JOIN menjaga baris kanan, dan membuang baris kiri tanpa pasangan", async () => {
    const sql = "SELECT i.id, m.nama FROM item_pesanan i RIGHT OUTER JOIN menu m ON m.id = i.menu_id AND m.kategori <> 'makanan'";
    const join = await joinOf(sql);

    expect(sql.slice(...join.sqlRange)).toBe("RIGHT OUTER JOIN menu m ON m.id = i.menu_id AND m.kategori <> 'makanan'");
    expect(join.dropped).toEqual([{ key: "i:(0,3)", reason: "no_match" }]);
    expect(join.rowsOut).toHaveLength(8);
    const croissant = join.rowsOut.find((row) => row.cells["m.nama"] === "Croissant")!;
    expect(croissant.key).toBe("m:(0,3)");
    expect(croissant.sources).toEqual([{ table: "menu", rid: "(0,3)" }]);
    expect(croissant.cells).toEqual({
      "i.id": null, "i.pesanan_id": null, "i.menu_id": null, "i.jumlah": null,
      "m.id": "3", "m.nama": "Croissant", "m.kategori": "makanan", "m.harga": "25000",
    });
  });

  it("FULL JOIN menjaga kedua sisi, jadi tidak ada yang terbuang", async () => {
    const join = await joinOf("SELECT p.nama, o.id FROM pelanggan p FULL JOIN pesanan o ON o.id = p.id + 1");

    expect(join.dropped).toEqual([]);
    expect(join.rowsOut.map((row) => row.key).sort()).toEqual([
      "o:(0,1)", "p:(0,1)|o:(0,2)", "p:(0,2)|o:(0,3)", "p:(0,3)", "p:(0,4)", "p:(0,5)",
    ]);
  });

  it("baris yang kirinya kosong tetap bisa dipasangkan di JOIN berikutnya", async () => {
    const join = await joinOf(`
      SELECT p.nama, o.id, i.id FROM pelanggan p
      RIGHT JOIN pesanan o ON o.pelanggan_id = p.id AND p.kota = 'Sleman'
      JOIN item_pesanan i ON i.pesanan_id = o.id`);

    const last = join.rowsOut.find((row) => row.cells["i.id"] === "6")!;
    expect(last.key).toBe("o:(0,3)|i:(0,6)");
    expect(last.cells).toMatchObject({ "p.nama": null, "o.id": "3", "i.menu_id": "4" });
  });

  it("CROSS JOIN memasangkan setiap baris dengan setiap baris", async () => {
    const sql = "SELECT p.nama, o.id FROM pelanggan p CROSS JOIN pesanan o WHERE o.id = 1";
    const join = await joinOf(sql);

    expect(sql.slice(...join.sqlRange)).toBe("CROSS JOIN pesanan o");
    expect(join.rowsOut).toHaveLength(15);
    expect(join.dropped).toEqual([]);
  });

  it("dua tabel yang dipisah koma dibaca sebagai CROSS JOIN", async () => {
    const sql = "SELECT p.nama, o.id FROM pelanggan p, pesanan o WHERE o.pelanggan_id = p.id";
    const trace = await engine.trace(sql);

    expect(trace.steps.map((step) => step.kind)).toEqual(["scan", "scan", "join", "filter", "project"]);
    expect(trace.steps.slice(0, 3).map((step) => sql.slice(...step.sqlRange))).toEqual(["FROM pelanggan p", "pesanan o", ", pesanan o"]);
    expect(trace.steps.map((step) => step.rowsOut.length)).toEqual([5, 3, 15, 3, 3]);
    expect(trace.steps[2]!.join).toEqual({ kind: "cross", keys: [] });
  });

  it("menyorot tiap tabel dengan tepat kalau CROSS JOIN diikuti JOIN lain", async () => {
    const sql = "SELECT 1 FROM pesanan o CROSS JOIN menu m LEFT JOIN item_pesanan i ON i.menu_id = m.id AND i.pesanan_id = o.id";
    const trace = await engine.trace(sql);

    expect(trace.steps.slice(0, 5).map((step) => sql.slice(...step.sqlRange))).toEqual([
      "FROM pesanan o", "menu m", "CROSS JOIN menu m", "item_pesanan i", "LEFT JOIN item_pesanan i ON i.menu_id = m.id AND i.pesanan_id = o.id",
    ]);
  });

  it("tabel yang kosong tetap bisa digabungkan", async () => {
    await engine.db.exec("CREATE TABLE ukuran (id integer, nama text)");
    try {
      expect((await joinOf("SELECT m.nama FROM menu m CROSS JOIN ukuran u")).rowsOut).toEqual([]);
      const full = await joinOf("SELECT m.nama, u.nama FROM ukuran u FULL JOIN menu m ON m.id = u.id");
      expect(full.rowsOut).toHaveLength(6);
      expect(full.rowsOut.map((row) => row.cells["u.nama"])).toEqual(Array(6).fill(null));
    } finally {
      await engine.db.exec("DROP TABLE ukuran");
    }
  });
});

describe("jenis JOIN dan kunci di ON", () => {
  const onOrder = { left: "p.id", right: "o.pelanggan_id" };

  it.each([
    ["JOIN pesanan o ON o.pelanggan_id = p.id", "inner", [onOrder]],
    ["INNER JOIN pesanan o ON p.id = o.pelanggan_id", "inner", [onOrder]],
    ["LEFT JOIN pesanan o ON pelanggan_id = p.id AND o.total > 35000", "left", [onOrder]],
    ["RIGHT JOIN pesanan o ON o.pelanggan_id = p.id", "right", [onOrder]],
    ["FULL OUTER JOIN pesanan o ON o.pelanggan_id = p.id", "full", [onOrder]],
    ["CROSS JOIN pesanan o", "cross", []],
    ["JOIN pesanan o ON true", "inner", []],
    ["JOIN pesanan o ON o.total > 35000 AND o.id = 2", "inner", []],
    ["JOIN pesanan o ON o.pelanggan_id = p.id OR o.id = p.id", "inner", []],
    ["JOIN pesanan o ON o.pelanggan_id = p.id AND o.id = p.id", "inner", [onOrder, { left: "p.id", right: "o.id" }]],
  ])("%s", async (join, kind, keys) => {
    const trace = await engine.trace(`SELECT p.nama, o.total FROM pelanggan p ${join}`);

    expect(trace.steps[2]!.join).toEqual({ kind, keys });
  });

  it("JOIN berikutnya menunjuk tabel mana pun yang sudah digabungkan", async () => {
    const trace = await engine.trace("SELECT 1 FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id JOIN item_pesanan i ON i.pesanan_id = o.id AND p.id = o.pelanggan_id");

    expect(trace.steps[4]!.join!.keys).toEqual([{ left: "o.id", right: "i.pesanan_id" }]);
    expect(trace.steps.filter((step) => step.join).length).toBe(2);
  });
});
