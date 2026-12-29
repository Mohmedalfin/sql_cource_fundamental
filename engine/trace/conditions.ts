/** Ujian WHERE per baris: syarat yang sudah diisi nilai barisnya, misalnya `15000 > 15000`. */
import type { Node } from "libpg-query";
import type { Plan } from "./analyze";
import { rowKey, run, type Context } from "./helpers";
import { column, select, str, stringsOf, target } from "./nodes";
import { qualifiedName } from "./outputs";
import { byteToIndex } from "./ranges";
import type { Reason, TraceRow, Test, Verdict } from "./types";

export const verdictOf = (value: string | null | undefined): Verdict =>
  value === "t" ? "true" : value === "f" ? "false" : "unknown";

/** Alasan yang nilai barisnya belum diisi. Untuk satu kolom, isinya masih berupa tempat kosong. */
type Shape = Exclude<Reason, { kind: "and" | "or" | "not" }>;

type Part = {
  node: Node;
  text: string;
  columns: string[];
  shape?: Shape;
  /** Bagian di dalam OR, NOT, atau AND yang dikurung. */
  inner?: { kind: "and" | "or" | "not"; parts: Part[] };
};

/**
 * Tidak menentukan baris mana yang lolos; itu tugas filterStep. Kalau syaratnya
 * tidak bisa diuraikan, hasilnya undefined dan animasinya jalan tanpa kalimat ujian.
 */
export async function rowTests(context: Context, sql: string, plan: Plan, inputs: TraceRow[]): Promise<Record<string, Test[]> | undefined> {
  const where = plan.statement.whereClause!;
  const nodes = "BoolExpr" in where && where.BoolExpr.boolop === "AND_EXPR" ? where.BoolExpr.args! : [where];
  try {
    const map = byteToIndex(sql);
    /** Parser menyimpan != sebagai <>. Tulisan user dibaca lagi dari teks query-nya. */
    const isBang = (location: number | undefined) => sql.startsWith("!=", map[location ?? 0]);
    const parts = await Promise.all(nodes.map((node) => describe(context, plan, node, isBang)));
    const all = parts.flatMap(withInner);
    const verdicts = await verdictsOf(context, plan, all.map((part) => part.node));
    return Object.fromEntries(inputs.map((row) => {
      const values = verdicts.get(row.key)!;
      const answers = new Map(all.map((part, i) => [part, verdictOf(values[i])]));
      return [row.key, parts.map((part) => fill(part, row, answers))];
    }));
  } catch {
    // Contohnya syarat kedua yang hanya aman kalau syarat pertama terpenuhi.
    return undefined;
  }
}

const withInner = (part: Part): Part[] => [part, ...(part.inner?.parts.flatMap(withInner) ?? [])];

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
async function describe(context: Context, plan: Plan, node: Node, isBang: (location?: number) => boolean): Promise<Part> {
  const columns: string[] = [];
  const emptied = rewrite(node, isBang, (path) => {
    const name = qualifiedName(path, plan.relations);
    if (!name) throw new Error(`Kolom ${path.join(".")} tidak dikenal.`);
    columns.push(name);
    return column(`${SLOT}${columns.length - 1}_`);
  });
  // Penulis ulang query memecah syarat panjang menjadi beberapa baris.
  const text = (await context.parser.deparse(emptied)).replace(/\s*\n\s*/g, " ");

  if ("BoolExpr" in node) {
    const kind = ({ AND_EXPR: "and", OR_EXPR: "or", NOT_EXPR: "not" } as const)[node.BoolExpr.boolop as "AND_EXPR"];
    const parts = await Promise.all(node.BoolExpr.args!.map((arg) => describe(context, plan, arg, isBang)));
    return { node, text, columns, inner: { kind, parts } };
  }
  return { node, text, columns, shape: await shapeOf(emptied, columns[0], context.parser.deparse) };
}

/** Jenis syarat yang menguji satu kolom. Bentuk lain tidak punya kalimat sendiri. */
async function shapeOf(node: Node, name: string | undefined, write: (node: Node) => Promise<string>): Promise<Shape | undefined> {
  if (!name) return undefined;
  const subject = { column: name.slice(name.indexOf(".") + 1), left: `${SLOT}0_` };
  if ("NullTest" in node) {
    if (!node.NullTest.arg || !("ColumnRef" in node.NullTest.arg)) return undefined;
    return { kind: "null", ...subject, negated: node.NullTest.nulltesttype === "IS_NOT_NULL" };
  }
  if (!("A_Expr" in node)) return undefined;
  const { kind, name: operators, lexpr, rexpr } = node.A_Expr;
  if (!lexpr || !rexpr || !("ColumnRef" in lexpr)) return undefined;
  const operator = stringsOf(operators).at(-1)!;
  const list = "List" in rexpr ? await Promise.all((rexpr.List.items ?? []).map(write)) : [];
  switch (kind) {
    case "AEXPR_OP":
      return { kind: "compare", ...subject, operator, right: await write(rexpr) };
    case "AEXPR_BETWEEN":
    case "AEXPR_NOT_BETWEEN":
      return { kind: "between", ...subject, low: list[0]!, high: list[1]!, negated: kind === "AEXPR_NOT_BETWEEN" };
    case "AEXPR_IN":
      return { kind: "in", ...subject, items: list, negated: operator === "<>" };
    case "AEXPR_LIKE":
    case "AEXPR_ILIKE":
      return { kind: "like", ...subject, pattern: await write(rexpr), negated: operator.startsWith("!"), anyCase: kind === "AEXPR_ILIKE" };
    default:
      return undefined;
  }
}

/** Salinan syaratnya: kolom diganti, dan != ditulis lagi seperti aslinya. */
function rewrite<T>(value: T, isBang: (location?: number) => boolean, replace: (path: string[]) => Node): T {
  if (Array.isArray(value)) return value.map((item) => rewrite(item, isBang, replace)) as T;
  if (value === null || typeof value !== "object") return value;
  if ("ColumnRef" in value) return replace(stringsOf((value.ColumnRef as { fields?: Node[] }).fields)) as T;
  const copy = Object.fromEntries(Object.entries(value).map(([key, child]) => [key, rewrite(child, isBang, replace)]));
  if (copy.kind === "AEXPR_OP" && stringsOf(copy.name)[0] === "<>" && isBang(copy.location)) copy.name = [str("!=")];
  return copy as T;
}

function fill(part: Part, row: TraceRow, answers: Map<Part, Verdict>): Test {
  const insert = (text: string) =>
    text.replace(new RegExp(`${SLOT}(\\d+)_`, "g"), (_, i) => literal(row.cells[part.columns[Number(i)]!]));
  const { text, shape, inner } = part;
  const test: Test = { text: insert(text), verdict: answers.get(part)! };
  if (inner) {
    const parts = inner.parts.map((item) => fill(item, row, answers));
    return { ...test, reason: inner.kind === "not" ? { kind: "not", part: parts[0]! } : { kind: inner.kind, parts } };
  }
  if (!shape) return test;
  const filled = Object.entries(shape).map(([key, value]) => {
    if (key === "column" || key === "kind" || typeof value === "boolean") return [key, value];
    return [key, Array.isArray(value) ? value.map(insert) : insert(value)];
  });
  return { ...test, reason: Object.fromEntries(filled) as Shape };
}

/** Semua nilai sampai sebagai teks PostgreSQL, jadi angka dikenali dari bentuknya. */
function literal(value: unknown): string {
  if (value === null || value === undefined) return "NULL";
  const text = String(value);
  return /^-?\d+(\.\d+)?$/.test(text) ? text : `'${text.replaceAll("'", "''")}'`;
}
