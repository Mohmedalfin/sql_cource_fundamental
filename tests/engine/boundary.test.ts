import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const sources = (folder: string) =>
  readdirSync(folder, { recursive: true, encoding: "utf8" })
    .filter((name) => /\.tsx?$/.test(name))
    .map((name) => join(folder, name));
const files = sources("engine");

describe("batas modul", () => {
  it("engine/ tidak mengimpor React atau Next.js", () => {
    const forbidden = /(from\s+|import\s*\(\s*)["'](react|react-dom|next)(\/[^"']*)?["']/;

    expect(files.length).toBeGreaterThan(0);
    expect(files.filter((file) => forbidden.test(readFileSync(file, "utf8")))).toEqual([]);
  });

  it("stage/ hanya mengenal tipe Trace dari engine/", () => {
    const allowed = /^import type .* from "(\.\.\/)+engine\/trace\/types";$/;
    const imports = sources("stage").flatMap((file) =>
      readFileSync(file, "utf8").split("\n").filter((line) => /from ".*engine\//.test(line)),
    );

    expect(imports.length).toBeGreaterThan(0);
    expect(imports.filter((line) => !allowed.test(line))).toEqual([]);
  });
});
