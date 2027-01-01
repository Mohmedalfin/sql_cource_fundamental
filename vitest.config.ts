import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": import.meta.dirname } },
  test: {
    environment: "node",
    include: ["tests/{engine,stage,content,features}/**/*.test.ts"],
    // Tiap berkas tes menyalakan PostgreSQL (WASM) sendiri.
    testTimeout: 20_000,
    hookTimeout: 60_000,
  },
});
