/** Pembuat dan pembaca potongan pohon query PostgreSQL. */
import type { Node, SelectStmt } from "libpg-query";

export const str = (sval: string): Node => ({ String: { sval } });
export const column = (...path: string[]): Node => ({ ColumnRef: { fields: path.map(str) } });
export const allColumns = (alias: string): Node => ({
  ColumnRef: { fields: [str(alias), { A_Star: {} }] },
});
export const integer = (ival: number): Node => ({ A_Const: { ival: { ival } } });
export const target = (val: Node, name?: string): Node => ({ ResTarget: { val, name } });

/** SELECT untuk query bantu. */
export function select(parts: Partial<SelectStmt>): Node {
  return { SelectStmt: { limitOption: "LIMIT_OPTION_DEFAULT", op: "SETOP_NONE", ...parts } };
}

export function stringsOf(nodes: Node[] | undefined): string[] {
  return (nodes ?? []).map((node) => ("String" in node ? (node.String.sval ?? "") : ""));
}

/** Kunjungi semua node; `visit` mengembalikan false untuk tidak masuk lebih dalam. */
export function walk(value: unknown, visit: (type: string, body: any) => boolean | void): void {
  if (Array.isArray(value)) {
    for (const item of value) walk(item, visit);
    return;
  }
  if (value === null || typeof value !== "object") return;
  for (const [key, child] of Object.entries(value)) {
    // Nama node diawali huruf besar (ColumnRef, FuncCall, ...); nama field huruf kecil.
    if (/^[A-Z]/.test(key) && visit(key, child) === false) continue;
    walk(child, visit);
  }
}
