/** Satu pulau per pelajaran di peta. Yang belum jadi barisnya masih tidur. */
import type { ReactNode } from "react";
import { ART_UNIT as U, ArtRow } from "@/components/iso/art-row";
import { rowStyles } from "@/components/iso/row-character";
import { INK, land, quietColors, rowColors, SLOT, WHITE } from "@/components/iso/colors";
import { Box, Face, Island, slab } from "@/components/iso/shapes";
import { createSpace, type Space } from "@/components/iso/space";
import { Flag } from "@/components/celebration";
import styles from "./map.module.css";

const { orange, green, yellow, purple, pink, teal } = rowColors;
const space = createSpace(U);

type Awake = { awake: boolean };
type RowProps = Awake & { at: [x: number, y: number, z?: number]; color: string; text?: string; length?: number; walks?: boolean; mood?: "sad" | "asleep"; joined?: string[]; names?: string[] };

const Row = ({ awake, walks = false, mood, ...row }: RowProps) => (
  <ArtRow space={space} {...row} legs={walks} mood={awake ? mood : "asleep"} motion={walks && awake ? rowStyles.trotting : undefined} />
);

const Ground = ({ size: [w, d], colors }: { size: [number, number]; colors?: [string, string, string] }) => (
  <>
    <Face space={space} radius={U * 0.42} fill="var(--sky-island-shadow)" points={slab(-0.4, -0.4, -1.15, w, d)} />
    <Island space={space} at={[-0.4, -0.4]} size={[w, d]} depth={0.6} colors={colors} />
  </>
);

/** Gerbang yang membentang di atas pulau, dengan nama perintahnya. */
const Post = ({ x, y }: { x: number; y: number }) => <Box space={space} at={[x, y, 0]} size={[0.5, 0.5, 2.4]} colors={land.gate} radius={3} />;
const Beam = ({ x, children }: { x: number; children: string }) => (
  <>
    <Box space={space} at={[x - 0.05, -0.85, 2.3]} size={[0.6, 5.35, 0.8]} colors={land.gateTop} radius={3} />
    <Sign space={space} at={[x + 0.58, 4.5, 3.1]} middle={72} size={20}>{children}</Sign>
  </>
);
const Sign = ({ space, at, middle, size, children }: { space: Space; at: [number, number, number]; middle: number; size: number; children: string }) => (
  <text transform={space.onFront(at)} x={middle} y={size - 1} textAnchor="middle" className={styles.code} fontSize={size} fill={WHITE}>{children}</text>
);

/** Kolom yang dipilih maju, sisanya tinggal di tabel. */
const Select = ({ awake }: Awake) => (
  <>
    <Ground size={[4.7, 5.6]} />
    {[orange, green, yellow].map((color, index) => (
      <g key={color}>
        <Box space={space} at={[index * 1.45, 0, 0]} size={[0.95, 1.5, 0.72]} colors={[quietColors.cell]} radius={3} />
        <Row awake={awake} at={[index * 1.45, 1.9]} length={2.9} color={color} walks={index === 2} />
      </g>
    ))}
  </>
);

const Where = ({ awake }: Awake) => (
  <>
    <Ground size={[7.2, 4.4]} colors={land.white} />
    <Row awake={awake} at={[0, 0]} color={pink} />
    <Post x={2.3} y={-0.8} />
    <Row awake={awake} at={[1.15, 0]} color={purple} />
    <Post x={2.3} y={3.9} />
    <Beam x={2.3}>WHERE</Beam>
    <Row awake={awake} at={[3.7, 0]} color={green} />
    <Row awake={awake} at={[5.1, 0]} color={yellow} walks />
  </>
);

/** Dua gerbang berurutan. */
const Combined = ({ awake }: Awake) => (
  <>
    <Ground size={[7.2, 4.4]} colors={land.green} />
    <Post x={0.5} y={-0.8} />
    <Post x={0.5} y={3.9} />
    <Beam x={0.5}>AND</Beam>
    <Row awake={awake} at={[1.9, 0]} color={teal} />
    <Post x={3.6} y={-0.8} />
    <Post x={3.6} y={3.9} />
    <Beam x={3.6}>OR</Beam>
    <Row awake={awake} at={[5.1, 0]} color={orange} walks />
  </>
);

/** Yang di dalam rentang berdiri di karpet, di antara dua tiang batas. */
const Range = ({ awake }: Awake) => (
  <>
    <Ground size={[7.6, 4.4]} />
    <Row awake={awake} at={[0, 0]} color={quietColors.cell} mood="asleep" />
    <Face space={space} radius={U * 0.2} fill={SLOT} points={slab(1.6, -0.15, 0, 3.7, 3.9)} />
    <Box space={space} at={[1.4, -0.35, 0]} size={[0.32, 4.2, 0.34]} colors={land.gate} radius={3} />
    <Row awake={awake} at={[2, 0]} color={green} />
    <Row awake={awake} at={[3.7, 0]} color={purple} />
    <Box space={space} at={[5.1, -0.35, 0]} size={[0.32, 4.2, 0.34]} colors={land.gate} radius={3} />
    <Row awake={awake} at={[5.95, 0]} color={quietColors.cell} mood="asleep" />
  </>
);

/** Balok pola, dan dua nama yang cocok. */
const Pattern = ({ awake }: Awake) => (
  <>
    <Ground size={[6.6, 4.4]} colors={land.violet} />
    <Box space={space} at={[0.1, -0.2, 0]} size={[1.5, 4, 1.7]} colors={land.gate} />
    <Sign space={space} at={[1.6, 3.8, 1.55]} middle={54} size={26}>%Kopi%</Sign>
    <Row awake={awake} at={[2.7, 0]} color={orange} />
    <Row awake={awake} at={[4.6, 0]} color={teal} walks />
  </>
);

/** Satu baris belum punya isi. */
const Unknown = ({ awake }: Awake) => (
  <>
    <Ground size={[5.8, 4.4]} colors={land.white} />
    <Row awake={awake} at={[0.1, 0]} color={pink} />
    <Row awake={awake} at={[1.8, 0]} color={green} />
    <Row awake={awake} at={[3.5, 0]} color={quietColors.cell} text="NULL" mood="sad" />
  </>
);

/** Nampan kayu tempat baris berkumpul. Bentuknya sama dengan nampan di panggung GROUP BY. */
const TRAY: [string, string, string] = ["var(--world-tray-rim)", "var(--world-wood)", "var(--world-wood-shade)"];
const Tray = ({ x, width }: { x: number; width: number }) => (
  <>
    <Box space={space} at={[x, -0.1, 0]} size={[width, 4, 0.3]} colors={TRAY} radius={5} />
    <Face space={space} radius={3} fill="var(--world-tray)" points={slab(x + 0.18, 0.08, 0.3, width - 0.36, 3.64)} />
  </>
);

/** Semua baris di satu nampan besar. */
const Totals = ({ awake }: Awake) => (
  <>
    <Ground size={[6.6, 4.6]} colors={land.white} />
    <Tray x={0} width={5.8} />
    {[orange, green, purple, teal].map((color, index) => (
      <Row key={color} awake={awake} at={[0.35 + index * 1.36, 0.2, 0.3]} length={3.4} color={color} />
    ))}
  </>
);

/** Tiap warna punya nampan sendiri. */
const Grouped = ({ awake }: Awake) => (
  <>
    <Ground size={[7.4, 4.6]} colors={land.green} />
    {[{ color: orange, count: 3 }, { color: teal, count: 1 }, { color: purple, count: 2 }].map(({ color, count }, group) => (
      <g key={color}>
        <Tray x={group * 2.35} width={1.75} />
        {Array.from({ length: count }, (_, level) => (
          <Row key={level} awake={awake} at={[group * 2.35 + 0.4, 0.2, 0.3 + level * 0.74]} length={3.4} color={color} />
        ))}
      </g>
    ))}
  </>
);

/** Baris diuji dulu, baru naik ke nampan. */
const FilteredFirst = ({ awake }: Awake) => (
  <>
    <Ground size={[7.6, 4.6]} />
    <Row awake={awake} at={[0, 0]} color={pink} />
    <Post x={1.5} y={-0.8} />
    <Post x={1.5} y={3.9} />
    <Beam x={1.5}>WHERE</Beam>
    <Tray x={3} width={3.8} />
    <Row awake={awake} at={[3.4, 0.2, 0.3]} length={3.4} color={green} />
    <Row awake={awake} at={[5.1, 0.2, 0.3]} length={3.4} color={yellow} />
  </>
);

/** Yang diuji satu nampan utuh. */
const TrayGate = ({ awake }: Awake) => (
  <>
    <Ground size={[7.6, 4.6]} colors={land.violet} />
    <Tray x={0} width={1.75} />
    <Row awake={awake} at={[0.4, 0.2, 0.3]} length={3.4} color={pink} />
    <Post x={2.6} y={-0.8} />
    <Post x={2.6} y={3.9} />
    <Beam x={2.6}>HAVING</Beam>
    <Tray x={4.5} width={1.75} />
    <Row awake={awake} at={[4.9, 0.2, 0.3]} length={3.4} color={teal} />
    <Row awake={awake} at={[4.9, 0.2, 1.04]} length={3.4} color={teal} />
  </>
);

/** Tangga juara: yang terbanyak paling tinggi. */
const Ranked = ({ awake }: Awake) => (
  <>
    <Ground size={[6.2, 4.6]} colors={land.white} />
    {[{ color: yellow, height: 2.1 }, { color: green, height: 1.3 }, { color: orange, height: 0.6 }].map(({ color, height }, place) => (
      <g key={color}>
        <Box space={space} at={[place * 1.8, 0, 0]} size={[1.5, 3.8, height]} colors={land.gate} />
        <Row awake={awake} at={[place * 1.8 + 0.25, 0.1, height]} color={color} />
      </g>
    ))}
  </>
);

/** Bendera di ujung bab, dengan nampan yang sudah penuh. */
const LastOrder = ({ awake }: Awake) => {
  const [x, y] = space.at([0.25, 2.4]);
  return (
    <>
      <Ground size={[6.6, 4.6]} colors={land.green} />
      <g transform={`translate(${x - 4} ${y - 78}) scale(.4)`}><Flag /></g>
      <Tray x={1.1} width={4.6} />
      {[orange, teal, yellow].map((color, index) => <Row key={color} awake={awake} at={[1.5 + index * 1.4, 0.2, 0.3]} length={3.4} color={color} />)}
    </>
  );
};

const Finale = ({ awake }: Awake) => {
  const [x, y] = space.at([0.25, 2.4]);
  return (
    <>
      <Ground size={[6.2, 4.4]} />
      <g transform={`translate(${x - 4} ${y - 78}) scale(.4)`}><Flag /></g>
      {[purple, orange, yellow].map((color, index) => (
        <Row key={color} awake={awake} at={[1 + index * 1.6, 0]} color={color} walks={index === 2} />
      ))}
    </>
  );
};

/** Garis antar kunci di tanah, seperti di panggung JOIN. */
const Link = ({ from, to }: { from: [number, number]; to: [number, number] }) => {
  const [[x1, y1], [x2, y2]] = [space.at([...from, 0.3]), space.at([...to, 0.3])];
  return <path d={`M${x1} ${y1}L${x2} ${y2}`} fill="none" stroke="var(--brand-blue)" strokeWidth={5} strokeLinecap="round" strokeDasharray="0.1 9" />;
};

/** Dua baris yang kuncinya sama: masih berjauhan, lalu menyatu. */
const Paired = ({ awake }: Awake) => (
  <>
    <Ground size={[6.4, 4.8]} colors={land.white} />
    <Row awake={awake} at={[0, 0.2]} color={orange} joined={[teal]} />
    <Row awake={awake} at={[2, -0.2]} length={1.6} color={teal} />
    <Link from={[3.15, 0.6]} to={[3.15, 3.2]} />
    <Row awake={awake} at={[2, 2.5]} length={1.6} color={orange} />
    <Row awake={awake} at={[4.6, 0.2]} color={orange} joined={[teal]} walks />
  </>
);

/** Tiga tabel menjadi satu baris panjang, masing-masing dengan nama pendeknya. */
const Chained = ({ awake }: Awake) => (
  <>
    <Ground size={[5, 5.8]} />
    {[0, 1, 2].map((place) => (
      <Row key={place} awake={awake} at={[place * 1.55, 0]} length={4.9} color={orange} joined={[green, pink]} names={["o", "i", "m"]} walks={place === 2} />
    ))}
  </>
);

/** Baris yang dijaga LEFT JOIN: separuh badannya kosong. */
const Guarded = ({ awake }: Awake) => (
  <>
    <Ground size={[6, 4.8]} colors={land.violet} />
    <Row awake={awake} at={[0, 0.2]} color={teal} joined={[orange]} />
    <Row awake={awake} at={[1.9, 0.2]} color={teal} joined={[orange]} />
    <Blank at={[3.8, 0.2]} length={1.8} />
    <Row awake={awake} at={[3.8, 2]} length={1.8} color={teal} mood="sad" />
  </>
);
const Blank = ({ at: [x, y], length }: { at: [number, number]; length: number }) => {
  const sides = [slab(x, y, 0.72, 0.95, length), slab(x, y, 0, 0.95, length)];
  return (
    <g fill={WHITE} fillOpacity={0.5} stroke={land.violet[2]} strokeWidth={2.2} strokeDasharray="5 4" strokeLinejoin="round">
      <polygon points={space.points([[x + 0.95, y, 0], [x + 0.95, y + length, 0], [x + 0.95, y + length, 0.72], [x + 0.95, y, 0.72]])} />
      <polygon points={space.points(sides[0]!)} />
      <g transform={space.onTop([x, y + length, 0.72])}><text className={styles.code} x={U * length * 0.5} y={U * 0.64} textAnchor="middle" fontSize={15} fill={INK} stroke="none" fillOpacity={1}>NULL</text></g>
    </g>
  );
};

/** Baris yang sudah menyatu diuji, lalu dikelompokkan. */
const Reported = ({ awake }: Awake) => (
  <>
    <Ground size={[7.6, 4.6]} colors={land.green} />
    <Row awake={awake} at={[0, 0]} color={orange} joined={[teal]} />
    <Post x={1.5} y={-0.8} />
    <Post x={1.5} y={3.9} />
    <Beam x={1.5}>WHERE</Beam>
    <Tray x={3} width={3.8} />
    <Row awake={awake} at={[3.4, 0.2, 0.3]} length={3.4} color={orange} joined={[teal]} />
    <Row awake={awake} at={[5.1, 0.2, 0.3]} length={3.4} color={orange} joined={[teal]} />
    <Row awake={awake} at={[5.1, 0.2, 1.04]} length={3.4} color={orange} joined={[teal]} />
  </>
);

/** Papan CROSS JOIN: setiap baris bertemu setiap baris. */
const Board = ({ awake }: Awake) => (
  <>
    <Ground size={[6.4, 5.9]} colors={land.white} />
    {[0, 1].map((line) => <Row key={line} awake={awake} at={[0, line * 1.75]} length={1.6} color={teal} />)}
    {[0, 1, 2].map((column) => [0, 1].map((line) => (
      <g key={`${column} ${line}`}>
        <Box space={space} at={[1.5 + column * 1.5, line * 1.75, 0]} size={[0.6, 1.4, 0.28]} colors={[teal]} radius={3} />
        <Box space={space} at={[2.1 + column * 1.5, line * 1.75, 0]} size={[0.6, 1.4, 0.28]} colors={[orange]} radius={3} />
      </g>
    )))}
    {[0, 1, 2].map((column) => <Row key={column} awake={awake} at={[1.62 + column * 1.5, 3.55]} length={1.6} color={orange} />)}
  </>
);

/** Bendera di ujung bab, dengan baris dari dua dan tiga tabel. */
const AllTables = ({ awake }: Awake) => {
  const [x, y] = space.at([0.25, 2.4]);
  return (
    <>
      <Ground size={[6.2, 4.4]} />
      <g transform={`translate(${x - 4} ${y - 78}) scale(.4)`}><Flag /></g>
      <Row awake={awake} at={[1, 0]} color={orange} joined={[teal]} />
      <Row awake={awake} at={[2.6, 0]} color={orange} joined={[green, pink]} />
      <Row awake={awake} at={[4.2, 0]} color={orange} joined={[teal]} walks />
    </>
  );
};

/** Ukuran jendelanya sama, supaya tokoh di semua pulau sama besar. Tepi bawah pulaunya sejajar; yang tinggi boleh keluar ke atas. */
const WIDTH = 270, HEIGHT = 186;
const islands: Record<string, { corner: [number, number]; Drawing: (props: Awake) => ReactNode }> = {
  "3.1": { corner: [-145, -18], Drawing: Select },
  "3.2": { corner: [-103, -1], Drawing: Where },
  "3.3": { corner: [-103, -1], Drawing: Combined },
  "3.4": { corner: [-98, 5], Drawing: Range },
  "3.5": { corner: [-110, -9], Drawing: Pattern },
  "3.6": { corner: [-118, -20], Drawing: Unknown },
  "3.7": { corner: [-114, -14], Drawing: Finale },
  "5.1": { corner: [-110, -9], Drawing: Totals },
  "5.2": { corner: [-103, -1], Drawing: Grouped },
  "5.3": { corner: [-98, 5], Drawing: FilteredFirst },
  "5.4": { corner: [-98, 5], Drawing: TrayGate },
  "5.5": { corner: [-114, -14], Drawing: Ranked },
  "5.6": { corner: [-110, -9], Drawing: LastOrder },
  "6.1": { corner: [-118, -12], Drawing: Paired },
  "6.2": { corner: [-145, -18], Drawing: Chained },
  "6.3": { corner: [-122, -14], Drawing: Guarded },
  "6.4": { corner: [-98, 5], Drawing: Reported },
  "6.5": { corner: [-136, 0], Drawing: Board },
  "6.6": { corner: [-114, -14], Drawing: AllTables },
};

type Props = Awake & { id: string; /** Jendelanya memuat gerbang dan bendera juga. */ whole?: boolean; className?: string };

export function IslandArt({ id, awake, whole = false, className }: Props) {
  const { corner: [x, y], Drawing } = islands[id]!;
  const box = whole ? [x - 28, y - 94, WIDTH + 56, HEIGHT + 98] : [x, y, WIDTH, HEIGHT];
  return <svg className={className} viewBox={box.join(" ")} aria-hidden="true"><Drawing awake={awake} /></svg>;
}
