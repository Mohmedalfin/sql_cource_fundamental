"use client";

import { useEffect, useRef, useState } from "react";

/** Menjadi true saat sepertiga elemennya pertama kali terlihat, lalu tetap true. */
export function useSeen<Seen extends HTMLElement>() {
  const target = useRef<Seen>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      setSeen(true);
    }, { threshold: 0.35 });
    observer.observe(target.current!);
    return () => observer.disconnect();
  }, []);

  return [target, seen] as const;
}
