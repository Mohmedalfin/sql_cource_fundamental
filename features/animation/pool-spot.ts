/** Tempat dari stage/pool.ts menjadi variabel CSS: --wide-x, --slim-x, dan seterusnya, untuk laptop dan ponsel. */
import type { CSSProperties } from "react";
import type { Place, PoolPlan } from "@/stage/pool";

type Plans = { wide: PoolPlan; narrow: PoolPlan };

/** `gone`: kolamnya diganti perayaan. `seat`: nomor barisnya di atas nampan kecil. */
export function spotStyle(pool: Plans | null, key: string, gone: boolean, seat?: number): CSSProperties {
  const spot = (size: "wide" | "slim", place: Place | undefined) => place && {
    [`--${size}-x`]: seat === undefined ? place.x : place.x + place.first + seat * place.seat,
    [`--${size}-w`]: seat === undefined ? place.w : place.seat * 0.93,
    [`--${size}-y`]: `${place.y}px`,
    [`--${size}-h`]: `${place.h}px`,
    [`--${size}-seen`]: gone || place.tucked || (seat !== undefined && place.folded) ? 0 : 1,
  };
  return { ...spot("wide", pool?.wide.places[key]), ...spot("slim", pool?.narrow.places[key]) } as CSSProperties;
}
