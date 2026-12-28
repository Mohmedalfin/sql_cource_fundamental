/** Soal, petunjuk, dan isi tabel kedai. */
import { useState } from "react";
import type { SavedColumn, SavedTable } from "../../../../content/saved";
import type { Exercise } from "../../../../content/schema";
import { DataTable } from "../../../_ui/data-table";

type Props = {
  exercise: Exercise;
  columns: string[];
  tables: (SavedTable & { note: string })[];
  className: string;
};

export function TaskPanel({ exercise, columns, tables, className }: Props) {
  const [open, setOpen] = useState(exercise.table);
  const table = tables.find((item) => item.name === open)!;

  return (
    <section aria-label="Soal dan data" className={`min-w-0 space-y-7 px-4 pt-6 pb-8 md:px-7 ${className}`}>
      <div className="space-y-3">
        <h1 className="title text-[34px]">{exercise.title}</h1>
        <p className="text-lg text-pretty">{exercise.prompt}</p>
        <p className="flex flex-wrap items-center gap-2">
          Tampilkan kolom {columns.map((name) => <Name key={name}>{name}</Name>)} dari tabel <Name>{exercise.table}</Name>
        </p>
        <Hints hints={exercise.hints} />
      </div>

      <div className="space-y-3.5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <h2 className="title text-[25px]">Data kedai</h2>
          <span className="text-[15px] text-muted">{tables.length} tabel, klik untuk melihat isinya</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {tables.map(({ name }) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === open}
              onClick={() => setOpen(name)}
              className={`min-h-11 border border-ink px-3.5 font-mono text-[15px] ${name === open ? "bg-night text-white" : "hover:bg-paper"}`}
            >
              {name}
            </button>
          ))}
        </div>
        <DataTable
          label={`Isi tabel ${table.name}`}
          columns={table.columns.map((column) => ({ name: column.name, hint: hintOf(column) }))}
          rows={table.rows}
        />
        <p className="text-[15px] text-muted">{table.rows.length} baris. {table.note}</p>
      </div>
    </section>
  );
}

const Name = ({ children }: { children: string }) => (
  <code className="bg-look-night px-2 py-0.5 font-mono text-[15px]">{children}</code>
);

/** Petunjuk dibuka satu per satu. */
function Hints({ hints }: { hints: string[] }) {
  const [shown, setShown] = useState(0);
  return (
    <div className="border-y border-line py-1">
      {shown > 0 && (
        <ol aria-live="polite" className="list-decimal space-y-1 py-2 pl-6">
          {hints.slice(0, shown).map((hint) => <li key={hint}>{hint}</li>)}
        </ol>
      )}
      {shown < hints.length && (
        <button type="button" onClick={() => setShown(shown + 1)} className="min-h-11 font-semibold underline decoration-senja decoration-2 underline-offset-4">
          {shown === 0 ? "Buka petunjuk" : `Buka petunjuk ke-${shown + 1}`}
        </button>
      )}
    </div>
  );
}

function hintOf({ key, references, type }: SavedColumn): string {
  if (key) return "kunci";
  if (references) return `ke ${references}`;
  if (type === "text") return "teks";
  if (type === "date") return "tanggal";
  return /^(integer|bigint|numeric)/.test(type) ? "angka" : type;
}
