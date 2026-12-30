import { beforeEach, describe, expect, it, vi } from "vitest";
import { createProgress, nextStep, readProgress, resumeStep, solvedOf } from "@/features/progress/progress";

/** Penyimpanan tiruan seperti localStorage. */
function fakeStorage(text: string | null = null) {
  let saved = text;
  return { getItem: () => saved, setItem: (_: string, value: string) => { saved = value; }, read: () => JSON.parse(saved ?? "null") };
}

describe("menyimpan kemajuan", () => {
  let storage = fakeStorage();
  beforeEach(() => { storage = fakeStorage(); });

  it("query terakhir dan soal yang benar kembali saat halaman dibuka lagi", () => {
    const first = createProgress(() => storage);
    first.saveQuery("menyaring-baris/where", 1, "SELECT 1");
    first.markSolved("menyaring-baris/where", 1);
    first.saveQuery("menyaring-baris/where", 2, "SELECT 2");

    const later = createProgress(() => storage).lesson("menyaring-baris/where");
    expect(later).toEqual({ 1: { sql: "SELECT 1", solved: true }, 2: { sql: "SELECT 2" } });
    expect(solvedOf(later)).toEqual([1]);
  });

  it("Ulang dari awal menghapus query-nya, bukan tanda benarnya", () => {
    const progress = createProgress(() => storage);
    progress.saveQuery("menyaring-baris/where", 1, "SELECT 1");
    progress.markSolved("menyaring-baris/where", 1);
    progress.saveQuery("menyaring-baris/where", 1, null);
    expect(progress.lesson("menyaring-baris/where")).toEqual({ 1: { solved: true } });
  });

  it("tidak menimpa kemajuan dari tab lain", () => {
    const [here, there] = [createProgress(() => storage), createProgress(() => storage)];
    here.lesson("menyaring-baris/where");
    there.markSolved("menyaring-baris/where", 2);
    here.saveQuery("menyaring-baris/where", 1, "SELECT 1");
    expect(storage.read()).toEqual({ "menyaring-baris/where": { 1: { sql: "SELECT 1" }, 2: { solved: true } } });
  });

  it("memberi tahu pendengarnya, dan isinya sama selama tidak berubah", () => {
    const progress = createProgress(() => storage);
    const listener = vi.fn();
    const stop = progress.subscribe(listener);
    const before = progress.lesson("menyaring-baris/where");
    expect(progress.lesson("menyaring-baris/where")).toBe(before);
    progress.markSolved("menyaring-baris/where", 1);
    progress.markSolved("menyaring-baris/where", 1);
    expect(listener).toHaveBeenCalledTimes(1);
    stop();
    progress.markSolved("menyaring-baris/where", 2);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("tetap jalan saat browser menolak menyimpan", () => {
    const progress = createProgress(() => { throw new Error("SecurityError"); });
    progress.markSolved("menyaring-baris/where", 1);
    expect(solvedOf(progress.lesson("menyaring-baris/where"))).toEqual([1]);
  });
});

it.each([
  ["kosong", null, {}],
  ["rusak", "{", {}],
  ["bentuk lain", "[1]", {}],
  ["sebagian salah", '{"menyaring-baris/where":{"1":{"sql":5,"solved":true},"2":7,"x":{"solved":true}},"meringkas-penjualan/group-by":null}', { "menyaring-baris/where": { 1: { solved: true } } }],
])("isi penyimpanan %s", (_, text, expected) => {
  expect(readProgress(text)).toEqual(expected);
});

it("kemajuan yang tersimpan dengan nomor pelajaran pindah ke alamatnya", () => {
  const old = { "3.2": { 1: { sql: "SELECT 1", solved: true }, 2: { sql: "SELECT 2" } }, "5.6": { 1: { solved: true } } };
  expect(readProgress(JSON.stringify(old))).toEqual({ "menyaring-baris/where": old["3.2"], "meringkas-penjualan/tantangan-akhir": old["5.6"] });
  // Yang sudah tersimpan dengan alamat lebih baru, jadi query-nya yang dipakai.
  const both = { "menyaring-baris/where": { 1: { sql: "SELECT 9" } }, "3.2": old["3.2"] };
  expect(readProgress(JSON.stringify(both))).toEqual({ "menyaring-baris/where": { 1: { sql: "SELECT 9", solved: true }, 2: { sql: "SELECT 2" } } });
});

it.each([
  [1, [1], 2],
  [2, [2], 3],
  [4, [1, 2, 3, 4], "selesai"],
  [4, [1, 4], 2],
  [4, [2, 3, 4], 1],
  [2, [1, 2, 3, 4], 3],
] as const)("setelah soal %s benar, dengan %j sudah benar, lanjut ke %s", (current, solved, expected) => {
  expect(nextStep(current, [...solved], 4)).toBe(expected);
});

it.each([
  ["belum disentuh", {}, 0],
  ["baru menulis query", { 1: { sql: "SELECT" } }, 1],
  ["sebagian benar", { 1: { solved: true }, 2: { solved: true }, 4: { solved: true } }, 3],
  ["semua benar", { 1: { solved: true }, 2: { solved: true }, 3: { solved: true }, 4: { solved: true } }, "selesai"],
] as const)("pelajaran yang %s dilanjutkan dari %3$s", (_, lesson, expected) => {
  expect(resumeStep(lesson, 4)).toBe(expected);
});
