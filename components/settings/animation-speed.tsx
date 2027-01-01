"use client";

/** Kecepatan animasi pilihan user, berlaku untuk semua gerakan CSS tanpa mengubah CSS-nya satu per satu. */
import { useEffect } from "react";
import { currentChoice, subscribeSettings, type Choice } from "./settings";

const rates: Record<Choice<"speed">, number> = { calm: 0.6, normal: 1, fast: 1.8 };

/** Berapa kali lebih cepat dari biasanya. Jeda yang dihitung JavaScript dibagi angka ini. */
export const animationRate = () => rates[currentChoice("speed")];

/** Pergantian siang dan malam dihitung dengan jam di theme.ts, jadi kecepatannya tetap. */
const turning = () => "turning" in document.documentElement.dataset;

function follow(animations: Animation[]) {
  const rate = animationRate();
  for (const animation of animations) if (animation.playbackRate !== rate) animation.updatePlaybackRate(rate);
}

function onStart(event: AnimationEvent | TransitionEvent) {
  // Gerakan baru selalu mulai dengan kecepatan biasa.
  if (turning() || animationRate() === 1) return;
  // Gerakan ::before dan ::after hanya ikut terdaftar dengan `subtree`.
  follow((event.target as Element).getAnimations({ subtree: event.pseudoElement !== "" }));
}

/** Dipasang sekali di layout. */
export function AnimationSpeed() {
  useEffect(() => {
    const followAll = () => { if (!turning()) follow(document.getAnimations()); };
    followAll();
    document.addEventListener("animationstart", onStart);
    document.addEventListener("transitionrun", onStart);
    const stop = subscribeSettings(followAll);
    return () => {
      document.removeEventListener("animationstart", onStart);
      document.removeEventListener("transitionrun", onStart);
      stop();
    };
  }, []);
  return null;
}
