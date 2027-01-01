import { describe, expect, test } from "vitest";
import { readChoice, settings } from "@/components/settings/settings";

describe("setelan", () => {
  test("isi penyimpanan yang dikenal dipakai", () => {
    expect(readChoice("companion", "dog")).toBe("dog");
    expect(readChoice("theme", "night")).toBe("night");
  });

  test.each([null, undefined, "", "ungu", "night", "toString"])("yang tidak dikenal dianggap bawaan: %s", (text) => {
    expect(readChoice("speed", text)).toBe("normal");
  });

  test("tiap setelan punya tempat simpan sendiri", () => {
    const keys = Object.values(settings).map(({ key }) => key);
    expect(new Set([...keys, "barissql:kemajuan"]).size).toBe(keys.length + 1);
  });
});
