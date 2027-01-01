"use client";

/** Query contoh yang syaratnya bisa diubah, dan barisnya langsung ikut. Diputar saat mulai terlihat, karena di ponsel letaknya di layar kedua. */
import { useEffect, useState } from "react";
import { formatValue } from "@/stage/read";
import type { MenuRow } from "./data";
import { LIMITS, paradeFrames, passes, restingPlaces, worlds, type Condition, type WorldSize } from "./filter";
import { FilterWorld } from "./filter-world";
import styles from "./landing.module.css";
import { useSeen } from "./use-seen";
import { usePlayback } from "@/features/animation/use-playback";

/** Sama dengan batas di landing.module.css. */
const WIDE = "(min-width: 1241px)";

export function FilterPlayground({ menu }: { menu: MenuRow[] }) {
  const [condition, setCondition] = useState<Condition>({ sign: ">=", amount: 20000 });
  const [size, setSize] = useState<WorldSize>("wide");
  const [section, seen] = useSeen<HTMLElement>();
  const { frame, play } = usePlayback(paradeFrames(restingPlaces(menu, condition))[0]!);
  const shown = menu.slice(0, worlds[size].rows);
  const rest = restingPlaces(shown, condition);

  useEffect(() => {
    const query = matchMedia(WIDE);
    const start = () => {
      const next: WorldSize = query.matches ? "wide" : "narrow";
      setSize(next);
      if (seen) play(paradeFrames(restingPlaces(menu.slice(0, worlds[next].rows), condition)));
    };
    start();
    query.addEventListener("change", start);
    return () => query.removeEventListener("change", start);
  }, [menu, condition, play, seen]);

  const amount = formatValue("harga", condition.amount);
  const change = (difference: number) =>
    setCondition(({ sign, amount: now }) => ({ sign, amount: Math.min(LIMITS.max, Math.max(LIMITS.min, now + difference)) }));
  const names = shown.filter((row) => passes(row.price, condition)).map((row) => row.name);
  const scene = { menu: shown, frame, rest, condition: `WHERE harga ${condition.sign} ${amount}` };

  return (
    <section ref={section} className={styles.world} aria-label="Contoh query yang bisa diubah">
      <div className={styles.queryCard}>
        <div className={styles.query}>
          <div><b>SELECT</b> nama, harga</div>
          <div><b>FROM</b> menu</div>
          <div className={styles.where}>
            <span><b>WHERE</b> harga</span>
            <button
              type="button"
              className={styles.key}
              aria-label={`Ganti tanda pembanding, sekarang ${condition.sign === ">" ? "lebih dari" : "lebih dari atau sama dengan"}`}
              onClick={() => setCondition(({ sign, amount: now }) => ({ sign: sign === ">" ? ">=" : ">", amount: now }))}
            >
              {condition.sign}
            </button>
            <span className={styles.stepper}>
              <button type="button" className={styles.key} aria-label="Kurangi harga" disabled={condition.amount <= LIMITS.min} onClick={() => change(-LIMITS.step)}>−</button>
              <span className={styles.amount}>{amount}</span>
              <button type="button" className={styles.key} aria-label="Tambah harga" disabled={condition.amount >= LIMITS.max} onClick={() => change(LIMITS.step)}>+</button>
            </span>
          </div>
        </div>
        <p className={styles.hint}>Ubah syaratnya, barisnya langsung ikut.</p>
        <span className={styles.srOnly} role="status">
          {names.length ? `Lolos: ${names.join(", ")}.` : "Tidak ada yang lolos."}
        </span>
      </div>
      <FilterWorld world={worlds.wide} className={styles.wideOnly} {...scene} />
      <FilterWorld world={worlds.narrow} className={styles.narrowOnly} {...scene} />
    </section>
  );
}
