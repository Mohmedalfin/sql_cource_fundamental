/** Pilihan user di menu Pengaturan, disimpan di browser. Tanpa React, supaya bisa dijalankan sebelum halaman hidup. */
import { startTurning } from "@/components/theme";

/**
 * Setelan baru cukup ditambahkan di sini. Pilihan pertama adalah bawaannya.
 * Pilihan lain dipasang di <html> sebagai `data-<nama>`, jadi tampilannya cukup diatur lewat CSS.
 */
export const settings = {
  theme: { key: "barissql:suasana", choices: ["day", "night"] },
  character: { key: "barissql:tokoh", choices: ["block", "cat", "duck", "bread", "robot"] },
  palette: { key: "barissql:warna", choices: ["cafe", "candy", "forest", "contrast"] },
  companion: { key: "barissql:teman", choices: ["orange", "black", "calico", "dog"] },
  speed: { key: "barissql:kecepatan", choices: ["normal", "calm", "fast"] },
} as const;

export type Setting = keyof typeof settings;
export type Choice<Name extends Setting> = (typeof settings)[Name]["choices"][number];

const names = Object.keys(settings) as Setting[];

/** Dijalankan di <head>, sebelum halaman digambar, supaya pilihannya tidak didahului kedipan. */
export const settingsScript = `for(const[n,{key,choices}]of Object.entries(${JSON.stringify(settings)}))try{const v=localStorage.getItem(key);if(choices.indexOf(v)>0)document.documentElement.dataset[n]=v}catch{}`;

export const defaultOf = <Name extends Setting>(name: Name): Choice<Name> => settings[name].choices[0];

/** Isi penyimpanan bisa diubah siapa saja, jadi yang tidak dikenal dianggap bawaan. */
export function readChoice<Name extends Setting>(name: Name, text: string | null | undefined): Choice<Name> {
  const choices: readonly Choice<Name>[] = settings[name].choices;
  return choices.find((choice) => choice === text) ?? defaultOf(name);
}

export const currentChoice = <Name extends Setting>(name: Name) => readChoice(name, document.documentElement.dataset[name]);

const listeners = new Set<() => void>();

function show<Name extends Setting>(name: Name, choice: Choice<Name>) {
  if (choice === currentChoice(name)) return;
  const { dataset } = document.documentElement;
  if (name === "theme") startTurning(choice === "night");
  if (choice === defaultOf(name)) delete dataset[name];
  else dataset[name] = choice;
  listeners.forEach((listener) => listener());
}

export function choose<Name extends Setting>(name: Name, choice: Choice<Name>) {
  show(name, choice);
  try {
    localStorage.setItem(settings[name].key, choice);
  } catch {
    // Browser menolak menyimpan. Pilihannya bertahan sampai halaman ditutup.
  }
}

/** Dipanggil saat pilihannya berganti, juga kalau bergantinya di tab lain. */
export function subscribeSettings(listener: () => void) {
  const onStorage = (event: StorageEvent) => {
    for (const name of names) {
      // `key` kosong berarti seluruh penyimpanan dihapus.
      if (event.key === settings[name].key || event.key === null) show(name, readChoice(name, event.newValue));
    }
  };
  listeners.add(listener);
  addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    removeEventListener("storage", onStorage);
  };
}
