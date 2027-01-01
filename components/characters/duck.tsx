/** Bebek: jambul, paruh, dan kaki oranye. Di kolam paling senang. */
import { characterColors, WHITE } from "@/components/iso/colors";
import type { Character } from "./character";
import { between, Cheeks, eyesAt, flatEyes, FlatWhites, Front, LEG_TOP, Line, RADIUS, roundEyes, SIZE, space, WIDTH } from "./parts";

const { beak, beakLine } = characterColors;
const [tailX, tailY] = space.at([WIDTH / 2, 0.12]);
const tuft = [between[0], between[1] - RADIUS * 1.1].map((value) => value.toFixed(1)).join(" ");
const u = SIZE;

export const duck: Character = {
  iso: {
    back: (
      <path
        d={`M${tailX - u * 0.2} ${tailY}q${u * 0.2} ${u * -0.9} ${u * 0.95} ${u * -0.85}q0 ${u * 0.3} ${u * -0.25} ${u * 0.4}q${u * 0.35} 0 ${u * 0.35} ${u * 0.15}q${u * -0.2} ${u * 0.5} ${u * -0.7} ${u * 0.55}z`}
        fill="var(--row-front)"
      />
    ),
    leg: (
      <>
        <rect x={u * -0.09} y={LEG_TOP} width={u * 0.18} height={u * 0.08 - LEG_TOP} rx={u * 0.09} fill={beak} />
        <ellipse cx={2} cy={u * 0.1} rx={u * 0.2} ry={u * 0.09} fill={beak} />
      </>
    ),
    head: (mood) => (
      <>
        <Front>
          <Cheeks />
          <path d={`M.44 .34Q.84 -.06 1.24 .34 .84 ${mood === "sad" ? 0.3 : 0.72} .44 .34Z`} fill={beak} stroke={beakLine} strokeWidth={0.05} strokeLinejoin="round" />
          {mood !== "sad" && <Line d="M.54 .34q.3 .14 .6 0" width={0.05} color={beakLine} />}
        </Front>
        <Line d={`M${tuft}q-1-8-7-10M${tuft}q1-9-1-14M${tuft}q2-7 8-9`} width={3.4} color="var(--row-front)" />
      </>
    ),
    eyes: (mood) => (mood !== "pool" ? roundEyes(mood) : eyesAt.map(([x, y]) => (
      <g key={x}>
        <circle cx={x} cy={y - RADIUS * 0.7} r={RADIUS} fill={WHITE} />
        <Line d={`M${x - RADIUS * 0.55} ${y - RADIUS * 0.5}q${RADIUS * 0.55} ${RADIUS * -0.7} ${RADIUS * 1.1} 0`} />
      </g>
    ))),
  },
  flat: {
    head: (mood) => (
      <>
        <Line d="M22 2Q20-5 15-6M22 2Q23-5 21-9M22 2Q25-4 29-6" width={3} color="var(--row-shade)" />
        <path d={`M12 20Q22 11 32 20 22 ${mood === "sad" ? 19 : 29} 12 20Z`} fill={beak} stroke={beakLine} strokeWidth={1.6} strokeLinejoin="round" />
        {mood !== "sad" && <Line d="M15 20q7 3 14 0" width={1.5} color={beakLine} />}
      </>
    ),
    eyes: (mood) => (mood !== "pool" ? flatEyes(mood) : <><FlatWhites /><Line d="M6 13q5-6 10 0M28 13q5-6 10 0" /></>),
    tail: (
      <path
        d="M3 27Q6 11 21 10 20 15 15 17 23 16 24 19 20 27 3 27Z"
        fill="var(--row)" stroke="var(--row-shade)" strokeWidth={2} strokeLinejoin="round"
      />
    ),
  },
};
