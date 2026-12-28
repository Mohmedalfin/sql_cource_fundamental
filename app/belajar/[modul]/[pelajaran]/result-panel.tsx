/** Hasil yang diminta dan hasil user, dengan baris yang berbeda ditandai. */
import type { CheckResult } from "../../../../engine/client";
import type { QueryResult } from "../../../../engine/database";
import { DataTable } from "../../../_ui/data-table";
import { explainCheck, explainError, type Message } from "../../../_ui/messages";

export type Attempt = { sql: string; result: CheckResult };
export type ResultTab = "wanted" | "yours";

const tabs: Record<ResultTab, string> = { wanted: "Hasil yang diminta", yours: "Hasilmu" };

type Props = {
  attempt: Attempt | null;
  expected: QueryResult;
  takeaway: string;
  tab: ResultTab;
  onTab: (tab: ResultTab) => void;
  className: string;
};

export function ResultPanel({ attempt, expected, takeaway, tab, onTab, className }: Props) {
  return (
    <section aria-label="Hasil" className={`flex min-w-0 flex-1 flex-col lg:border-l-[1.5px] lg:border-ink ${className}`}>
      <div className="flex border-b-[1.5px] border-ink bg-paper">
        {(Object.keys(tabs) as ResultTab[]).map((name, i) => (
          <button
            key={name}
            type="button"
            aria-pressed={tab === name}
            onClick={() => onTab(name)}
            className={`min-h-12 flex-1 px-3 font-semibold ${i ? "border-l-[1.5px] border-dashed border-ink" : ""} ${tab === name ? "bg-open" : ""}`}
          >
            {tabs[name]}
          </button>
        ))}
      </div>
      {tab === "wanted" ? (
        <div className="space-y-3.5 px-4 pt-5 pb-6 md:px-[22px]">
          <p className="text-muted">Query-mu benar kalau hasilnya sama dengan tabel ini.</p>
          <Result label={tabs.wanted} result={expected} />
        </div>
      ) : (
        <Yours attempt={attempt} expected={expected} takeaway={takeaway} />
      )}
    </section>
  );
}

function Yours({ attempt, expected, takeaway }: Pick<Props, "attempt" | "expected" | "takeaway">) {
  const check = attempt?.result.ok ? attempt.result.check : null;
  const message = !attempt
    ? null
    : attempt.result.ok
      ? explainCheck(attempt.result.check, attempt.sql, takeaway)
      : explainError(attempt.result.error);
  const difference = check?.verdict.status === "wrong" ? check.verdict.difference : null;

  return (
    <>
      <div role="status">{message && <Verdict message={message} />}</div>
      {!attempt && <p className="px-5 py-12 text-center text-lg">Belum ada hasil. Tulis query, lalu tekan Jalankan.</p>}
      {check?.trace && (
        <div className="grid gap-x-7 gap-y-6 px-4 pt-5 pb-6 md:grid-cols-2 md:px-[22px]">
          <Result
            label={tabs.yours}
            result={check.trace.result as QueryResult}
            marked={difference && { rows: difference.extra, meaning: "tidak diminta" }}
          />
          <Result
            label={tabs.wanted}
            result={expected}
            marked={difference && { rows: difference.missing, meaning: "hilang dari hasilmu" }}
          />
        </div>
      )}
    </>
  );
}

function Result({ label, result, marked }: { label: string; result: QueryResult; marked?: { rows: number[]; meaning: string } | null }) {
  return (
    <div className="min-w-0">
      <p className="mb-2 flex justify-between gap-3">
        <span className="font-semibold">{label}</span>
        <span className="text-muted">{result.rows.length} baris</span>
      </p>
      <DataTable label={label} columns={result.columns.map((name) => ({ name }))} rows={result.rows} marked={marked ?? undefined} />
    </div>
  );
}

const tones = { pass: "bg-pass", problem: "bg-bad-soft", note: "bg-paper border-b border-line" };

function Verdict({ message }: { message: Message }) {
  return (
    <div className={`px-4 py-3.5 md:px-[22px] ${tones[message.tone]}`}>
      <p className="title text-2xl">{message.title}</p>
      <p className="mt-1 text-pretty">{message.detail}</p>
      {message.original && <p className="mt-2 font-mono text-sm break-words text-muted">{message.original}</p>}
    </div>
  );
}
