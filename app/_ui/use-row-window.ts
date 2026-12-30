/** Bagian tabel yang terlihat di panggung. Gulirnya milik browser, dan barisnya pindah satu baris utuh. */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { follow } from "../../stage/process";

const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

type Options = {
  step: number;
  /** Baris yang harus terlihat, atau null kalau tidak ada yang khusus. */
  focus: number | null;
  /** Baris yang ditanyakan user. */
  asked: string | null;
  filled: number;
};

export function useRowWindow({ step, focus, asked, filled }: Options) {
  const port = useRef<HTMLDivElement>(null);
  /** Setinggi baris yang terlihat, dan isinya setinggi satu baris. Ukurannya dihitung CSS. */
  const ruler = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState<number | null>(null);
  const [from, setFrom] = useState(0);
  const last = useRef({ step, asked, from: 0 });
  /** User sedang melihat baris lain, jadi jangan digeser sampai langkahnya berganti. */
  const held = useRef(false);

  const heightOf = () => (ruler.current!.firstElementChild as HTMLElement).getBoundingClientRect().height;

  const moveTo = useCallback((next: number) => {
    last.current.from = next;
    port.current!.scrollTop = next * heightOf();
    setFrom(next);
  }, []);

  useBrowserLayoutEffect(() => {
    const measure = () => {
      const height = heightOf();
      // Tab yang sedang disembunyikan tidak punya ukuran.
      if (height > 0) setVisible(Math.round(ruler.current!.getBoundingClientRect().height / height));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(ruler.current!);
    // Tinggi totalnya bisa sama walau tinggi satu barisnya berubah.
    observer.observe(ruler.current!.firstElementChild!);
    return () => observer.disconnect();
  }, []);

  useBrowserLayoutEffect(() => {
    const changed = last.current.step !== step;
    if (changed) {
      last.current.step = step;
      held.current = false;
    }
    const asking = asked !== null && asked !== last.current.asked;
    last.current.asked = asked;
    if (visible === null) return;
    if (asking && focus !== null) {
      // Baris yang sudah terlihat tidak digeser, supaya tidak lari dari penunjuk.
      const first = last.current.from;
      if (focus >= first && focus < first + visible) return;
      held.current = false;
    }
    if (held.current) return;
    const start = changed ? 0 : last.current.from;
    moveTo(follow({ from: start, visible, filled }, focus ?? start + 1));
  }, [step, focus, asked, filled, visible, moveTo]);

  const onScroll = useCallback(() => {
    const height = heightOf();
    if (height === 0) return;
    const next = Math.round(port.current!.scrollTop / height);
    const most = visible === null ? 0 : Math.max(0, filled - visible);
    last.current.from = Math.min(next, most);
    setFrom(last.current.from);
  }, [filled, visible]);

  const hold = useCallback(() => { held.current = true; }, []);
  const page = useCallback((direction: 1 | -1) => {
    hold();
    const most = Math.max(0, filled - (visible ?? filled));
    const next = Math.max(0, Math.min(most, last.current.from + direction * Math.max(1, (visible ?? 1) - 1)));
    // Tombolnya hilang di ujung tabel, jadi fokusnya pindah ke tabelnya.
    if (next === 0 || next === most) port.current!.focus({ preventScroll: true });
    moveTo(next);
  }, [filled, visible, hold, moveTo]);

  // `until`: tempat pertama di bawah yang terlihat.
  return { port, ruler, from, until: visible === null ? Infinity : from + visible, onScroll, hold, page };
}
