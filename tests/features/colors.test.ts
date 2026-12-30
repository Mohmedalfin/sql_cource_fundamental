import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

const root = join(import.meta.dirname, "../..");
/** Satu-satunya tempat menulis kode warna. globals.css milik /contoh dan /coba yang masih gaya lama. */
const homes = ["components/brand.css", "components/iso/colors.ts", "app/globals.css"];
const files = ["app", "features", "components"]
  .flatMap((folder) => readdirSync(join(root, folder), { recursive: true, encoding: "utf8" }).map((name) => `${folder}/${name.replaceAll("\\", "/")}`))
  .filter((name) => /\.(css|tsx?)$/.test(name) && !/^app\/(contoh|coba)\//.test(name));
const read = (name: string) => readFileSync(join(root, name), "utf8");

const code = /(?<!href=")(?<!href="\/)#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|\b(?:rgb|hsl|oklch)a?\(/gi;

describe("warna", () => {
  test.each(files.filter((name) => !homes.includes(name)))("%s tidak menulis kode warna sendiri", (name) => {
    expect(read(name).match(code) ?? []).toEqual([]);
  });

  test("setiap nama warna yang dipakai ada di brand.css, dan sebaliknya", () => {
    const names = /--(?:brand|sky|world)-[\w-]+/g;
    const defined = new Set([...read("components/brand.css").matchAll(/^\s*(--(?:brand|sky|world)-[\w-]+):/gm)].map((match) => match[1]!));
    const used = new Set(files.flatMap((name) => read(name).replace(/^\s*--(?:brand|sky|world)-[\w-]+:/gm, "").match(names) ?? []));
    expect([...used].filter((name) => !defined.has(name))).toEqual([]);
    expect([...defined].filter((name) => !used.has(name))).toEqual([]);
  });

  test("nilai malam hanya untuk nama yang ada, dan semuanya bisa berganti perlahan", () => {
    const css = read("components/brand.css");
    const [day, night] = [css.split('[data-theme="night"]')[0]!, css.split('[data-theme="night"]')[1] ?? ""];
    const names = (text: string) => [...text.matchAll(/^\s*(--(?:brand|sky|world)-[\w-]+):/gm)].map((match) => match[1]!);
    const known = new Set(names(day));
    expect(names(night).length).toBeGreaterThan(40);
    expect(names(night).filter((name) => !known.has(name))).toEqual([]);
    const smooth = [...read("components/theme.css").matchAll(/@property (--[\w-]+)/g)].map((match) => match[1]!);
    expect(smooth.sort()).toEqual(names(night).sort());
    // Chrome tidak menghitung nama seperti ini sebagai bagian dari `transition: all`. Langitnya digerakkan keyframes.
    const moving = read("components/theme.css").match(/transition-property:([^;]+);/)?.[1]!.match(/--[\w-]+/g) ?? [];
    expect([...moving, "--brand-sky"].sort()).toEqual(names(night).sort());
  });
});
