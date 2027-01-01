/** Balok bermata, tokoh bawaan. Di kolam berkacamata hitam. */
import type { Character } from "./character";
import { Cheeks, flatEyes, flatSunglasses, Front, roundEyes, Smile, sunglasses } from "./parts";

export const block: Character = {
  iso: {
    head: (mood) => <Front><Smile sad={mood === "sad"} /><Cheeks /></Front>,
    eyes: roundEyes,
    gear: sunglasses,
  },
  flat: {
    eyes: (mood) => (mood === "pool" ? flatSunglasses : flatEyes(mood)),
  },
};
