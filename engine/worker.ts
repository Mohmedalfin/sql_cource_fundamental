/**
 * PGlite dan parser di Web Worker. Susunannya mengikuti bagian "Hasil uji yang
 * harus diikuti" di PRD: susunan biasa gagal di build produksi Next.js.
 */
(self as unknown as { window: unknown }).window = self;

// Impor statis di bawah tidak boleh memuat PGlite atau parser (hanya tipe).
import type { PGlite } from "@electric-sql/pglite";
import { createDatabase, type Database } from "./database";
import { checkAnswer } from "./grade";
import type { SqlParser } from "./parser";
import type { FromWorker, QueryError, ToWorker } from "./protocol";
import { buildTrace } from "./trace/build";

const scope = self as unknown as {
  postMessage(message: FromWorker): void;
  onmessage: ((event: { data: ToWorker }) => void) | null;
};

type Engine = { db: Database; parser: SqlParser };

/** Isi awal PostgreSQL, dikompresi scripts/copy-wasm.mjs. Tanpa ini, PGlite mengunduh berkas aslinya sendiri. */
async function fetchFiles(): Promise<Blob | undefined> {
  if (typeof DecompressionStream === "undefined") return undefined;
  const response = await fetch("/pglite.data.gz");
  if (!response.ok) return undefined;
  const file = await response.blob();
  const [first, second] = new Uint8Array(await file.slice(0, 2).arrayBuffer());
  // Ada server yang membuat browser membuka kompresinya lebih dulu.
  if (first !== 0x1f || second !== 0x8b) return file;
  return new Response(file.stream().pipeThrough(new DecompressionStream("gzip"))).blob();
}

async function load(seed: string): Promise<Engine> {
  const files = fetchFiles();
  // Kegagalannya ditangani saat ditunggu di bawah.
  files.catch(() => {});
  const { PGlite: PGliteClass } = await import("@electric-sql/pglite");
  const { parse, scan, loadModule } = await import("libpg-query");
  const { deparse } = await import("pgsql-deparser");

  const response = await fetch("/libpg-query.wasm");
  if (!response.ok) throw new Error(`libpg-query.wasm: ${response.status}`);
  await loadModule({ wasm: new Uint8Array(await response.arrayBuffer()) });

  const pg: PGlite = new PGliteClass({ fsBundle: await files });
  const db = createDatabase(pg);
  await db.exec(seed);
  return { db, parser: { parse, scan, deparse: (node) => deparse(node) } };
}

function toQueryError(error: unknown): QueryError {
  const { code, message, position } = (error ?? {}) as { code?: unknown; message?: unknown; position?: unknown };
  return {
    code: typeof code === "string" ? code : "ENGINE",
    message: typeof message === "string" ? message : String(error),
    ...(position ? { position: Number(position) } : {}),
  };
}

let engine: Engine | null = null;

scope.onmessage = async ({ data }) => {
  if (data.type === "init") {
    try {
      engine = await load(data.seed);
      scope.postMessage({ type: "ready" });
    } catch (error) {
      console.error(error);
      scope.postMessage({ type: "failed", message: String(error) });
    }
    return;
  }
  try {
    if (data.type === "check") {
      const check = await checkAnswer(data.sql, data.key, engine!);
      scope.postMessage({ type: "checked", id: data.id, check });
      return;
    }
    const trace = await buildTrace(data.sql, engine!);
    scope.postMessage({ type: "result", id: data.id, trace });
  } catch (error) {
    scope.postMessage({ type: "error", id: data.id, error: toQueryError(error) });
  }
};

scope.postMessage({ type: "booted" });
