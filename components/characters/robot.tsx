/** Robot: mata layar, antena, dan roda. Di kolam memakai kacamata dan pipa selam. */
import { characterColors, INK } from "@/components/iso/colors";
import type { Character, Mood } from "./character";
import { COS, SIN } from "@/components/iso/space";
import { between, eyesAt, Front, Line, RADIUS, SIZE } from "./parts";

const { frame, lamp, lampOff, screen, mask, snorkel } = characterColors;
const light = (mood: Mood) => (mood === "sad" ? screen.sad : mood === "asleep" ? screen.asleep : screen.awake);
const onScreen = `matrix(${COS} ${-SIN} 0 1 ${eyesAt[0].join(" ")})`;
const [farX, farY] = eyesAt[1];

const Antenna = ({ x, y, length, radius, mood }: { x: number; y: number; length: number; radius: number; mood: Mood }) => (
  <>
    <Line d={`M${x} ${y}v${-length}`} width={2.8} />
    <circle cx={x} cy={y - length - radius / 2} r={radius} fill={mood === "asleep" ? lampOff : lamp} />
  </>
);

export const robot: Character = {
  iso: {
    leg: <><rect x={SIZE * -0.05} y={SIZE * -0.7} width={SIZE * 0.1} height={SIZE * 0.7} fill={INK} /><circle r={SIZE * 0.25} cy={SIZE * -0.04} fill={INK} /><circle r={SIZE * 0.09} cy={SIZE * -0.04} fill={frame} /></>,
    head: (mood) => (
      <>
        <Front>
          <Line d="M.62 .4h.5M.78 .32v.16M.95 .32v.16" width={0.07} />
          {[0.14, 1.62].map((x) => <circle key={x} cx={x} cy={0.36} r={0.06} fill={INK} />)}
        </Front>
        <Antenna x={between[0]} y={between[1] - RADIUS} length={15} radius={4.6} mood={mood} />
        <rect transform={onScreen} x={-11} y={-16} width={42} height={20} rx={7} fill={INK} stroke={frame} strokeWidth={2.2} />
      </>
    ),
    eyes: (mood) => (
      <g transform={onScreen}>
        {mood === "asleep" ? <Line d="M-4-6h9M15-6h9" width={3} color={light(mood)} />
          : mood === "sad" ? <Line d="M-4-9l8 4M24-9l-8 4" width={3.2} color={light(mood)} />
          : [-3, 16.5].map((x) => <rect key={x} x={x} y={-11.5} width={6.5} height={11} rx={3} fill={light(mood)} />)}
      </g>
    ),
    gear: (
      <>
        <Line d={`M${farX + RADIUS * 1.5} ${farY}v${RADIUS * -3.2}q0-5-5-5`} width={4.6} color={snorkel} />
        <rect transform={onScreen} x={-11} y={-16} width={42} height={20} rx={7} fill="none" stroke={mask} strokeWidth={3.5} />
      </>
    ),
  },
  flat: {
    head: (mood) => (
      <>
        {mood === "pool" && <Line d="M50 16v-20q0-4-4-4" width={4} color={snorkel} />}
        <Antenna x={22} y={3} length={7} radius={3.6} mood={mood} />
        <rect x={-1} y={1} width={46} height={21} rx={7} fill={INK} stroke={mood === "pool" ? mask : frame} strokeWidth={mood === "pool" ? 3.5 : 2} />
      </>
    ),
    eyes: (mood) => (
      mood === "asleep" ? <Line d="M8 12h9M27 12h9" width={3} color={light(mood)} />
        : mood === "sad" ? <Line d="M8 9l8 4M36 9l-8 4" width={3.4} color={light(mood)} />
        : <>{[9, 28].map((x) => <rect key={x} x={x} y={6} width={7} height={11} rx={3} fill={light(mood)} />)}</>
    ),
  },
};
