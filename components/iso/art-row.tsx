/** Baris di gambar kecil: kartu bab dan pulau di peta belajar. */
import { RowCharacter } from "./row-character";
import type { Space } from "./space";

export const ART_UNIT = 27;

type Props = {
  space: Space;
  at: [x: number, y: number, z?: number];
  color: string;
  text?: string;
  length?: number;
  legs?: boolean;
  mood?: "awake" | "sad" | "asleep";
  motion?: string;
};

export const ArtRow = ({ space, at, color, text, length = 3.6, legs, mood, motion }: Props) => (
  <g transform={`translate(${space.at(at).join(" ")})`}>
    <g className={motion}>
      <RowCharacter unit={ART_UNIT} length={length} color={color} price={text} legs={legs} mood={mood} />
    </g>
  </g>
);
