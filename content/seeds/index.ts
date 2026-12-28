/** Data awal yang bisa dipakai pelajaran. */
import { kedaiSenja } from "./kedai-senja";
import { kedaiSenjaHidden } from "./kedai-senja-hidden";

export const seeds = {
  "kedai-senja": { data: kedaiSenja, hiddenData: kedaiSenjaHidden },
};

export type SeedName = keyof typeof seeds;
