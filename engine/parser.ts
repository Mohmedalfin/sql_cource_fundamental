import type { Node, ParseResult, ScanResult } from "libpg-query";

/** Bagian parser yang dipakai mesin. Diisi oleh worker (browser) atau tes (Node). */
export interface SqlParser {
  parse(sql: string): Promise<ParseResult>;
  scan(sql: string): Promise<ScanResult>;
  deparse(node: Node): Promise<string>;
}
