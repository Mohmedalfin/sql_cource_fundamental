"use client";

import { useSyncExternalStore } from "react";
import { isNight, subscribeTheme, toggleTheme } from "./theme";
import styles from "./theme-toggle.module.css";

/** Matahari di siang hari, bulan di malam hari. Gambarnya mengikuti CSS, jadi sudah benar sebelum halaman hidup. */
export function ThemeToggle() {
  const night = useSyncExternalStore(subscribeTheme, isNight, () => false);
  return (
    <button type="button" className={styles.toggle} aria-label="Mode malam" aria-pressed={night} onClick={toggleTheme}>
      <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
        <g className={styles.sun}>
          <circle cx="13" cy="13" r="5.6" fill="var(--sky-sun)" />
          <path d="M13 1.8v3M13 21.2v3M1.8 13h3M21.2 13h3M5.1 5.1l2.1 2.1M18.8 18.8l2.1 2.1M5.1 20.9l2.1-2.1M18.8 7.2l2.1-2.1" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        </g>
        <path className={styles.moon} d="M21.5 15.6A9.3 9.3 0 1 1 10.4 4.5a7.4 7.4 0 0 0 11.1 11.1z" fill="var(--sky-moon)" />
      </svg>
    </button>
  );
}
