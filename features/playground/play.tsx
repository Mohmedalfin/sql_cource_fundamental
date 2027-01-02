import { savedTables, type SavedTable } from "@/content/saved";
import type { TaughtLesson } from "@/content/schema";
import { tintColor } from "@/features/animation/living-table";
import type { Cells } from "@/features/animation/table-rows";
import { ColumnPlayground } from "./column-playground";
import { CombinePlayground, type Tested } from "./combine-playground";
import { FunctionPlayground } from "./function-playground";
import { GroupPlayground } from "./group-playground";
import { KeyPlayground } from "./key-playground";
import { LimitPlayground } from "./limit-playground";
import { NullPlayground, type Asked } from "./null-playground";
import { OrderPlayground } from "./order-playground";
import { PatternPlayground, type Named } from "./pattern-playground";
import { PlacePlayground } from "./place-playground";
import { RangePlayground, type Priced } from "./range-playground";
import { SignPlayground } from "./sign-playground";
import { TablePlayground } from "./table-playground";

const cellsOf = ({ columns, rows }: SavedTable): Cells => ({ columns: columns.map((column) => column.name), rows });

/** Bagian "coba sendiri", dengan baris yang warnanya sama seperti di tabelnya. */
export function Play({ lesson: { seed, play } }: { lesson: TaughtLesson }) {
  const table = savedTables(seed).find((item) => item.name === play.table)!;
  const source = cellsOf(table);
  const { columns } = source;
  const rawCell = (row: number, name: string) => table.rows[row]![columns.indexOf(name)] ?? null;
  const cell = (row: number, name: string) => rawCell(row, name)!;
  switch (play.kind) {
    case "signs": {
      const players = play.rows.map((name) => {
        const row = table.rows.findIndex((_, index) => cell(index, "nama") === name);
        return { name, value: Number(cell(row, play.column)), color: tintColor(row) };
      });
      return <SignPlayground play={play} players={players} />;
    }
    case "columns": return <ColumnPlayground play={play} source={source} />;
    case "groups": return <GroupPlayground play={play} source={source} />;
    case "functions": return <FunctionPlayground play={play} source={source} />;
    case "limit": return <LimitPlayground play={play} source={source} />;
    case "places": return <PlacePlayground play={play} source={source} />;
    case "order": return <OrderPlayground play={play} source={source} />;
    case "keys": return <KeyPlayground play={play} left={source} right={cellsOf(savedTables(seed).find((item) => item.name === play.other.table)!)} />;
    case "tables": return <TablePlayground play={play} sources={play.parts.map((part) => cellsOf(savedTables(seed).find((item) => item.name === part.table)!))} />;
    case "combine": {
      const [first, second] = play.conditions;
      const players = table.rows.map((_, row): Tested => ({ name: cell(row, "nama"), cells: [cell(row, first.column), cell(row, second.column)], color: row }));
      return <CombinePlayground play={play} players={players} />;
    }
    case "range": {
      const players = table.rows.map((_, row): Priced => ({ name: cell(row, "nama"), value: Number(cell(row, play.column)), color: row }));
      return <RangePlayground play={play} players={players} />;
    }
    case "pattern": {
      const players = table.rows.map((_, row): Named => ({ name: cell(row, "nama"), text: cell(row, play.column), color: row }));
      return <PatternPlayground play={play} players={players} />;
    }
    case "nulls": {
      const players = table.rows.map((_, row): Asked => ({ name: cell(row, "nama"), cell: rawCell(row, play.column), color: row }));
      return <NullPlayground play={play} players={players} />;
    }
  }
}
