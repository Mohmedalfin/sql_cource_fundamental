/** Ujian WHERE per baris: syarat yang sudah diisi nilai barisnya, misalnya `15000 > 15000`. */
import type { Node } from "libpg-query";
import type { Plan } from "./analyze";
import { rowKey, run, type Context } from "./helpers";
import { column, select, stringsOf, target } from "./nodes";
import { qualifiedName } from "./outputs";
import type { TraceRow, Test, Verdict } from "./types";

export const verdictOf = (value: string | null | undefined): Verdict =>
  value === "t" ? "true" : value === "f" ? "false" : "unknown";

type Part = { node: Node; text: string; columns: string[]; compare?: { column: string; operator: string; right: string } };

/**
 * Tidak menentukan baris mana yang lolos; itu tugas filterStep. Kalau syaratnya
 * tidak bisa diuraikan, hasilnya undefined dan animasinya jalan tanpa kalimat ujian.
 */
export async function rowTests(context: Context, plan: Plan, inputs: TraceRow[]): Promise<Record<string, Test[]> | undefined> {
  const where = plan.statement.whereClause!;
  const nodes = "BoolExpr" in where && where.BoolExpr.boolop === "AND_EXPR" ? where.BoolExpr.args! : [where];
  try {
    const parts = await Promise.all(nodes.map((node) => describe(context, plan, node)));
    const verdicts = await verdictsOf(context, plan, nodes);
    return Object.fromEntries(inputs.map((row) => {
      const values = verdicts.get(row.key)!;
      return [row.key, parts.map((part, i) => fill(part, row, verdictOf(values[i])))];
    }));
  } catch {
    // Contohnya syarat kedua yang hanya aman kalau syarat pertama terpenuhi.
    return undefined;
  }
}

async function verdictsOf(context: Context, { statement, relations }: Plan, nodes: Node[]) {
  const result = await run(context, select({
    targetList: [...relations.map((relation) => target(column(relation.alias, "ctid"))), ...nodes.map((node) => target(node))],
    fromClause: statement.fromClause,
  }));
  return new Map(result.rows.map((row) => [
    rowKey(relations.map((relation, i) => ({ alias: relation.alias, rid: row[i]! }))),
    row.slice(relations.length),
  ]));
}

const SLOT = "nilai_baris_";

/** Tulis ulang syaratnya dengan tempat kosong di posisi tiap kolom. */
async function describe(context: Context, plan: Plan, node: Node): Promise<Part> {
  const columns: string[] = [];
  const emptied = replaceColumns(node, (path) => {
    const name = qualifiedName(path, plan.relations);
    if (!name) throw new Error(`Kolom ${path.join(".")} tidak dikenal.`);
    columns.push(name);
    return column(`${SLOT}${columns.length - 1}_`);
  });
  // Penulis ulang query memecah syarat panjang menjadi beberapa baris.
  const text = (await context.parser.deparse(emptied)).replace(/\s*\n\s*/g, " ");

  if (!("A_Expr" in emptied) || emptied.A_Expr.kind !== "AEXPR_OP") return { node, text, columns };
  const { name, lexpr, rexpr } = emptied.A_Expr;
  if (!lexpr || !rexpr || !("ColumnRef" in lexpr)) return { node, text, columns };
  const bare = columns[0]!.slice(columns[0]!.indexOf(".") + 1);
  return { node, text, columns, compare: { column: bare, operator: stringsOf(name).at(-1)!, right: await context.parser.deparse(rexpr) } };
}

function replaceColumns<T>(value: T, replace: (path: string[]) => Node): T {
  if (Array.isArray(value)) return value.map((item) => replaceColumns(item, replace)) as T;
  if (value === null || typeof value !== "object") return value;
  if ("ColumnRef" in value) return replace(stringsOf((value.ColumnRef as { fields?: Node[] }).fields)) as T;
  return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, replaceColumns(child, replace)])) as T;
}

function fill(part: Part, row: TraceRow, verdict: Verdict): Test {
  const insert = (text: string) =>
    text.replace(new RegExp(`${SLOT}(\\d+)_`, "g"), (_, i) => literal(row.cells[part.columns[Number(i)]!]));
  const compare = part.compare && {
    column: part.compare.column,
    operator: part.compare.operator,
    left: literal(row.cells[part.columns[0]!]),
    right: insert(part.compare.right),
  };
  return { text: insert(part.text), verdict, ...(compare ? { compare } : {}) };
}

/** Semua nilai sampai sebagai teks PostgreSQL, jadi angka dikenali dari bentuknya. */
function literal(value: unknown): string {
  if (value === null || value === undefined) return "NULL";
  const text = String(value);
  return /^-?\d+(\.\d+)?$/.test(text) ? text : `'${text.replaceAll("'", "''")}'`;
}
