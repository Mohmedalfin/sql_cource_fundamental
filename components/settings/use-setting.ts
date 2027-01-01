"use client";

import { useSyncExternalStore } from "react";
import { currentChoice, defaultOf, subscribeSettings, type Setting } from "./settings";

/** Pilihan yang sedang berlaku. Di server pilihannya belum diketahui dan dianggap bawaan. */
export const useSetting = <Name extends Setting>(name: Name) =>
  useSyncExternalStore(subscribeSettings, () => currentChoice(name), () => defaultOf(name));
