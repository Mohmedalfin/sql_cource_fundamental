import { defineConfig } from "cf/config";

/** Situsnya hanya berkas dari `out/`, tanpa kode server, jadi tidak ada permintaan yang dihitung berbayar. */
export default defineConfig({
  worker: {
    // Sama dengan nama di dashboard Cloudflare, dan menjadi awal alamat workers.dev-nya.
    name: "barissql",
    compatibilityDate: "2026-12-17",
    assets: { notFoundHandling: "404-page" },
  },
});
