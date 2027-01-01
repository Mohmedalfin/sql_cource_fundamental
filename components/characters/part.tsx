/** Satu potongan tokoh pilihan user. Gambarnya ada di sprites.tsx. */
import type { SVGProps } from "react";
import type { Mood } from "./character";

type Plain = "back" | "top" | "front" | "leg" | "far-leg" | "gear" | "sunglasses" | "flat-tail" | "flat-around";
export type PartName = Plain | `${"head" | "eyes" | "flat-head" | "flat-eyes"}-${Mood}`;

type Props = { name: PartName } & Pick<SVGProps<SVGUseElement>, "x" | "y" | "width" | "height">;

export const Part = ({ name, ...box }: Props) => <use href={`#row-${name}`} {...box} />;
