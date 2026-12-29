"use client";

/** Satu database untuk seluruh pelajaran, supaya tidak dimuat ulang di tiap soal. */
import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode } from "react";
import { createEngineClient, type EngineClient } from "../../../../engine/client";

const EngineContext = createContext<(() => EngineClient) | null>(null);

export function EngineProvider({ seed, children }: { seed: string; children: ReactNode }) {
  const client = useRef<EngineClient | null>(null);
  // Databasenya sendiri baru dimuat saat dipakai pertama kali.
  const open = useCallback(() => (client.current ??= createEngineClient({ seed })), [seed]);

  useEffect(() => () => {
    client.current?.dispose();
    client.current = null;
  }, [seed]);

  return <EngineContext value={open}>{children}</EngineContext>;
}

export const useEngine = () => useContext(EngineContext)!;
