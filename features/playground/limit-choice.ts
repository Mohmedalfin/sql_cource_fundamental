/** "Coba sendiri" WHERE dan HAVING: satu batas untuk total, diuji per pesanan atau per nampan. */
import type { SqlValue } from "@/engine/database";
import { planPool, type PoolPlan } from "@/stage/pool";
import { groupColors, inOrder, seating, type Pool, type SeatedRow, type Tray, type TrayView } from "@/stage/trays";
import { formatCell, type Cells } from "@/features/animation/table-rows";

export type LimitPlace = "WHERE" | "HAVING";
/** `by`: kolom tanggal pengelompoknya. `sum`: kolom angka yang diuji. Keduanya tidak boleh berisi NULL. */
export type LimitPlay = { by: string; sum: string; count: "COUNT(*)" | "SUM" };

const amount = (value: number) => formatCell(String(value), true);

/** Nampannya selalu ada untuk tiap tanggal. Yang kosong atau tidak lolos "dropped", dan tempatnya ditandai. */
export function limitRows({ columns, rows }: Cells, { by, sum, count }: LimitPlay, limit: number, place: LimitPlace): TrayView {
  const cell = (row: SqlValue[], name: string) => row[columns.indexOf(name)] ?? null;
  const values = [...new Set(rows.map((row) => cell(row, by)))].sort(inOrder);
  const color = groupColors(values);
  const title = count === "SUM" ? `SUM(${sum})` : count;
  const passes = (row: SqlValue[]) => place === "HAVING" || Number(cell(row, sum)) >= limit;

  const seated = rows.map((cells, index): SeatedRow => {
    const group = values.indexOf(cell(cells, by));
    const kept = passes(cells);
    return {
      key: String(index), name: "", cells, color: color(values[group]!), group: kept ? group : null,
      seat: rows.slice(0, index).filter((row) => cell(row, by) === values[group] && passes(row)).length,
      shown: cell(cells, sum), floats: { name: amount(Number(cell(cells, sum))), value: undefined }, state: kept ? "passed" : "dropped", problem: null,
    };
  });
  const trays = values.map((value, group): Tray => {
    const members = seated.filter((row) => row.group === group);
    const total = members.reduce((all, row) => all + Number(row.shown), 0);
    const lost = members.length === 0 || (place === "HAVING" && total < limit);
    return {
      key: `nampan ${group}`, name: dayName(value), color: color(value), values: [value], counts: [String(count === "SUM" ? total : members.length)],
      size: members.length, state: lost ? "dropped" : place === "HAVING" ? "passed" : "waiting", problem: null,
    };
  });
  const [lostRows, lostTrays] = [seated.filter((row) => row.state === "dropped"), trays.filter((tray) => tray.state === "dropped" && tray.size > 0)];
  return {
    phase: "counted", columns, by: [by], counts: [title], shown: sum, rows: seated, trays, vanished: [],
    resultColumns: [], results: [], sorted: [], limit: null, filled: 0, ...seating(trays.map((_, group) => ({ size: rows.filter((row) => cell(row, by) === values[group]).length })), seated, 1),
    pool: poolOf(seated, lostRows, lostTrays), gate: null, askable: null,
  };
}

/** Kolamnya setinggi saat semua barisnya terbuang, jadi panggungnya diam. */
function poolOf(rows: SeatedRow[], lostRows: SeatedRow[], lostTrays: Tray[]): Pool {
  const floating = (items: SeatedRow[]) => items.map(({ key, floats }) => ({ key, letters: floats.name.length, seats: null }));
  const [full, now] = [planPool(floating(rows)), planPool([...floating(lostRows), ...lostTrays.map((tray) => ({ key: tray.key, letters: String(tray.values[0]).length, seats: tray.size }))])];
  const level = (plan: PoolPlan, height: number): PoolPlan => ({
    ...plan, height,
    places: Object.fromEntries(Object.entries(plan.places).map(([key, spot]) => [key, { ...spot, y: spot.y + (height - plan.height) / 2 }])),
  });
  return {
    open: true, rows: lostRows.length, trays: lostTrays.length,
    wide: level(now.wide, Math.max(full.wide.height, now.wide.height)), narrow: level(now.narrow, Math.max(full.narrow.height, now.narrow.height)),
  };
}

/** 2027-01-06 disebut "tanggal 6". */
const dayName = (value: SqlValue) => `tanggal ${dayOf(value)}`;
const dayOf = (value: SqlValue) => String(Number(value?.slice(-2)));
const list = new Intl.ListFormat("id");

/** Akibat batasnya kalau diuji di WHERE, satu pesanan demi satu. */
export function describeLimit({ trays, rows }: TrayView): string {
  const lost = rows.filter((row) => row.state === "dropped").length;
  const gone = trays.filter((tray) => tray.state === "dropped");
  if (lost === 0) return "Semua pesanan lolos, jadi tidak ada yang masuk kolam.";
  if (lost === rows.length) return "Semua pesanan terbuang. Tidak ada nampan, jadi hasilnya kosong.";
  const told = `${lost} pesanan terbuang lebih dulu. ${rows.length - lost} sisanya naik ke ${trays.length - gone.length} nampan.`;
  return gone.length > 0 ? `${told} Tanggal ${daysOf(gone)} hilang.` : told;
}

const daysOf = (trays: Tray[]) => list.format(trays.map((tray) => dayOf(tray.values[0] as SqlValue)));

/** Yang tersisa di hasil: "3 hari", lalu tanggalnya. */
export function keptDays({ trays }: TrayView): { count: number; days: string } {
  const kept = trays.filter((tray) => tray.state !== "dropped");
  return { count: kept.length, days: kept.length > 0 ? `tanggal ${daysOf(kept)}` : "tidak ada yang lolos" };
}

/** Kenapa hasilnya begitu, untuk batas dan tempat yang dipilih. */
export function describePlace(view: TrayView, limit: number, place: LimitPlace): string {
  const { trays, rows } = view;
  const kept = trays.filter((tray) => tray.state !== "dropped");
  const lost = trays.filter((tray) => tray.state === "dropped");
  if (place === "WHERE") {
    const left = rows.filter((row) => row.state !== "dropped").length;
    if (left === 0) return `Tidak ada satu pesanan pun yang sampai ${amount(limit)}.`;
    const told = left === 1 ? `Hanya satu pesanan yang sampai ${amount(limit)}.` : `${left} pesanan yang sampai ${amount(limit)}.`;
    return lost.length > 0 ? `${told} Tanggal ${daysOf(lost)} hilang.` : told;
  }
  if (lost.length === 0) return `Total tiap tanggal sampai ${amount(limit)}, jadi semua nampan lolos.`;
  const exact = kept.find((tray) => Number(tray.counts[0]) === limit);
  if (lost.length === 1) return `Total ${lost[0]!.name} hanya ${amount(Number(lost[0]!.counts[0]))}, jadi nampannya masuk kolam bersama isinya.`;
  const told = `Tanggal ${daysOf(lost)} terbuang.`;
  return exact ? `T${exact.name.slice(1)} tepat ${amount(limit)}, jadi lolos. ${told}` : told;
}
