/** Memahami pohon query dan menolak yang belum bisa dianimasikan. */
import type { FuncCall, JoinType, Node, SelectStmt } from "libpg-query";
import { checkCoverage } from "./coverage";
import { functionInfo } from "./functions";
import { stringsOf, walk } from "./nodes";
import type { Context } from "./helpers";
import { expandOutputs, qualifiedName, type Output } from "./outputs";
import type { JoinInfo, JoinKind } from "./types";
import { Unsupported } from "./unsupported";

export type Relation = { alias: string; name: string; node: Node; columns: string[] };

/** `tree` adalah pohon JOIN asli sampai titik ini, dipakai ulang di query bantu. */
export type Join = JoinInfo & { tree: Node };

export type Plan = {
  statement: SelectStmt;
  relations: Relation[];
  joins: Join[];
  outputs: Output[];
  /** Ada GROUP BY atau agregat. */
  grouped: boolean;
  groupBy: Node[];
  groupLabels: string[];
  aggregates: Node[];
  aggregateLabels: string[];
  /** Label tiap pemanggilan agregat di pohon query, termasuk yang ditulis dua kali. */
  aggregateNames: Map<object, string>;
};

export async function analyze(context: Context, statement: SelectStmt): Promise<Plan> {
  await checkCoverage(context, statement);

  const { tables, joins } = flattenJoins(statement.fromClause!.reduce(crossed));
  if (tables.length > MAX_TABLES) {
    throw new Unsupported(`Animasi hanya untuk paling banyak ${MAX_TABLES} tabel.`);
  }
  const relations: Relation[] = [];
  for (const table of tables) relations.push(await relationOf(context, table));

  const outputs = expandOutputs(statement.targetList ?? [], relations);

  const aggregates = await collectAggregates(context, [statement.targetList, statement.sortClause, statement.havingClause]);
  const groupBy = (statement.groupClause ?? []).map((node) => resolveGroupItem(node, outputs, relations));

  return {
    statement,
    relations,
    joins: joins.map(({ tree, kind, quals }, i) => ({ tree, kind, keys: keysOf(quals, relations.slice(0, i + 2)) })),
    outputs,
    grouped: groupBy.length > 0 || aggregates.nodes.length > 0,
    groupBy,
    groupLabels: await Promise.all(groupBy.map((node) => labelOf(context, node, relations))),
    aggregates: aggregates.nodes,
    aggregateLabels: aggregates.labels,
    aggregateNames: aggregates.names,
  };
}

export async function labelOf(context: Context, node: Node, relations: Relation[]): Promise<string> {
  const qualified =
    "ColumnRef" in node ? qualifiedName(stringsOf(node.ColumnRef.fields), relations) : undefined;
  return qualified ?? context.parser.deparse(node);
}

/** GROUP BY boleh menunjuk kolom hasil lewat nomor atau alias; kembalikan ekspresinya. */
function resolveGroupItem(node: Node, outputs: Output[], relations: Relation[]): Node {
  if ("A_Const" in node && node.A_Const.ival) return outputs[(node.A_Const.ival.ival ?? 0) - 1]?.expr ?? node;

  if ("ColumnRef" in node && node.ColumnRef.fields?.length === 1) {
    const name = stringsOf(node.ColumnRef.fields)[0]!;
    // Kolom tabel didahulukan atas alias hasil, sama seperti aturan PostgreSQL.
    if (!relations.some((relation) => relation.columns.includes(name))) {
      return outputs.find((output) => output.alias === name)?.expr ?? node;
    }
  }
  return node;
}

async function collectAggregates(context: Context, clauses: unknown) {
  const calls: Node[] = [];
  walk(clauses, (type, body) => {
    if (type === "FuncCall") calls.push({ FuncCall: body });
  });

  const nodes: Node[] = [];
  const labels: string[] = [];
  const names = new Map<object, string>();
  for (const node of calls) {
    const call = (node as { FuncCall: FuncCall }).FuncCall;
    if (!(await functionInfo(context, call))?.aggregate) continue;
    const label = await context.parser.deparse(node);
    names.set(call, label);
    if (labels.includes(label)) continue;
    nodes.push(node);
    labels.push(label);
  }
  return { nodes, labels, names };
}

const MAX_TABLES = 4;

/** `FROM a, b` sama artinya dengan `FROM a CROSS JOIN b`. */
const crossed = (larg: Node, rarg: Node): Node => ({ JoinExpr: { jointype: "JOIN_INNER", larg, rarg } });

const joinKinds: Partial<Record<JoinType, JoinKind>> = { JOIN_INNER: "inner", JOIN_LEFT: "left", JOIN_RIGHT: "right", JOIN_FULL: "full" };

type WrittenJoin = { tree: Node; kind: JoinKind; quals?: Node };

/** Ubah pohon JOIN yang condong ke kiri menjadi urutan tabel dan urutan JOIN. */
function flattenJoins(node: Node): { tables: Node[]; joins: WrittenJoin[] } {
  if (!("JoinExpr" in node)) return { tables: [node], joins: [] };

  const { jointype, isNatural, usingClause, alias, larg, rarg, quals } = node.JoinExpr;
  const kind = quals ? joinKinds[jointype!] : "cross";
  if (isNatural || usingClause) throw new Unsupported("NATURAL JOIN dan USING belum dianimasikan.");
  if (alias) throw new Unsupported("JOIN yang diberi alias belum dianimasikan.");
  if (!kind) throw new Unsupported("Jenis JOIN ini belum dianimasikan.");

  const left = flattenJoins(larg!);
  return { tables: [...left.tables, rarg!], joins: [...left.joins, { tree: node, kind, quals }] };
}

/** Kolom yang disamakan di ON, antara tabel yang baru datang (yang terakhir) dan tabel sebelumnya. */
function keysOf(quals: Node | undefined, relations: Relation[]): JoinInfo["keys"] {
  if (!quals) return [];
  if ("BoolExpr" in quals) {
    return quals.BoolExpr.boolop === "AND_EXPR" ? quals.BoolExpr.args!.flatMap((part) => keysOf(part, relations)) : [];
  }
  if (!("A_Expr" in quals) || quals.A_Expr.kind !== "AEXPR_OP" || stringsOf(quals.A_Expr.name).at(-1) !== "=") return [];

  const added = relations.at(-1)!;
  const names = [quals.A_Expr.lexpr!, quals.A_Expr.rexpr!].map((side) =>
    "ColumnRef" in side ? qualifiedName(stringsOf(side.ColumnRef.fields), relations) : undefined);
  const isNew = (name: string | undefined) => added.columns.some((column) => name === `${added.alias}.${column}`);
  const right = names.find(isNew);
  const left = names.find((name) => !isNew(name));
  return left && right ? [{ left, right }] : [];
}

const quote = (identifier: string) => `"${identifier.replaceAll('"', '""')}"`;

async function relationOf(context: Context, node: Node): Promise<Relation> {
  if (!("RangeVar" in node)) throw new Unsupported("Bentuk FROM ini belum dianimasikan.");
  const { schemaname, relname, alias } = node.RangeVar;
  if (alias?.colnames) throw new Unsupported("Alias nama kolom di FROM belum dianimasikan.");

  const qualified = [schemaname, relname].filter(Boolean).map((part) => quote(part!)).join(".");
  const { rows } = await context.db.query(
    `SELECT a.attname
       FROM pg_catalog.pg_class c
       JOIN pg_catalog.pg_attribute a ON a.attrelid = c.oid
      WHERE c.oid = pg_catalog.to_regclass($1)
        AND c.relkind = 'r'
        AND c.relnamespace <> 'pg_catalog'::pg_catalog.regnamespace
        AND a.attnum > 0 AND NOT a.attisdropped
      ORDER BY a.attnum`,
    [qualified],
  );
  if (rows.length === 0) throw new Unsupported("Hanya tabel biasa yang dianimasikan.");

  return { alias: alias?.aliasname ?? relname!, name: relname!, node, columns: rows.map((row) => row[0]!) };
}
