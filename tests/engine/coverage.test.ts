import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestEngine, type TestEngine } from "./setup";
import { buildTrace } from "@/engine/trace/build";
import type { Database } from "@/engine/database";

let engine: TestEngine;
beforeAll(async () => {
  engine = await createTestEngine();
  await engine.db.exec(`
    CREATE TABLE angka (n integer);
    INSERT INTO angka SELECT generate_series(1, 51);
    CREATE VIEW menu_kopi AS SELECT * FROM menu WHERE kategori = 'kopi';
    CREATE FUNCTION dobel(x integer) RETURNS integer LANGUAGE sql IMMUTABLE AS 'SELECT x * 2';
  `);
});
afterAll(async () => { await engine.close(); });

describe("di luar cakupan: hasil saja", () => {
  it.each<[string, RegExp]>([
    ["SELECT count(*) FROM pelanggan HAVING count(*) > 1", /HAVING tanpa GROUP BY/],
    ["SELECT DISTINCT kota FROM pelanggan", /DISTINCT/],
    ["WITH k AS (SELECT * FROM menu) SELECT * FROM k", /CTE/],
    ["SELECT * FROM pelanggan WHERE id IN (SELECT pelanggan_id FROM pesanan)", /[Ss]ubquery/],
    ["SELECT * FROM (SELECT nama FROM menu) t", /FROM/],
    ["SELECT nama FROM menu UNION SELECT nama FROM pelanggan", /UNION/],
    ["SELECT nama, rank() OVER (ORDER BY harga) FROM menu", /[Ww]indow/],
    ["SELECT * FROM pesanan NATURAL JOIN menu", /NATURAL/],
    ["SELECT * FROM (pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id) j", /alias/],
    ["SELECT * FROM pesanan o, pelanggan p JOIN item_pesanan i ON i.id = p.id", /FROM/],
    ["SELECT * FROM item_pesanan JOIN pesanan USING (id)", /USING/],
    ["SELECT kategori, count(*) FROM menu GROUP BY ROLLUP (kategori)", /ROLLUP/],
    ["SELECT nama, random() FROM menu", /acak/],
    ["SELECT nama, now() FROM menu", /waktu/],
    ["SELECT nama FROM menu WHERE current_date > '2000-01-01'", /waktu/],
    ["SELECT dobel(harga) FROM menu", /buatan sendiri/],
    ["SELECT generate_series(1, 2) FROM menu", /banyak baris/],
    ["SELECT * FROM menu_kopi", /tabel biasa/],
    ["SELECT * FROM angka", /50 baris/],
    ["SELECT * FROM menu a JOIN menu b ON true JOIN menu c ON true", /50 baris/],
    ["SELECT * FROM menu a, menu b, menu c", /50 baris/],
    ["SELECT 1 FROM menu a JOIN menu b ON a.id=b.id JOIN menu c ON c.id=a.id JOIN menu d ON d.id=a.id JOIN menu e ON e.id=a.id", /4 tabel/],
    ["SELECT nama FROM menu ORDER BY harga FETCH FIRST 1 ROW WITH TIES", /TIES/],
    ["SELECT 1 + 1", /tabel/],
    ["VALUES (1), (2)", /VALUES/],
  ])("%s", async (sql, reason) => {
    const trace = await engine.trace(sql);

    expect(trace.coverage).toBe("result_only");
    expect(trace.steps).toEqual([]);
    expect(trace.unsupported).toMatch(reason);
    expect(trace.result.columns.length).toBeGreaterThan(0);
  });

  it("tepat 50 baris masih dianimasikan", async () => {
    const trace = await engine.trace("SELECT * FROM angka WHERE n > 0 LIMIT 1");
    expect(trace.coverage).toBe("result_only");

    await engine.db.exec("DELETE FROM angka WHERE n = 51");
    expect((await engine.trace("SELECT * FROM angka")).coverage).toBe("full");
  });
});

describe("perintah selain satu SELECT", () => {
  it("menjalankan perintah tulis sekali dan perubahannya tetap ada", async () => {
    const trace = await engine.trace("INSERT INTO pelanggan VALUES (6, 'Fajar', 'Sleman') RETURNING nama");

    expect(trace.coverage).toBe("result_only");
    expect(trace.result.rows).toEqual([["Fajar"]]);
    expect((await engine.trace("SELECT nama FROM pelanggan WHERE id = 6")).result.rows).toEqual([["Fajar"]]);
  });

  it("tidak mengganggu transaksi milik user", async () => {
    await engine.trace("BEGIN");
    await engine.trace("DELETE FROM item_pesanan");
    expect((await engine.trace("SELECT * FROM item_pesanan")).result.rows).toEqual([]);
    await engine.trace("ROLLBACK");

    expect((await engine.trace("SELECT * FROM item_pesanan")).result.rows).toHaveLength(6);
  });

  it("menampilkan hasil perintah terakhir kalau ada beberapa perintah", async () => {
    const trace = await engine.trace("SELECT 1; SELECT nama FROM menu WHERE id = 2;");

    expect(trace.coverage).toBe("result_only");
    expect(trace.result.rows).toEqual([["Matcha"]]);
  });

  it("menjawab query kosong tanpa error", async () => {
    const trace = await engine.trace("-- belum ada query");

    expect(trace.coverage).toBe("result_only");
    expect(trace.result).toEqual({ columns: [], rows: [] });
  });
});

describe("error dan penyimpangan", () => {
  it.each([
    ["SELECT kategori, nama FROM menu GROUP BY kategori", "42803"],
    ["SELEC nama FROM menu", "42601"],
    ["SELECT * FROM tidak_ada", "42P01"],
    ["SELECT tidak_ada FROM menu", "42703"],
    ["SELECT 1/0 FROM menu", "22012"],
  ])("meneruskan error PostgreSQL: %s", async (sql, code) => {
    await expect(engine.trace(sql)).rejects.toMatchObject({ code });
  });

  const traceWith = (db: Database, sql: string) => buildTrace(sql, { db, parser: engine.parser });

  it("menjadi result_only kalau langkah terakhir berbeda dari hasil asli", async () => {
    const sql = "SELECT nama FROM menu ORDER BY harga";
    const lying: Database = {
      ...engine.db,
      query: async (text, params) => {
        const result = await engine.db.query(text, params);
        return text === sql ? { ...result, rows: [...result.rows].reverse() } : result;
      },
    };
    const trace = await traceWith(lying, sql);

    expect(trace.coverage).toBe("result_only");
    expect(trace.steps).toEqual([]);
    expect(trace.unsupported).toMatch(/berbeda/);
  });

  it("menjadi result_only kalau query bantu gagal", async () => {
    const sql = "SELECT nama FROM menu";
    const broken: Database = {
      ...engine.db,
      query: async (text, params) => {
        if (text !== sql && !params) throw new Error("query bantu gagal");
        return engine.db.query(text, params);
      },
    };
    const trace = await traceWith(broken, sql);

    expect(trace.coverage).toBe("result_only");
    expect(trace.result.rows).toHaveLength(6);
  });
});
