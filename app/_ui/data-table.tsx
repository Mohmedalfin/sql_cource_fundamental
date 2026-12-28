/** Tabel data: tiap baris adalah potongan kertas, tiap kolom dipisah garis sobekan. */
import type { SqlValue } from "../../engine/database";

export type Column = { name: string; hint?: string };

type Props = {
  label: string;
  columns: Column[];
  rows: SqlValue[][];
  /** Baris yang ditandai bermasalah, dan sebutannya untuk pembaca layar. */
  marked?: { rows: number[]; meaning: string };
};

/** Lebih dari ini membuat halaman berat, misalnya setelah JOIN tanpa syarat. */
const MOST_ROWS = 100;

export function DataTable({ label, columns, rows, marked }: Props) {
  const right = columns.map(({ name }, i) => isNumber(name, rows.map((row) => row[i] ?? null)));
  const cell = (i: number) =>
    `px-3 py-2 ${right[i] ? "text-right" : "text-left"} ${i ? "border-l-[1.5px] [border-left-style:dashed]" : ""}`;

  return (
    <div className="overflow-x-auto">
      <table aria-label={label} className="w-full border-separate border-spacing-0 font-mono text-[14px] sm:text-[15px]">
        <thead>
          <tr>
            {columns.map((column, i) => (
              <th key={i} scope="col" className={`bg-night align-top font-semibold text-white border-look-night/70 ${cell(i)}`}>
                {column.name}
                {column.hint && <span className="block text-[13px] font-normal text-haze">{column.hint}</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.slice(0, MOST_ROWS).map((row, n) => {
            const isMarked = marked?.rows.includes(n);
            return (
              <tr key={n} data-marked={isMarked || undefined} className={isMarked ? "bg-bad-soft font-semibold" : "bg-paper"}>
                {row.map((value, i) => (
                  <td key={i} className={`border-ink bg-clip-padding ${n ? "border-t-[6px] border-t-page" : ""} ${cell(i)}`}>
                    {value === null ? <i className="text-muted">NULL</i> : right[i] ? grouped(value) : value}
                    {isMarked && i === row.length - 1 && <span className="sr-only"> ({marked!.meaning})</span>}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
      {rows.length === 0 && <p className="bg-paper px-3 py-2">Tidak ada baris.</p>}
      {rows.length > MOST_ROWS && <p className="mt-2 text-muted">Dan {rows.length - MOST_ROWS} baris lain.</p>}
    </div>
  );
}

const isNumber = (name: string, values: SqlValue[]) => {
  const known = values.filter((value) => value !== null);
  return !/(^|_)id$/i.test(name) && known.length > 0 && known.every((value) => /^-?\d+(\.\d+)?$/.test(value));
};

/** 20000 → 20.000 dan 1234.5 → 1.234,5, tanpa membulatkan. */
function grouped(value: string): string {
  const [whole, fraction] = value.split(".");
  const thousands = whole!.replace(/\B(?=(\d{3})+$)/g, ".");
  return fraction ? `${thousands},${fraction}` : thousands;
}
