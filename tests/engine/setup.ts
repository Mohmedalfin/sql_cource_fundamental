import { PGlite } from "@electric-sql/pglite";
import { loadModule, parse, scan } from "libpg-query";
import { deparse } from "pgsql-deparser";
import { kedaiSenja } from "../../content/seeds/kedai-senja";
import { createDatabase } from "../../engine/database";
import type { SqlParser } from "../../engine/parser";
import { buildTrace } from "../../engine/trace/build";

export async function createTestEngine(seed: string = kedaiSenja) {
  await loadModule();
  const pg = new PGlite();
  const db = createDatabase(pg);
  await db.exec(seed);
  const parser: SqlParser = { parse, scan, deparse: (node) => deparse(node) };

  return {
    db,
    parser,
    trace: (sql: string) => buildTrace(sql, { db, parser }),
    close: () => pg.close(),
  };
}

export type TestEngine = Awaited<ReturnType<typeof createTestEngine>>;
