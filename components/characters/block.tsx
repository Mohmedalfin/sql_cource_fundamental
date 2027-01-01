/** Balok bermata, tokoh bawaan. Di kolam berkacamata hitam. */
import type { Character } from "./character";
import { Cheeks, flatEyes, FlatSunglasses, Front, roundEyes, Smile, Sunglasses } from "./parts";

export const block: Character = {
  iso: {
    head: (mood) => <Front><Smile sad={mood === "sad"} /><Cheeks /></Front>,
    eyes: roundEyes,
    gear: <Sunglasses />,
  },
  flat: {
    eyes: (mood) => (mood === "pool" ? <FlatSunglasses /> : flatEyes(mood)),
  },
};
