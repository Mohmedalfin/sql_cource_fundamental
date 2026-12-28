import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const files = readdirSync("engine", { recursive: true, encoding: "utf8" })
  .filter((name) => /\.tsx?$/.test(name))
  .map((name) => join("engine", name));

describe("batas modul", () => {
  it("engine/ tidak mengimpor React atau Next.js", () => {
    const forbidden = /(from\s+|import\s*\(\s*)["'](react|react-dom|next)(\/[^"']*)?["']/;

    expect(files.length).toBeGreaterThan(0);
    expect(files.filter((file) => forbidden.test(readFileSync(file, "utf8")))).toEqual([]);
  });
});
