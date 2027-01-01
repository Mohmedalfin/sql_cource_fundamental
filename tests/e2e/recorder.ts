import type { Page } from "@playwright/test";

export type Shot = { caption: string; lit: string; verdict: boolean };

/**
 * Merekam panggung setiap kali layarnya berubah. Kalimat tiap baris hanya tampil 0,4 detik,
 * lebih singkat dari jeda pemeriksaan expect(), jadi tidak bisa ditunggu satu per satu.
 * Panggil sebelum goto(). `lit`: bagian query yang sedang disorot.
 */
export async function recordStage(page: Page) {
  await page.addInitScript(() => {
    const shots: Shot[] = [];
    Object.assign(window, { stageShots: shots });
    const textOf = (selector: string) => document.querySelector(selector)?.textContent ?? "";
    new MutationObserver(() => {
      const shot = {
        caption: textOf("p[class*=caption]"),
        lit: textOf(".cm-lit, span[data-current]"),
        verdict: textOf("[role=status]") !== "",
      };
      if (shot.caption && JSON.stringify(shot) !== JSON.stringify(shots.at(-1))) shots.push(shot);
    }).observe(document, { subtree: true, childList: true, characterData: true, attributes: true });
  });
  return () => page.evaluate(() => (window as unknown as { stageShots: Shot[] }).stageShots);
}
