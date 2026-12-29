import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

const app = join(import.meta.dirname, "../../app");
/** Satu-satunya tempat menulis kode warna. globals.css milik /contoh dan /coba yang masih gaya lama. */
const homes = ["_ui/brand.css", "_iso/colors.ts", "globals.css"];
const files = readdirSync(app, { recursive: true, encoding: "utf8" })
  .map((name) => name.replaceAll("\\", "/"))
  .filter((name) => /\.(css|tsx?)$/.test(name) && !/^(contoh|coba)\//.test(name));
const read = (name: string) => readFileSync(join(app, name), "utf8");

const code = /(?<!href=")(?<!href="\/)#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|\b(?:rgb|hsl|oklch)a?\(/gi;

describe("warna", () => {
  test.each(files.filter((name) => !homes.includes(name)))("%s tidak menulis kode warna sendiri", (name) => {
    expect(read(name).match(code) ?? []).toEqual([]);
  });

  test("setiap nama warna yang dipakai ada di brand.css, dan sebaliknya", () => {
    const names = /--(?:brand|sky|world)-[\w-]+/g;
    const defined = new Set([...read("_ui/brand.css").matchAll(/^\s*(--(?:brand|sky|world)-[\w-]+):/gm)].map((match) => match[1]!));
    const used = new Set(files.flatMap((name) => read(name).replace(/^\s*--(?:brand|sky|world)-[\w-]+:/gm, "").match(names) ?? []));
    expect([...used].filter((name) => !defined.has(name))).toEqual([]);
    expect([...defined].filter((name) => !used.has(name))).toEqual([]);
  });
});
