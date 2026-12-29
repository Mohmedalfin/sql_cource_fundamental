"use client";

/** Memutar deretan bingkai. Tiap bingkai tahu berapa milidetik ia tampil. */
import { useCallback, useEffect, useRef, useState } from "react";

const prefersStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function usePlayback<Frame extends { hold: number }>(first: Frame) {
  const [frame, setFrame] = useState(first);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const stop = useCallback(() => clearTimeout(timer.current), []);
  const play = useCallback((frames: Frame[], wait = 0) => {
    clearTimeout(timer.current);
    // Dengan gerak dikurangi, langsung tampilkan keadaan akhirnya.
    if (prefersStill()) return setFrame(frames.at(-1)!);
    const show = (index: number) => {
      setFrame(frames[index]!);
      if (index + 1 < frames.length) timer.current = setTimeout(() => show(index + 1), frames[index]!.hold);
    };
    if (wait) timer.current = setTimeout(() => show(0), wait);
    else show(0);
  }, []);

  useEffect(() => stop, [stop]);
  return { frame, play };
}
