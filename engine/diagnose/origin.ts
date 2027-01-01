/** Baris asal, untuk membandingkan dua query. Aliasnya bisa berbeda di dua query, tabel dan nomor barisnya tidak. */
import type { TraceRow } from "../trace/types";

export const originOf = (row: TraceRow) => row.sources.map((source) => `${source.table}:${source.rid}`).sort().join("|");

/** Nama kolom tanpa nama tabelnya. */
export const bare = (name: string) => name.slice(name.indexOf(".") + 1);
