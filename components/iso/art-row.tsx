/** Baris di gambar kecil: kartu bab dan pulau di peta belajar. */
import { LEG_HEIGHT, ROW_HEIGHT, ROW_WIDTH, RowCharacter, Shine, TopText } from "./row-character";
import { shade, WHITE } from "./colors";
import { Face, slab } from "./shapes";
import { createSpace, type Point, type Space } from "./space";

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
  /** Warna tabel lain yang sudah menyatu di belakangnya, sesudah JOIN. */
  joined?: string[];
  /** Nama pendek tiap tabel, dari yang paling depan. */
  names?: string[];
};

export const ArtRow = ({ space, at, color, text, length = 3.6, legs, mood, motion, joined = [], names }: Props) => (
  <g transform={`translate(${space.at(at).join(" ")})`}>
    <g className={motion}>
      <RowCharacter unit={ART_UNIT} length={length} color={color} price={text} legs={legs} mood={mood}>
        {joined.length > 0 && <Joined colors={joined} length={length} z={legs ? LEG_HEIGHT : 0} names={names} />}
      </RowCharacter>
    </g>
  </g>
);

/** Bagian belakang baris yang menyatu: satu warna untuk tiap tabel, dengan jahitan putih di batasnya. */
function Joined({ colors, length, z, names = [] }: { colors: string[]; length: number; z: number; names?: string[] }) {
  const space = createSpace(ART_UNIT);
  // Kepalanya butuh tempat, dan nama pendek di belakangnya juga.
  const front = Math.max(length / (colors.length + 1), names.length > 0 ? 2.15 : 1.6);
  const part = (length - front) / colors.length;
  const top = z + ROW_HEIGHT;
  const onSide = (from: number, to: number): Point[] => [[ROW_WIDTH, from, z], [ROW_WIDTH, to, z], [ROW_WIDTH, to, top], [ROW_WIDTH, from, top]];
  return (
    <>
      {colors.map((color, index) => {
        const end = length - front - part * index;
        return (
          <g key={color}>
            <Face space={space} radius={ART_UNIT * 0.14} fill={shade(color, 0.84)} points={onSide(end - part, end)} />
            <Face space={space} radius={ART_UNIT * 0.14} fill={color} points={slab(0, end - part, top, ROW_WIDTH, part)} />
            <Face space={space} radius={ART_UNIT * 0.06} fill={WHITE} points={onSide(end, end + 0.05)} />
            <Face space={space} radius={ART_UNIT * 0.06} fill={WHITE} points={slab(0, end, top, ROW_WIDTH, 0.05)} />
          </g>
        );
      })}
      <Shine unit={ART_UNIT} length={length} z={top} />
      {names.map((name, index) => <TopText key={name} unit={ART_UNIT} y={index === 0 ? length - 1.78 : length - front - part * (index - 0.5)} z={top} size={0.72} align="middle" baseline={0.7}>{name}</TopText>)}
    </>
  );
}
