import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const source = join(dirname(require.resolve("libpg-query")), "libpg-query.wasm");

mkdirSync("public", { recursive: true });
copyFileSync(source, "public/libpg-query.wasm");
