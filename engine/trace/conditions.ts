/** Ujian WHERE per baris dan HAVING per kelompok: syarat yang sudah diisi nilai barisnya, misalnya `15000 > 15000`. */
import type { Node } from "libpg-query";
import type { Plan } from "./analyze";
import type { SqlValue } from "../database";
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
  columns: Named[];
  shape?: Shape;
  /** Bagian di dalam OR, NOT, atau AND yang dikurung. */
  inner?: { kind: "and" | "or" | "not"; parts: Part[] };
};

/** Nilai yang diganti isinya: kuncinya di `cells`, dan namanya di kalimat. */
type Named = { cell: string; column: string };

export type Subjects = {
  condition: Node;
  inputs: TraceRow[];
  /** Undefined kalau bagian ini perlu diuraikan lagi. Melempar kalau nilainya tidak ada di `cells`. */
  nameOf: (node: object) => Named | undefined;
  /** Jawaban tiap syarat, menurut kunci baris atau kelompoknya. */
  ask: (nodes: Node[]) => Promise<Map<string, SqlValue[]>>;
};

export const rowTests = (context: Context, sql: string, plan: Plan, inputs: TraceRow[]) =>
  testsOf(context, sql, {
    condition: plan.statement.whereClause!,
    inputs,
    nameOf: (node) => ("ColumnRef" in node ? columnOf(node, plan) : undefined),
    ask: (nodes) => verdictsOf(context, plan, nodes),
  });

export function columnOf(node: { ColumnRef: unknown }, plan: Plan): Named {
  const path = stringsOf((node.ColumnRef as { fields?: Node[] }).fields);
  const cell = qualifiedName(path, plan.relations);
  if (!cell) throw new Error(`Kolom ${path.join(".")} tidak dikenal.`);
  return { cell, column: path.at(-1)! };
}

/**
 * Tidak menentukan baris mana yang lolos; itu tugas langkahnya sendiri. Kalau syaratnya
 * tidak bisa diuraikan, hasilnya undefined dan animasinya jalan tanpa kalimat ujian.
 */
export async function testsOf(context: Context, sql: string, { condition, inputs, nameOf, ask }: Subjects): Promise<Record<string, Test[]> | undefined> {
  const nodes = "BoolExpr" in condition && condition.BoolExpr.boolop === "AND_EXPR" ? condition.BoolExpr.args! : [condition];
  try {
    const map = byteToIndex(sql);
    /** Parser menyimpan != sebagai <>. Tulisan user dibaca lagi dari teks query-nya. */
    const isBang = (location: number | undefined) => sql.startsWith("!=", map[location ?? 0]);
    const parts = await Promise.all(nodes.map((node) => describe(context, nameOf, node, isBang)));
    const all = parts.flatMap(withInner);
    const verdicts = await ask(all.map((part) => part.node));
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

/** Tulis ulang syaratnya dengan tempat kosong di posisi tiap kolom atau hitungan. */
async function describe(context: Context, nameOf: Subjects["nameOf"], node: Node, isBang: (location?: number) => boolean): Promise<Part> {
  const columns: Named[] = [];
  const emptied = rewrite(node, isBang, (item) => {
    const named = nameOf(item);
    if (!named) return undefined;
    columns.push(named);
    return column(`${SLOT}${columns.length - 1}_`);
  });
  // Penulis ulang query memecah syarat panjang menjadi beberapa baris.
  const text = (await context.parser.deparse(emptied)).replace(/\s*\n\s*/g, " ");

  if ("BoolExpr" in node) {
    const kind = ({ AND_EXPR: "and", OR_EXPR: "or", NOT_EXPR: "not" } as const)[node.BoolExpr.boolop as "AND_EXPR"];
    const parts = await Promise.all(node.BoolExpr.args!.map((arg) => describe(context, nameOf, arg, isBang)));
    return { node, text, columns, inner: { kind, parts } };
  }
  return { node, text, columns, shape: await shapeOf(emptied, columns[0]?.column, context.parser.deparse) };
}

/** Jenis syarat yang menguji satu kolom atau hitungan. Bentuk lain tidak punya kalimat sendiri. */
async function shapeOf(node: Node, name: string | undefined, write: (node: Node) => Promise<string>): Promise<Shape | undefined> {
  if (!name) return undefined;
  const subject = { column: name, left: `${SLOT}0_` };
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

/** Salinan syaratnya: kolom dan hitungan diganti, dan != ditulis lagi seperti aslinya. */
function rewrite<T>(value: T, isBang: (location?: number) => boolean, replace: (node: object) => Node | undefined): T {
  if (Array.isArray(value)) return value.map((item) => rewrite(item, isBang, replace)) as T;
  if (value === null || typeof value !== "object") return value;
  const replaced = replace(value);
  if (replaced) return replaced as T;
  const copy = Object.fromEntries(Object.entries(value).map(([key, child]) => [key, rewrite(child, isBang, replace)]));
  if (copy.kind === "AEXPR_OP" && stringsOf(copy.name)[0] === "<>" && isBang(copy.location)) copy.name = [str("!=")];
  return copy as T;
}

function fill(part: Part, row: TraceRow, answers: Map<Part, Verdict>): Test {
  const insert = (text: string) =>
    text.replace(new RegExp(`${SLOT}(\\d+)_`, "g"), (_, i) => literal(row.cells[part.columns[Number(i)]!.cell]));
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
