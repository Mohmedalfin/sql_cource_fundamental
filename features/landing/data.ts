/** Isi landing page, diambil dari data kedai dan Trace tersimpan. Hanya dipakai di server. */
import { totalDobel } from "@/content/demos/total-dobel";
import { savedTables } from "@/content/saved";
import { rowColors, type RowColor } from "@/components/iso/colors";

export type MenuRow = { name: string; price: number; color: string };
export type JoinedRow = { customer: string; item: string; total: number; copy: boolean };

const tables = savedTables("kedai-senja");

/** Isi satu tabel, dengan nama kolom sebagai kunci. */
function records(name: string): Record<string, string | null>[] {
  const table = tables.find((item) => item.name === name)!;
  return table.rows.map((row) => Object.fromEntries(table.columns.map((column, index) => [column.name, row[index]!])));
}

const menuColors: Record<string, RowColor> = {
  "Kopi Susu": "orange",
  Matcha: "green",
  Croissant: "yellow",
  Americano: "purple",
  "Teh Melati": "pink",
};

export const landingMenu: MenuRow[] = records("menu")
  .filter((row) => row.nama! in menuColors)
  .map((row) => ({ name: row.nama!, price: Number(row.harga), color: rowColors[menuColors[row.nama!]!] }));

const CITY = "Sleman";

function readDoubleTotal() {
  const { steps, result } = totalDobel.trace;
  const menu = new Map(records("menu").map((row) => [row.id, row.nama!]));
  const seen = new Set<unknown>();
  const rows: JoinedRow[] = steps
    .find((step) => step.kind === "group")!
    .rowsIn.filter((row) => row.cells["p.kota"] === CITY)
    .map(({ cells }) => {
      const copy = seen.has(cells["o.id"]);
      seen.add(cells["o.id"]);
      return {
        customer: String(cells["p.nama"]),
        item: menu.get(String(cells["i.menu_id"]))!,
        total: Number(cells["o.total"]),
        copy,
      };
    });
  const add = (list: JoinedRow[]) => list.reduce((sum, row) => sum + row.total, 0);
  return {
    rows,
    /** Jumlah berjalan setelah 0, 1, 2, ... baris. */
    sums: [0, ...rows.map((_, index) => add(rows.slice(0, index + 1)))],
    /** Angka di laporan, dari hasil query di Trace. */
    reported: Number(result.rows.find((row) => row[0] === CITY)![result.columns.indexOf("penjualan")]),
    /** Angka sebenarnya: tiap pesanan dihitung sekali. */
    actual: add(rows.filter((row) => !row.copy)),
  };
}

export const doubleTotal = readDoubleTotal();
export type DoubleTotalData = typeof doubleTotal;
