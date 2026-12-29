/** Siang atau malam, disimpan di browser. Siang adalah bawaannya. */

const KEY = "barissql:suasana";
/** Sama dengan lamanya transisi di theme.css, ditambah satu bingkai. */
const TURNING = 950;

/** Dijalankan di <head>, sebelum halaman digambar, supaya malamnya tidak didahului kedipan putih. */
export const themeScript = `try{if(localStorage.getItem("${KEY}")==="night")document.documentElement.dataset.theme="night"}catch{}`;

const listeners = new Set<() => void>();
let timer: ReturnType<typeof setTimeout> | undefined;

export const isNight = () => document.documentElement.dataset.theme === "night";

function show(night: boolean) {
  const root = document.documentElement;
  if (night === isNight()) return;
  root.dataset.turning = night ? "night" : "day";
  if (night) root.dataset.theme = "night";
  else delete root.dataset.theme;
  clearTimeout(timer);
  timer = setTimeout(() => { delete root.dataset.turning; }, TURNING);
  listeners.forEach((listener) => listener());
}

export function toggleTheme() {
  show(!isNight());
  try {
    localStorage.setItem(KEY, isNight() ? "night" : "day");
  } catch {
    // Browser menolak menyimpan. Pilihannya bertahan sampai halaman ditutup.
  }
}

export function subscribeTheme(listener: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY || event.key === null) show(event.newValue === "night");
  };
  listeners.add(listener);
  addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    removeEventListener("storage", onStorage);
  };
}
