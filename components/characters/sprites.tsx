/**
 * Semua tokoh digambar sekali per halaman, lalu tiap baris menunjuknya dengan <use>. Jadi halaman dengan seratus baris
 * tetap ringan, dan tokohnya sudah benar sebelum halaman hidup: characters.css yang memilih lewat `--on-<nama>`.
 */
import { Fragment, type ReactNode } from "react";
import type { Choice } from "@/components/settings/settings";
import { characterColors, INK } from "@/components/iso/colors";
import { block } from "./block";
import { bread } from "./bread";
import { cat } from "./cat";
import { moods, type Character } from "./character";
import { duck } from "./duck";
import type { PartName } from "./part";
import { EDGE, LEG_TOP, SIZE, sunglasses } from "./parts";
import { robot } from "./robot";

const characters: Record<Choice<"character">, Character> = { block, cat, duck, bread, robot };
const all = Object.entries(characters) as [Choice<"character">, Character][];

type Draw = (character: Character) => ReactNode;

/** Tokoh yang gambarnya sama berbagi satu potongan, karena potongan yang tersembunyi pun dihitung browser di tiap baris. */
function Variants({ draw }: { draw: Draw }) {
  const users = new Map<ReactNode, string[]>();
  for (const [name, character] of all) {
    const drawing = draw(character);
    if (drawing) users.set(drawing, [...(users.get(drawing) ?? []), name]);
  }
  return [...users].map(([drawing, names]) => (
    <g key={names[0]} style={{ display: names.reduceRight((rest, name) => `var(--on-${name}, ${rest})`, "none") }}>{drawing}</g>
  ));
}

const Shape = ({ id, draw }: { id: PartName; draw: Draw }) => <g id={`row-${id}`}><Variants draw={draw} /></g>;

const plainLeg = (color: string) => <rect x={SIZE * -0.09} y={LEG_TOP} width={SIZE * 0.18} height={SIZE * 0.08 - LEG_TOP} rx={SIZE * 0.09} fill={color} />;
const [nearLeg, farLeg] = [plainLeg(INK), plainLeg(characterColors.farLeg)];

export const CharacterSprites = () => (
  <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
    <defs>
      <Shape id="back" draw={({ iso }) => iso.back} />
      <Shape id="top" draw={({ iso }) => iso.top} />
      {/* <symbol> memotong isinya sepanjang baloknya. */}
      <symbol id={"row-front" satisfies `row-${PartName}`}><g transform={`translate(${EDGE} ${EDGE})`}><Variants draw={({ iso }) => iso.front} /></g></symbol>
      <Shape id="leg" draw={({ iso }) => iso.leg ?? nearLeg} />
      <Shape id="far-leg" draw={({ iso }) => (iso.leg ? null : farLeg)} />
      <Shape id="gear" draw={({ iso }) => iso.gear} />
      <g id="row-sunglasses">{sunglasses}</g>
      {moods.map((mood) => (
        <Fragment key={mood}>
          <Shape id={`head-${mood}`} draw={({ iso }) => iso.head(mood)} />
          <Shape id={`eyes-${mood}`} draw={({ iso }) => iso.eyes(mood)} />
          <Shape id={`flat-head-${mood}`} draw={({ flat }) => flat.head?.(mood)} />
          <Shape id={`flat-eyes-${mood}`} draw={({ flat }) => flat.eyes(mood)} />
        </Fragment>
      ))}
      <Shape id="flat-tail" draw={({ flat }) => flat.tail} />
      <Shape id="flat-around" draw={({ flat }) => flat.around} />
    </defs>
  </svg>
);
