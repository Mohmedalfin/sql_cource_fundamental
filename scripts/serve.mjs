/**
 * Menjalankan isi `out/` dengan cara Cloudflare melayaninya: alamat tanpa .html, 404.html, dan `_headers`.
 * Dipakai `npm run start` dan Playwright. Port lain: `npm run start -- --port 3100`.
 */
import { existsSync } from "node:fs";
import { parseArgs } from "node:util";
import { Miniflare } from "miniflare";
import config from "../cloudflare.config.ts";

const { values } = parseArgs({ options: { port: { type: "string", default: "3000" } } });
if (!existsSync("out/index.html")) {
  console.error("Belum ada hasil build. Jalankan npm run build dulu.");
  process.exit(1);
}

const { assets, ...worker } = config.worker;
// Miniflare meminta sebuah worker. Yang kosong ini tidak pernah dipanggil, karena hasUserWorker: false.
const manifest = { mainModule: "empty.js", modules: { "empty.js": { type: "esm", contents: "export default {}" } } };

const server = new Miniflare({
  host: "localhost",
  port: Number(values.port),
  workers: [{ config: { ...worker, manifest, assets: { ...assets, directory: "out", hasUserWorker: false } } }],
});
console.log(`BarisSQL: ${await server.ready}`);
