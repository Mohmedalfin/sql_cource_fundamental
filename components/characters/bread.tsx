/** Roti panggang berglasir warna barisnya. Di kolam memakai ban renang. Pinggir rotinya diatur characters.css. */
import { characterColors, WHITE } from "@/components/iso/colors";
import { Box, Face } from "@/components/iso/shapes";
import { COS, SIN } from "@/components/iso/space";
import type { Character } from "./character";
import { Cheeks, flatEyes, Front, HEIGHT, Line, MOST_LENGTH, roundEyes, SIZE, Smile, space, WIDTH } from "./parts";

const { ring, sprinkles } = characterColors;

/** Glasir yang meleleh: gelombang besar dan kecil bergantian. */
const WAVE = 1 / 3;
const drips = Array.from({ length: (MOST_LENGTH + 1) / WAVE }, (_, index) => `q${WAVE / 2} ${index % 2 ? 0.22 : 0.1} ${WAVE} 0`).join("");

/** Ban renangnya di belakang mata, di depan tulisannya. */
const RING = { y: -1.56, depth: 0.26, z: 0.07, x: WIDTH + 0.1 };
const Ring = () => (
  <>
    <Box space={space} at={[-0.08, RING.y, 0.02 - HEIGHT]} size={[WIDTH + 0.18, RING.depth, HEIGHT + 0.05]} colors={ring} radius={SIZE * 0.2} />
    <Face space={space} radius={2} fill={WHITE} points={[[0.3, RING.y - 0.05, RING.z], [0.6, RING.y - 0.05, RING.z], [0.6, RING.y + RING.depth + 0.05, RING.z], [0.3, RING.y + RING.depth + 0.05, RING.z]]} />
    <Face space={space} radius={2} fill={WHITE} points={[[RING.x, RING.y - 0.05, -0.48], [RING.x, RING.y + RING.depth + 0.05, -0.48], [RING.x, RING.y + RING.depth + 0.05, -0.2], [RING.x, RING.y - 0.05, -0.2]]} />
  </>
);

export const bread: Character = {
  iso: {
    top: [[0.3, 0.5], [0.62, 0.95], [0.35, 1.35]].map(([x, y], index) => {
      const [left, top] = space.at([x!, y!]);
      return <Line key={index} d={`M${left - 2.5} ${top + 1}l5 ${index % 2 ? -2 : 2}`} color={sprinkles[index]!} />;
    }),
    front: <path d={`M${-WAVE} -.1V.2${drips}V-.1z`} fill="var(--row-front)" />,
    head: (mood) => (
      <>
        <g transform={`matrix(${COS} ${SIN} 0 1 ${space.at([0, 0]).join(" ")}) scale(${SIZE})`}>
          <path d="M-.05 -.06H.95V.2q-.12 .2 -.24 0q-.12 .1 -.24 0q-.12 .22 -.24 0q-.12 .1 -.28 0z" fill="var(--row-side)" />
        </g>
        {mood === "pool" && <Ring />}
        <Front><Smile sad={mood === "sad"} /><Cheeks /></Front>
      </>
    ),
    eyes: roundEyes,
  },
  flat: {
    eyes: (mood) => flatEyes(mood === "pool" ? "awake" : mood),
    around: (
      <>
        <rect width={17} height={44} rx={8} fill={ring[0]} />
        {[9, 27].map((y) => <rect key={y} y={y} width={17} height={9} fill={WHITE} />)}
        <path d="M13 1.100q4 2.400 4 7v28q0 4.500-4 7z" fill={ring[2]} opacity={0.35} />
      </>
    ),
  },
};
