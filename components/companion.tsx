/** Teman yang menunggu kopi di kedai. Semuanya duduk di tempat yang sama, jadi bisa saling menggantikan. */
import type { ReactNode } from "react";
import { companionColors as colors, INK } from "./iso/colors";
import type { Choice } from "./settings/settings";
import styles from "./companion.module.css";

const TAIL = "M143 100c22 0 24-16 18-26-3-6 5-10 9-3 9 18 0 37-22 37z";
const BODY = "M98 104c-3-22 4-34 12-40-5-8-5-16-3-27l9 8q7-2 14 0l9-8c2 12 1 20-4 27 12 7 17 22 16 40z";

type CatProps = { fur: string; line: string; tail?: string; eyes?: string; children?: ReactNode };

const Cat = ({ fur, line, tail = fur, eyes = INK, children }: CatProps) => (
  <>
    <path className={styles.tail} d={TAIL} fill={tail} />
    <path d={BODY} fill={fur} />
    {children}
    <path d="M116 53h.1M129 53h.1" stroke={eyes} strokeWidth="5" strokeLinecap="round" />
    <path d="M119 104V84M130 104V84" stroke={line} strokeWidth="3" strokeLinecap="round" />
  </>
);

/** Bercak di telinga kiri, telinga kanan, punggung, lalu paha. */
const Patches = () => (
  <>
    <path d="M107 37l9 8q3-1 6-1c0 9-4 15-13 15-4-7-4-13-2-22z" fill={colors.calico.patch} />
    <path d="M139 37l-9 8q-.8-.2-1.5-.3c1 3.5 6 5 10.5 4.5.3-4 .4-8 0-12.200z" fill={colors.calico.dark} />
    <path d="M151 104c1-14-3-26-10-34-7 4-9 14-4 21 3 5 7 9 7 13z" fill={colors.calico.dark} />
    <path d="M98 104c-1-9 0-16 2-22 8 0 12 6 11 12-1 5-4 7-4 10z" fill={colors.calico.patch} />
  </>
);

const Dog = () => (
  <>
    <path className={styles.tail} d="M143 101c13 0 16-10 20-20 2-5 9-3 8 3-3 15-11 24-28 24z" fill={colors.dog.fur} />
    <path d="M98 104c-3-22 2-32 8-38-4-4-5-9-5-14 0-12 9-19 22-19s22 7 22 19c0 6-2 11-6 15 7 7 10 20 9 37z" fill={colors.dog.fur} />
    <path d="M104 38c-9-1-14 7-14 17 0 7 3 12 8 12s7-12 9-24zM142 38c9-1 14 7 14 17 0 7-3 12-8 12s-7-12-9-24z" fill={colors.dog.ear} />
    <ellipse cx="123" cy="59" rx="11" ry="8" fill={colors.dog.muzzle} />
    <path d="M118 54h10l-5 5z" fill={INK} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    <path d="M119 63q4 3 8 0" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
    <path d="M114 48h.1M132 48h.1" stroke={INK} strokeWidth="5" strokeLinecap="round" />
    <path d="M118 104V86M130 104V86" stroke={colors.dog.ear} strokeWidth="3" strokeLinecap="round" />
    <path d="M107 69q16 8 32 0v6q-16 8-32 0z" fill={colors.dog.collar} />
    <circle cx="123" cy="78" r="3.6" fill={colors.dog.tag} />
  </>
);

/** Teman baru: gambar di sini, pilihannya di settings.ts, kapan tampilnya di companion.module.css. */
export const companions: Record<Choice<"companion">, () => ReactNode> = {
  orange: () => <Cat {...colors.orange} />,
  black: () => <Cat fur="var(--sky-dark-fur)" line="var(--sky-dark-fur-line)" eyes={colors.darkEyes} />,
  calico: () => <Cat fur={colors.calico.fur} line={colors.calico.line} tail={colors.calico.patch}><Patches /></Cat>,
  dog: () => <Dog />,
};

/** Semuanya digambar dan CSS memilih satu, supaya sudah benar sebelum halaman hidup. */
export const Companion = () => (
  <>
    {Object.entries(companions).map(([name, draw]) => <g key={name} className={styles.companion} data-name={name}>{draw()}</g>)}
  </>
);
