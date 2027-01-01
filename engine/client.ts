/** Kirim query ke worker, jaga batas waktu, dan buat ulang worker dari titik simpan. */
import type { AnswerCheck, AnswerKey } from "./grade";
import type { FromWorker, Job, QueryError, ToWorker } from "./protocol";
import type { Trace } from "./trace/types";

type Failure = { ok: false; error: QueryError };
export type RunResult = { ok: true; trace: Trace } | Failure;
export type CheckResult = { ok: true; check: AnswerCheck } | Failure;

type Answer = Extract<FromWorker, { type: "result" | "checked" }>;
type Outcome = { ok: true; answer: Answer } | Failure;

export interface WorkerLike {
  postMessage(message: ToWorker): void;
  terminate(): void;
  onmessage: ((event: { data: FromWorker }) => void) | null;
  onerror: ((event?: unknown) => void) | null;
}

export type EngineClientOptions = {
  /** SQL titik simpan: data awal database. */
  seed: string;
  createWorker?: () => WorkerLike;
  queryTimeoutMs?: number;
  /** Unduhannya sekitar 6 MB, dan internet user bisa pelan. */
  loadTimeoutMs?: number;
};

const errors = {
  TIMEOUT: "Query dihentikan karena berjalan lebih dari 3 detik. Data dikembalikan ke titik simpan.",
  RESET: "Query dibatalkan karena data dikembalikan.",
  CRASH: "Database berhenti mendadak. Data dikembalikan ke titik simpan.",
  ENGINE: "Periksa koneksi internetmu, lalu jalankan lagi.",
} as const;

type Code = keyof typeof errors;
const failure = (code: Code): Failure => ({ ok: false, error: { code, message: errors[code] } });

const createBrowserWorker = () =>
  new Worker(new URL("./worker.ts", import.meta.url), { type: "module" }) as unknown as WorkerLike;

/** Satu worker dengan databasenya, dari dibuat sampai ditutup. */
function openSession(options: EngineClientOptions, onBroken: (code: Code) => void) {
  const worker = (options.createWorker ?? createBrowserWorker)();
  let nextId = 0;
  let pending: { id: number; finish: (outcome: Outcome) => void } | null = null;
  let settleReady: { resolve: () => void; reject: (code: Code) => void };

  const ready = new Promise<void>((resolve, reject) => {
    settleReady = { resolve, reject };
  });
  ready.catch(() => {});
  const loadTimer = setTimeout(() => onBroken("ENGINE"), options.loadTimeoutMs ?? 180_000);
  let loaded = false;

  worker.onmessage = ({ data }) => {
    if (data.type === "booted") worker.postMessage({ type: "init", seed: options.seed });
    else if (data.type === "ready") {
      loaded = true;
      clearTimeout(loadTimer);
      settleReady.resolve();
    } else if (data.type === "failed") onBroken("ENGINE");
    else if (pending && data.id === pending.id) {
      pending.finish(data.type === "error" ? { ok: false, error: data.error } : { ok: true, answer: data });
    }
  };
  worker.onerror = () => onBroken(loaded ? "CRASH" : "ENGINE");

  return {
    ready,
    send(job: Job): Promise<Outcome> {
      const id = ++nextId;
      return new Promise((resolve) => {
        const timer = setTimeout(() => onBroken("TIMEOUT"), options.queryTimeoutMs ?? 3_000);
        pending = {
          id,
          finish: (outcome) => {
            clearTimeout(timer);
            pending = null;
            resolve(outcome);
          },
        };
        worker.postMessage({ ...job, id });
      });
    },
    close(code: Code) {
      clearTimeout(loadTimer);
      worker.onmessage = null;
      worker.onerror = null;
      worker.terminate();
      pending?.finish(failure(code));
      settleReady.reject(code);
    },
  };
}

export function createEngineClient(options: EngineClientOptions) {
  let session: ReturnType<typeof openSession> | null = null;
  let queue: Promise<unknown> = Promise.resolve();
  let disposed = false;

  const close = (code: Code) => {
    const closing = session;
    session = null;
    closing?.close(code);
  };

  const open = () => {
    session ??= openSession(options, (code) => {
      close(code);
      // Database pengganti langsung disiapkan. Gagal muat tidak diulang sendiri.
      if (code !== "ENGINE") open();
    });
    return session;
  };

  const execute = async (job: Job): Promise<Outcome> => {
    for (;;) {
      if (disposed) return failure("RESET");
      const current = open();
      try {
        await current.ready;
      } catch (code) {
        if (code === "RESET") continue;
        return failure(code as Code);
      }
      if (current !== session) continue;
      return current.send(job);
    }
  };

  /** Dijalankan satu per satu, jadi batas waktu hanya menghitung query itu sendiri. */
  const enqueue = (job: Job): Promise<Outcome> => {
    const outcome = queue.then(() => execute(job));
    queue = outcome;
    return outcome;
  };

  return {
    /** Muat database sekarang, misalnya saat user mulai menulis. */
    ready: (): Promise<void> => open().ready,

    async run(sql: string): Promise<RunResult> {
      const outcome = await enqueue({ type: "run", sql });
      if (!outcome.ok) return outcome;
      return { ok: true, trace: (outcome.answer as Extract<Answer, { type: "result" }>).trace };
    },

    /** Jalankan dan nilai jawaban soal. */
    async check(sql: string, key: AnswerKey): Promise<CheckResult> {
      const outcome = await enqueue({ type: "check", sql, key });
      if (!outcome.ok) return outcome;
      return { ok: true, check: (outcome.answer as Extract<Answer, { type: "checked" }>).check };
    },

    /** "Kembalikan data": buang database dan mulai lagi dari titik simpan. */
    restore(): Promise<void> {
      close("RESET");
      return open().ready;
    },

    dispose() {
      disposed = true;
      close("RESET");
    },
  };
}

export type EngineClient = ReturnType<typeof createEngineClient>;
