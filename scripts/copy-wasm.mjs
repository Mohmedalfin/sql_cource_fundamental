/** Menyiapkan berkas mesin di public/, sebelum `next dev` dan `next build`. */
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { gzipSync } from "node:zlib";

const require = createRequire(import.meta.url);
const source = join(dirname(require.resolve("libpg-query")), "libpg-query.wasm");

mkdirSync("public", { recursive: true });
copyFileSync(source, "public/libpg-query.wasm");

// Banyak hosting tidak mengompresi berkas .data, jadi dikompresi di sini: 6,3 MB menjadi 1,9 MB.
writeFileSync("public/pglite.data.gz", gzipSync(readFileSync(require.resolve("@electric-sql/pglite/pglite.data")), { level: 9 }));
