import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { rowColors, INK } from "@/components/iso/colors";
import { settings } from "@/components/settings/settings";

const read = (name: string) => readFileSync(join(import.meta.dirname, "../..", name), "utf8");
const colorsOf = (palette: string) =>
  Object.fromEntries([...(read("components/brand.css").match(new RegExp(`\\[data-palette="${palette}"\\] \\{([^}]+)\\}`))?.[1] ?? "").matchAll(/(--row-\w+): (#\w{6});/g)].map((match) => [match[1]!, match[2]!]));
const light = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255).map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [low, high] = [light(a), light(b)].sort((x, y) => x - y) as [number, number];
  return (high + 0.05) / (low + 0.05);
};

describe.each(settings.palette.choices)("warna baris %s", (palette) => {
  const colors = colorsOf(palette);

  test("punya semua warna baris, dan tidak ada yang kembar", () => {
    expect(Object.keys(colors).map((name) => `var(${name})`).sort()).toEqual(Object.values(rowColors).sort());
    expect(new Set(Object.values(colors)).size).toBe(Object.keys(rowColors).length);
  });

  test("tulisan di atasnya terbaca", () => {
    for (const color of Object.values(colors)) expect(contrast(color, INK), color).toBeGreaterThan(5.5);
  });
});

test("tiap tokoh baris punya aturan yang menampilkannya", () => {
  const css = read("components/characters/characters.css");
  for (const name of settings.character.choices) {
    expect(css, name).toMatch(new RegExp(`\\[data-character="${name}"\\] \\{[^}]*--on-${name}: inline;`));
    expect(css, name).toContain(`--on-${name}: initial;`);
  }
});
