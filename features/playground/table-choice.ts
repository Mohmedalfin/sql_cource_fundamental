/** "Nyalakan tabelnya": baris yang terbentuk dari tabel yang menyala. Dicocokkan dengan PostgreSQL di tests/features/table-choice.test.ts. */
import type { TablePlay } from "@/content/schema";
import type { Cells } from "@/features/animation/table-rows";

type Parts = TablePlay["parts"];

/** Satu baris kalau semua tabelnya menyala: nomor baris tiap tabel, atau null kalau tidak punya pasangan. */
export type Combination = (number | null)[];

/** Semua tabel disambungkan dari yang pertama. Yang tidak punya pasangan tetap dicatat, supaya bisa masuk kolam. */
export const combineAll = (parts: Parts, sources: Cells[]): Combination[] =>
  parts.slice(1).reduce<Combination[]>((combinations, { on }, index) => {
    const host = parts.findIndex(({ alias }) => alias === on!.to);
    const [from, to] = [sources[host]!.columns.indexOf(on!.key), sources[index + 1]!.columns.indexOf(on!.column)];
    return combinations.flatMap((rows) => {
      const key = rows[host] === null ? null : sources[host]!.rows[rows[host]!]![from]!;
      const partners = sources[index + 1]!.rows.flatMap((row, at) => (key !== null && row[to] === key ? [at] : []));
      return (partners.length > 0 ? partners : [null]).map((at) => [...rows, at]);
    });
  }, sources[0]!.rows.map((_, row) => [row]));

/** Tabel tempatnya menyambung belum menyala. */
export const isLocked = (parts: Parts, lit: readonly string[], alias: string) => {
  const on = parts.find((part) => part.alias === alias)!.on;
  return on !== undefined && !lit.includes(on.to);
};

/** Mematikan satu tabel ikut mematikan yang menyambung kepadanya. Urutannya selalu sama dengan di query. */
export function toggleTable(parts: Parts, lit: readonly string[], alias: string): string[] {
  if (alias === parts[0]!.alias || isLocked(parts, lit, alias)) return [...lit];
  const next = lit.includes(alias) ? lit.filter((item) => item !== alias) : [...lit, alias];
  return parts.reduce<string[]>((kept, part) => (next.includes(part.alias) && !isLocked(parts, kept, part.alias) ? [...kept, part.alias] : kept), []);
}

/** `place`: tempatnya di tabel, atau null kalau masuk kolam. `lead`: yang terlihat dari baris-baris yang masih bertumpuk. */
type Placed = { place: number | null; lead: boolean };

/** Baris yang isinya sama di tabel yang menyala masih satu baris, jadi bertumpuk di satu tempat. */
export function arrange(parts: Parts, combinations: Combination[], lit: readonly string[]): { rows: Placed[]; count: number; lost: number[] } {
  const shining = parts.flatMap(({ alias }, at) => (lit.includes(alias) ? [at] : []));
  const places = new Map<string, number>();
  const lost: number[] = [];
  const rows = combinations.map((combination): Placed => {
    const own = shining.map((at) => combination[at] ?? null);
    if (own.includes(null)) {
      const first = combination[0]!;
      const lead = !lost.includes(first);
      if (lead) lost.push(first);
      return { place: null, lead };
    }
    const key = own.join(" ");
    const lead = !places.has(key);
    if (lead) places.set(key, places.size);
    return { place: places.get(key)!, lead };
  });
  return { rows, count: places.size, lost };
}

/** Banyaknya baris setelah tiap tabel yang menyala, sesuai urutan di query. */
export const countsOf = (parts: Parts, combinations: Combination[], lit: readonly string[]) =>
  lit.map((alias, index) => ({ alias, count: arrange(parts, combinations, lit.slice(0, index + 1)).count }));

export const clausesOf = ({ table, alias, on }: Parts[number]) => ({ name: `${on ? "JOIN" : "FROM"} ${table} ${alias}`, on: on && `ON ${alias}.${on.column} = ${on.to}.${on.key}` });
