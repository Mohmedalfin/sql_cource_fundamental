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
    const allowed = /^import type .* from "@\/engine\/trace\/types";$/;
    const imports = sources("stage").flatMap((file) =>
      readFileSync(file, "utf8").split("\n").filter((line) => /from ".*engine\//.test(line)),
    );

    expect(imports.length).toBeGreaterThan(0);
    expect(imports.filter((line) => !allowed.test(line))).toEqual([]);
  });

  it("app/ hanya halaman, features/ dan components/ tidak mengimpornya, dan components/ tidak mengenal features/", () => {
    const reach = (folder: string, forbidden: RegExp) => sources(folder).filter((file) => forbidden.test(readFileSync(file, "utf8")));

    expect(sources("components").length).toBeGreaterThan(0);
    expect(reach("components", /"@\/(app|features)\//)).toEqual([]);
    expect(reach("features", /"@\/app\//)).toEqual([]);
    expect(["engine", "stage", "content"].flatMap((folder) => reach(folder, /"@\/(app|features|components)\//))).toEqual([]);
  });

  it("features/ tidak saling mengimpor berputar", () => {
    const needs = new Map(readdirSync("features").map((name) => [name, new Set(
      sources(join("features", name)).flatMap((file) => [...readFileSync(file, "utf8").matchAll(/"@\/features\/([\w-]+)\//g)].map((match) => match[1]!)),
    )]));
    // Lepaskan berulang kali fitur yang semua kebutuhannya sudah lepas. Yang tersisa berarti berputar.
    for (let before = 0; before !== needs.size;) {
      before = needs.size;
      for (const [name, others] of needs) if (![...others].some((other) => needs.has(other))) needs.delete(name);
    }
    expect([...needs.keys()]).toEqual([]);
  });

  it("impor yang keluar dari foldernya memakai @/, bukan ../../", () => {
    const far = ["app", "features", "components", "stage", "engine", "content", "tests"].flatMap(sources)
      .filter((file) => /(from |import )"(\.\.\/)+(app|features|components|stage|engine|content)\//.test(readFileSync(file, "utf8")));

    expect(far).toEqual([]);
  });
});
