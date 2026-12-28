"use client";

/** Halaman uji Fase 0: query masuk, Trace keluar. Belum ada animasi. */
import { useCallback, useEffect, useRef, useState } from "react";
import { kedaiSenja } from "../../content/seeds/kedai-senja";
import { createEngineClient, type EngineClient, type RunResult } from "../../engine/client";

const example = `SELECT p.kota, SUM(o.total) AS penjualan, SUM(i.jumlah) AS gelas
FROM pesanan o
JOIN pelanggan p ON p.id = o.pelanggan_id
JOIN item_pesanan i ON i.pesanan_id = o.id
GROUP BY p.kota`;

type Status = "Database belum dimuat" | "Memuat database…" | "Menjalankan…" | "Siap";

export function EngineTester() {
  const client = useRef<EngineClient | null>(null);
  const [sql, setSql] = useState(example);
  const [status, setStatus] = useState<Status>("Database belum dimuat");
  const [result, setResult] = useState<RunResult | null>(null);

  useEffect(() => {
    client.current = createEngineClient({ seed: kedaiSenja });
    return () => client.current?.dispose();
  }, []);

  const load = useCallback(async (start: (engine: EngineClient) => Promise<void>) => {
    setStatus("Memuat database…");
    try {
      await start(client.current!);
      setStatus("Siap");
    } catch {
      setStatus("Database belum dimuat");
    }
  }, []);

  const run = async () => {
    setResult(null);
    setStatus("Menjalankan…");
    const outcome = await client.current!.run(sql);
    setResult(outcome);
    // Setelah dihentikan, database pengganti masih dimuat.
    if (!outcome.ok && ["TIMEOUT", "CRASH", "ENGINE"].includes(outcome.error.code)) {
      void load((engine) => engine.ready());
    } else {
      setStatus("Siap");
    }
  };

  const restore = () => {
    setResult(null);
    void load((engine) => engine.restore());
  };

  return (
    <>
      <textarea
        aria-label="Query SQL"
        rows={8}
        spellCheck={false}
        value={sql}
        onChange={(event) => setSql(event.target.value)}
        onFocus={() => {
          // Database baru dimuat saat user mulai menulis.
          if (status === "Database belum dimuat") void load((engine) => engine.ready());
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
            event.preventDefault();
            void run();
          }
        }}
      />
      <p>
        <button type="button" onClick={() => void run()}>Jalankan</button>
        <button type="button" onClick={restore}>Kembalikan data</button>
        <span role="status">{status}</span>
      </p>
      {result && <Outcome result={result} />}
    </>
  );
}

function Outcome({ result }: { result: RunResult }) {
  if (!result.ok) {
    return (
      <p role="alert">
        Error <code data-testid="error-code">{result.error.code}</code>: {result.error.message}
      </p>
    );
  }
  const { trace } = result;
  return (
    <>
      <p>
        Cakupan: <code data-testid="coverage">{trace.coverage}</code>
        {trace.unsupported && <> — {trace.unsupported}</>}
      </p>
      {trace.steps.length > 0 && (
        <ol data-testid="steps">
          {trace.steps.map((step) => (
            <li key={step.id}>
              {step.kind}: {step.stats.rowsIn} baris masuk, {step.stats.rowsOut} keluar
            </li>
          ))}
        </ol>
      )}
      <table data-testid="result">
        <thead>
          <tr>
            {trace.result.columns.map((column, i) => (
              <th key={i}>{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {trace.result.rows.slice(0, 200).map((row, i) => (
            <tr key={i}>
              {row.map((value, j) => (
                <td key={j}>{value === null ? <em>NULL</em> : String(value)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <details>
        <summary>Trace (JSON)</summary>
        <pre>{JSON.stringify(trace, null, 2)}</pre>
      </details>
    </>
  );
}
