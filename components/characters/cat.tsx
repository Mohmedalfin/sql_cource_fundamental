/** Kucing: telinga, kumis, dan ekor. Di kolam telinganya turun dan cemberut, karena tidak suka air. */
import { characterColors } from "@/components/iso/colors";
import type { Character } from "./character";
import { Cheeks, eyesAt, drawFlatEyes, flatSunglasses, Front, Line, RADIUS, roundEyes, Smile, space, SIZE, sunglasses, WIDTH } from "./parts";

const { ear, nose } = characterColors;

/** Sudut-sudut telinga dari matanya, dalam jari-jari mata. */
type Corners = [[number, number], [number, number], [number, number]];
const raised: [Corners, Corners] = [[[-1.45, -0.7], [-1.45, -3.5], [0.7, -1.5]], [[-0.7, -1.5], [1.2, -3.6], [1.35, -0.7]]];
const lowered: [Corners, Corners] = [[[-0.8, -0.2], [-3, -1.7], [0.2, -1.7]], [[-0.2, -1.7], [2.9, -2.1], [1, -0.3]]];

function Ear({ at: [x, y], corners }: { at: [number, number]; corners: Corners }) {
  const middle = [0, 1].map((axis) => corners.reduce((sum, corner) => sum + corner[axis]!, 0) / 3) as [number, number];
  const points = (size: number) => corners
    .map(([a, b]) => `${(x + RADIUS * (middle[0] + (a - middle[0]) * size)).toFixed(1)},${(y + RADIUS * (middle[1] + (b - middle[1]) * size)).toFixed(1)}`).join(" ");
  return (
    <>
      <polygon points={points(1)} fill="var(--row)" stroke="var(--row-front)" strokeWidth={3} strokeLinejoin="round" />
      <polygon points={points(0.5)} fill={ear} />
    </>
  );
}

const [tailX, tailY] = space.at([WIDTH / 2, 0.12]);

export const cat: Character = {
  iso: {
    back: <Line d={`M${tailX} ${tailY + 4}q${SIZE * 0.55} ${SIZE * -0.16} ${SIZE * 0.4} ${SIZE * -0.62}t${SIZE * 0.25} ${SIZE * -0.42}`} width={SIZE * 0.27} color="var(--row-front)" />,
    head: (mood) => {
      const sulky = mood === "sad" || mood === "pool";
      return (
        <>
          {eyesAt.map((at, index) => <Ear key={index} at={at} corners={(sulky ? lowered : raised)[index]!} />)}
          <Front>
            <Cheeks />
            <path d="M.77 .22h.18l-.09 .11z" fill={nose} />
            {sulky ? <Smile sad /> : <Line d="M.66 .38q.1 .16 .2 0q.1 .16 .2 0" width={0.07} />}
            <Line d="M.2 .3l-.24-.04M.2 .44l-.24 .05M1.5 .3l.24-.04M1.5 .44l.24 .05" width={0.045} />
          </Front>
        </>
      );
    },
    eyes: roundEyes,
    gear: sunglasses,
  },
  flat: {
    head: (mood) => {
      const sulky = mood === "sad" || mood === "pool";
      return (
        <>
          <path
            d={sulky ? "M-2 10-11 2Q-4-2 9 3L10 10ZM46 10 55 2Q48-2 35 3L34 10Z" : "M-4 10-5-5Q3-4 9 2L10 10ZM48 10 49-5Q41-4 35 2L34 10Z"}
            fill="var(--row)" stroke="var(--row-shade)" strokeWidth={2} strokeLinejoin="round"
          />
          {!sulky && <path d="M-1 7-2-1Q2 0 5 4ZM45 7 46-1Q42 0 39 4Z" fill={ear} />}
          <Line d="M-1 17l-7-1M-1 21l-7 2M45 17l6-1M45 21l6 2" width={1.8} />
          <path d="M19.5 17h5l-2.5 3z" fill={nose} />
          {mood === "pool" && <Line d="M18 24q2-3 4-2q2-1 4 2" width={1.8} />}
        </>
      );
    },
    eyes: (mood) => (mood === "pool" ? flatSunglasses : drawFlatEyes(mood, 9)),
    tail: (
      <>
        <Line d="M6 23Q20 24 19 13T21 4" width={8} color="var(--row-shade)" />
        <Line d="M6 23Q20 24 19 13T21 4" width={4.5} color="var(--row)" />
      </>
    ),
  },
};
