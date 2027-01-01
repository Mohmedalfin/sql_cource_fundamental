"use client";

/** Satu setelan dan pilihannya. Kotak-kotak bergambar, atau satu ruas bersambung untuk pilihan yang singkat. */
import type { ReactNode } from "react";
import { choose, type Choice, type Setting } from "@/components/settings/settings";
import { useSetting } from "@/components/settings/use-setting";
import styles from "./choices.module.css";

type Option = { label: string; picture?: ReactNode };
type Props<Name extends Setting> = {
  setting: Name;
  title: string;
  look: "tiles" | "segments";
  /** Urutannya adalah urutan tampilnya, dan setiap pilihan harus punya nama. */
  options: Record<Choice<Name>, Option>;
  children?: ReactNode;
};

export function Choices<Name extends Setting>({ setting, title, look, options, children }: Props<Name>) {
  const current = useSetting(setting);
  return (
    <fieldset className={styles.choices}>
      <legend>{title}</legend>
      <div className={styles[look]}>
        {(Object.entries(options) as [Choice<Name>, Option][]).map(([choice, { label, picture }]) => (
          <label key={choice}>
            <input type="radio" name={setting} checked={choice === current} onChange={() => choose(setting, choice)} />
            {picture}
            {label}
          </label>
        ))}
      </div>
      {children}
    </fieldset>
  );
}
