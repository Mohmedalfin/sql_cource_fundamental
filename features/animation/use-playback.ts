"use client";

/** Memutar deretan bingkai. Tiap bingkai tahu berapa milidetik ia tampil pada kecepatan normal. */
import { useCallback, useEffect, useRef, useState } from "react";
import { animationRate } from "@/components/settings/animation-speed";

const prefersStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function usePlayback<Frame extends { hold: number }>(first: Frame) {
  const [frame, setFrame] = useState(first);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const stop = useCallback(() => clearTimeout(timer.current), []);
  /** `onEnd` dipanggil saat bingkai terakhir tampil. */
  const play = useCallback((frames: Frame[], wait = 0, onEnd?: () => void) => {
    clearTimeout(timer.current);
    // Dengan gerak dikurangi, langsung tampilkan keadaan akhirnya.
    if (prefersStill()) {
      setFrame(frames.at(-1)!);
      return onEnd?.();
    }
    const show = (index: number) => {
      setFrame(frames[index]!);
      if (index + 1 < frames.length) timer.current = setTimeout(() => show(index + 1), frames[index]!.hold / animationRate());
      else onEnd?.();
    };
    if (wait) timer.current = setTimeout(() => show(0), wait / animationRate());
    else show(0);
  }, []);

  useEffect(() => stop, [stop]);
  return { frame, play };
}
