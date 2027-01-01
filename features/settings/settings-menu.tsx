/** Tombol Pengaturan di kepala tiap layar, dan menunya. Dibuka tutup oleh browser lewat popover, tanpa JavaScript. */
import type { ReactNode } from "react";
import { companions } from "@/components/companion";
import { Choices } from "./choices";
import { Preview } from "./preview";
import styles from "./settings-menu.module.css";

const MENU = "pengaturan";

export const SettingsMenu = () => (
  <>
    <button type="button" className={styles.opener} aria-label="Pengaturan" popoverTarget={MENU}>
      <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
          <path d="M4 8h8.500M19.5 8H24M4 20h4.500M15.5 20H24" /><circle cx="16" cy="8" r="3.4" /><circle cx="12" cy="20" r="3.4" />
        </g>
      </svg>
    </button>
    <div id={MENU} popover="auto" role="dialog" aria-labelledby={`${MENU}-judul`} className={styles.menu}>
      <div className={styles.head}>
        <h2 id={`${MENU}-judul`}>Pengaturan</h2>
        <button type="button" aria-label="Tutup pengaturan" popoverTarget={MENU} popoverTargetAction="hide">
          <svg width="24" height="24" viewBox="0 0 28 28" aria-hidden="true">
            <path d="M8 8l12 12M20 8 8 20" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <Preview />
      <Choices setting="companion" title="Teman di kedai" look="tiles" options={{
        orange: { label: "Oranye", picture: <Portrait>{companions.orange()}</Portrait> },
        black: { label: "Hitam", picture: <Portrait>{companions.black()}</Portrait> },
        calico: { label: "Belang", picture: <Portrait>{companions.calico()}</Portrait> },
        dog: { label: "Anjing", picture: <Portrait>{companions.dog()}</Portrait> },
      }} />
      <Choices setting="speed" title="Kecepatan animasi" look="segments" options={{
        calm: { label: "Santai" }, normal: { label: "Normal" }, fast: { label: "Cepat" },
      }}>
        <p className={styles.still}>Perangkatmu meminta gerakan dikurangi, jadi animasinya dimatikan.</p>
      </Choices>
      <Choices setting="theme" title="Suasana" look="segments" options={{
        day: { label: "Siang", picture: <SunIcon /> }, night: { label: "Malam", picture: <MoonIcon /> },
      }} />
    </div>
  </>
);

const Portrait = ({ children }: { children: ReactNode }) => <svg viewBox="86 28 92 78" aria-hidden="true">{children}</svg>;

const SunIcon = () => (
  <svg viewBox="0 0 26 26" aria-hidden="true">
    <circle cx="13" cy="13" r="5.6" fill="var(--sky-sun)" stroke="currentColor" strokeWidth="1.6" />
    <path d="M13 1.800v3M13 21.200v3M1.8 13h3M21.2 13h3M5.1 5.100l2.1 2.100M18.8 18.800l2.1 2.100M5.1 20.900l2.1-2.100M18.8 7.200l2.1-2.1" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

const MoonIcon = () => (
  <svg viewBox="0 0 26 26" aria-hidden="true">
    <path d="M21.5 15.600A9.3 9.3 0 1 1 10.4 4.500a7.4 7.4 0 0 0 11.1 11.100z" fill="var(--sky-moon)" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);
