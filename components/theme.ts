/** Pergantian siang dan malam. Pilihannya disimpan oleh components/settings/settings.ts. */

/** Sama dengan lamanya transisi di theme.css, ditambah satu bingkai. */
const TURNING = 950;

let timer: ReturnType<typeof setTimeout> | undefined;

/** Memasang data-turning selama warnanya berganti. Gerakannya ada di theme.css. */
export function startTurning(toNight: boolean) {
  const { dataset } = document.documentElement;
  dataset.turning = toNight ? "night" : "day";
  clearTimeout(timer);
  timer = setTimeout(() => { delete dataset.turning; }, TURNING);
}
