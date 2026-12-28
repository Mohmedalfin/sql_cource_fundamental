/** Kolom hasil: ekspresinya dan nama unik yang dipakai sebagai kunci `cells`. */
import type { Node } from "libpg-query";
import { column, stringsOf } from "./nodes";
import type { Relation } from "./analyze";

/** `source` nama lengkap kolom asal; `alias` nama yang ditulis dengan AS. */
export type Output = { expr: Node; source?: string; alias?: string };

/** Uraikan daftar SELECT, termasuk `*`, menjadi satu entri per kolom hasil. */
export function expandOutputs(targets: Node[], relations: Relation[]): Output[] {
  return targets.flatMap((node): Output[] => {
    const expr = "ResTarget" in node ? node.ResTarget.val! : node;
    const written = "ResTarget" in node ? node.ResTarget.name : undefined;
    if (!("ColumnRef" in expr)) return [{ expr, alias: written }];

    const fields = expr.ColumnRef.fields ?? [];
    const path = stringsOf(fields);

    if ("A_Star" in fields.at(-1)!) {
      const qualifier = fields.length > 1 ? path.at(-2) : undefined;
      return relations
        .filter((relation) => !qualifier || relation.alias === qualifier)
        .flatMap((relation) =>
          relation.columns.map((name) => ({
            expr: column(relation.alias, name),
            source: `${relation.alias}.${name}`,
          })),
        );
    }

    return [{ expr, source: qualifiedName(path, relations), alias: written }];
  });
}

/** `kota` menjadi `p.kota` kalau kolom itu ada di salah satu tabel. */
export function qualifiedName(path: string[], relations: Relation[]): string | undefined {
  const name = path.at(-1)!;
  const alias =
    path.length > 1 ? path.at(-2) : relations.find((relation) => relation.columns.includes(name))?.alias;
  return alias ? `${alias}.${name}` : undefined;
}

/**
 * Nama hasil yang kembar diganti nama lengkap supaya tidak saling menimpa. Nama
 * berupa angka diberi kutip, karena JavaScript memindahkan kunci angka ke depan.
 */
export function cellNames(columns: string[], outputs: Output[]): string[] {
  const used = new Set<string>();
  return columns.map((name, i) => {
    const repeated = columns.indexOf(name) !== columns.lastIndexOf(name);
    const full = repeated ? (outputs[i]?.source ?? name) : name;
    const base = /^(0|[1-9]\d*)$/.test(full) ? `"${full}"` : full;
    let unique = base;
    for (let n = 2; used.has(unique); n++) unique = `${base} (${n})`;
    used.add(unique);
    return unique;
  });
}
