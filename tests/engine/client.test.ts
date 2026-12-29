import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createEngineClient, type WorkerLike } from "../../engine/client";
import type { AnswerCheck } from "../../engine/grade";
import type { FromWorker, ToWorker } from "../../engine/protocol";
import type { Trace } from "../../engine/trace/types";

class FakeWorker implements WorkerLike {
  received: ToWorker[] = [];
  terminated = false;
  onmessage: ((event: { data: FromWorker }) => void) | null = null;
  onerror: (() => void) | null = null;

  postMessage(message: ToWorker) { this.received.push(message); }
  terminate() { this.terminated = true; }

  send(message: FromWorker) { this.onmessage?.({ data: message }); }
  boot() { this.send({ type: "booted" }); this.send({ type: "ready" }); }
  lastRun() { return this.received.filter((m) => m.type === "run").at(-1)!; }
  answer() { this.send({ type: "result", id: this.lastRun().id, trace: trace(this.lastRun().sql) }); }
}

const trace = (sql: string): Trace => ({
  sql, steps: [], result: { columns: [], rows: [] }, coverage: "result_only",
});

let workers: FakeWorker[];
const setup = () =>
  createEngineClient({
    seed: "SEED",
    createWorker: () => {
      const worker = new FakeWorker();
      workers.push(worker);
      return worker;
    },
  });
const tick = (ms = 0) => vi.advanceTimersByTimeAsync(ms);

beforeEach(() => { workers = []; vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });

describe("createEngineClient", () => {
  it("baru memuat database saat pertama kali dipakai", () => {
    setup();
    expect(workers).toHaveLength(0);
  });

  it("mengirim titik simpan, lalu query, dan mengembalikan Trace", async () => {
    const client = setup();
    const result = client.run("SELECT 1");
    await tick();
    workers[0]!.boot();
    await tick();

    expect(workers[0]!.received.map((m) => m.type)).toEqual(["init", "run"]);
    expect(workers[0]!.received[0]).toEqual({ type: "init", seed: "SEED" });
    workers[0]!.answer();
    await expect(result).resolves.toEqual({ ok: true, trace: trace("SELECT 1") });
  });

  it("mengirim jawaban beserta kuncinya, dan mengembalikan penilaiannya", async () => {
    const client = setup();
    const key = { solution: "SELECT 1", ordered: false, hiddenData: "" };
    const result = client.check("SELECT 2", key);
    await tick();
    workers[0]!.boot();
    await tick();

    const sent = workers[0]!.received.at(-1)!;
    expect(sent).toMatchObject({ type: "check", sql: "SELECT 2", key });
    const check: AnswerCheck = { verdict: { status: "correct" }, trace: null, expected: { columns: [], rows: [] }, cause: null };
    workers[0]!.send({ type: "checked", id: (sent as { id: number }).id, check });
    await expect(result).resolves.toEqual({ ok: true, check });
  });

  it("menghentikan penilaian yang terlalu lama", async () => {
    const client = setup();
    const result = client.check("SELECT 2", { solution: "SELECT 1", ordered: false, hiddenData: "" });
    await tick();
    workers[0]!.boot();
    await tick(3_100);

    await expect(result).resolves.toMatchObject({ ok: false, error: { code: "TIMEOUT" } });
    expect(workers[0]!.terminated).toBe(true);
  });

  it("tidak menghitung waktu muat database sebagai waktu query", async () => {
    const client = setup();
    const result = client.run("SELECT 1");
    await tick(20_000);
    workers[0]!.boot();
    await tick(2_900);
    workers[0]!.answer();

    await expect(result).resolves.toMatchObject({ ok: true });
    expect(workers).toHaveLength(1);
  });

  it("menutup worker setelah 3 detik dan membuat yang baru dari titik simpan", async () => {
    const client = setup();
    const slow = client.run("SELECT lambat");
    await tick();
    workers[0]!.boot();
    await tick(2_999);
    expect(workers[0]!.terminated).toBe(false);
    await tick(1);

    await expect(slow).resolves.toMatchObject({ ok: false, error: { code: "TIMEOUT" } });
    expect(workers[0]!.terminated).toBe(true);

    const next = client.run("SELECT 1");
    workers[1]!.boot();
    await tick();
    expect(workers[1]!.received[0]).toEqual({ type: "init", seed: "SEED" });
    workers[1]!.answer();
    await expect(next).resolves.toMatchObject({ ok: true });
  });

  it("menjalankan query satu per satu, jadi waktu antre tidak dihitung", async () => {
    const client = setup();
    const first = client.run("SELECT 1");
    const second = client.run("SELECT 2");
    await tick();
    workers[0]!.boot();
    await tick(2_000);
    expect(workers[0]!.received.filter((m) => m.type === "run")).toHaveLength(1);

    workers[0]!.answer();
    await tick(2_000);
    workers[0]!.answer();

    await expect(first).resolves.toMatchObject({ ok: true });
    await expect(second).resolves.toMatchObject({ ok: true });
  });

  it("meneruskan error database", async () => {
    const client = setup();
    const result = client.run("SELECT x");
    await tick();
    workers[0]!.boot();
    await tick();
    workers[0]!.send({ type: "error", id: workers[0]!.lastRun().id, error: { code: "42703", message: "x" } });

    await expect(result).resolves.toEqual({ ok: false, error: { code: "42703", message: "x" } });
    expect(workers[0]!.terminated).toBe(false);
  });

  it("membuat database baru saat data dikembalikan, dan membatalkan query berjalan", async () => {
    const client = setup();
    const running = client.run("SELECT 1");
    await tick();
    workers[0]!.boot();
    await tick();

    const restored = client.restore();
    await expect(running).resolves.toMatchObject({ ok: false, error: { code: "RESET" } });
    expect(workers[0]!.terminated).toBe(true);
    workers[1]!.boot();
    await expect(restored).resolves.toBeUndefined();
  });

  it("melaporkan gagal muat, lalu mencoba lagi pada query berikutnya", async () => {
    const client = setup();
    const first = client.run("SELECT 1");
    await tick();
    workers[0]!.send({ type: "failed", message: "wasm" });
    await expect(first).resolves.toMatchObject({ ok: false, error: { code: "ENGINE" } });

    const second = client.run("SELECT 1");
    await tick();
    workers[1]!.boot();
    await tick();
    workers[1]!.answer();
    await expect(second).resolves.toMatchObject({ ok: true });
  });

  it("pulih kalau worker mati mendadak", async () => {
    const client = setup();
    const result = client.run("SELECT 1");
    await tick();
    workers[0]!.boot();
    await tick();
    workers[0]!.onerror!();

    await expect(result).resolves.toMatchObject({ ok: false, error: { code: "CRASH" } });
    expect(workers[0]!.terminated).toBe(true);
    expect(workers).toHaveLength(2);
  });

  it("tidak membuat worker lagi setelah ditutup", async () => {
    const client = setup();
    const running = client.run("SELECT 1");
    await tick();
    client.dispose();

    await expect(running).resolves.toMatchObject({ ok: false });
    await expect(client.run("SELECT 1")).resolves.toMatchObject({ ok: false });
    expect(workers).toHaveLength(1);
  });
});
