/** Satu gambar kecil per pelajaran: apa yang dilakukan perintahnya pada baris data. */
import type { ReactNode } from "react";
import { RowCharacter, rowStyles } from "../_iso/row-character";
import { Box, Island, land, Slot } from "../_iso/shapes";
import { createSpace, rowColors, type Space } from "../_iso/space";
import styles from "./landing.module.css";

const U = 27;

type RowProps = {
  space: Space; at: [x: number, y: number, z?: number]; color: string; text: string;
  length?: number; legs?: boolean; motion?: string;
};

const Row = ({ space, at, color, text, length = 3.6, legs, motion }: RowProps) => (
  <g transform={`translate(${space.at(at).join(" ")})`}>
    <g className={motion}>
      <RowCharacter unit={U} length={length} color={color} price={text} legs={legs} />
    </g>
  </g>
);

function CreateTable() {
  const space = createSpace(U, 205, 84);
  return (
    <>
      <Island space={space} at={[-0.3, -0.4]} size={[4.3, 4.4]} depth={0.6} />
      {[0, 1, 2].map((slot) => <Slot key={slot} space={space} x={0.05 + slot * 1.28} y={0} length={3.6} />)}
      <Row space={space} at={[0.05, 0]} color={rowColors.green} text="30.000" />
      <Row space={space} at={[1.33, 0]} color={rowColors.orange} text="20.000" />
      <Row space={space} at={[2.61, 0, 1.5]} color={rowColors.yellow} text="25.000" motion={styles.dropping} />
    </>
  );
}

function Where() {
  const space = createSpace(U, 172, 72);
  return (
    <>
      <Island space={space} at={[-0.4, -0.4]} size={[7.2, 4.4]} depth={0.6} colors={land.white} />
      <Row space={space} at={[0, 0]} color={rowColors.pink} text="12.000" />
      <Box space={space} at={[2.3, -0.8, 0]} size={[0.5, 0.5, 2.6]} colors={land.gate} radius={3} />
      <Row space={space} at={[1.15, 0]} color={rowColors.purple} text="15.000" />
      <Box space={space} at={[2.3, 3.9, 0]} size={[0.5, 0.5, 2.6]} colors={land.gate} radius={3} />
      <Box space={space} at={[2.25, -0.85, 2.5]} size={[0.6, 5.35, 0.8]} colors={land.gateTop} radius={3} />
      <text transform={space.onFront([2.88, 4.5, 3.3])} x={72} y={16} textAnchor="middle" className={styles.code} fontSize={17} fill="#FFFFFF">WHERE</text>
      <Row space={space} at={[3.7, 0]} color={rowColors.green} text="30.000" />
      <Row space={space} at={[5.1, 0]} color={rowColors.yellow} text="25.000" legs motion={rowStyles.trotting} />
    </>
  );
}

function GroupBy() {
  const space = createSpace(U, 150, 104);
  const groups = [
    { text: "3 menu", colors: [rowColors.orange, rowColors.purple, rowColors.teal] },
    { text: "2 menu", colors: [rowColors.green, rowColors.pink] },
    { text: "1 menu", colors: [rowColors.yellow] },
  ];
  return (
    <>
      <Island space={space} at={[-0.4, -0.4]} size={[6.6, 4.4]} depth={0.6} colors={land.green} />
      {groups.flatMap(({ text, colors }, group) =>
        colors.map((color, level) => (
          <Row key={color} space={space} at={[group * 2.1, 0, level * 0.74]} color={color} text={text} />
        )),
      )}
    </>
  );
}

function InnerJoin() {
  const space = createSpace(U, 216, 60);
  const pairs = [
    { customer: "Ayu", color: rowColors.orange, total: "75.000", totalColor: rowColors.green },
    { customer: "Bima", color: rowColors.pink, total: "40.000", totalColor: rowColors.yellow },
  ];
  return (
    <>
      <Island space={space} at={[-0.4, -0.4]} size={[4.4, 8.5]} depth={0.6} colors={land.white} />
      {pairs.map(({ customer, color, total, totalColor }, index) => (
        <g key={customer}>
          <Row space={space} at={[0.3 + index * 1.9, 0]} color={totalColor} text={total} length={3.7} motion={styles.closingUp} />
          <Row space={space} at={[0.3 + index * 1.9, 4.2]} color={color} text={customer} length={3.3} motion={styles.closingDown} />
        </g>
      ))}
    </>
  );
}

function DoubledRows() {
  const space = createSpace(U, 184, 80);
  return (
    <>
      <Island space={space} at={[-0.4, -0.4]} size={[5.8, 4.4]} depth={0.6} />
      {[0, 1, 2].map((copy) => (
        <Row key={copy} space={space} at={[0.1 + copy * 1.7, 0]} color={copy ? "#FF9C8F" : "#A9C2FC"} text="75.000" />
      ))}
    </>
  );
}

function Cte() {
  const space = createSpace(U, 150, 78);
  return (
    <>
      <Island space={space} at={[-0.4, -0.4]} size={[6.8, 4.4]} depth={0.6} colors={land.violet} />
      <Row space={space} at={[0, 0]} color={rowColors.purple} text="1 menu" />
      <Row space={space} at={[1.2, 0]} color={rowColors.pink} text="2 menu" />
      <Box space={space} at={[2.5, -0.2, 0]} size={[1.6, 4, 2.1]} colors={land.gate} />
      <text transform={space.onFront([4.1, 3.8, 2.1])} x={54} y={36} textAnchor="middle" className={styles.code} fontSize={22} fill="#FFFFFF">WITH</text>
      <Row space={space} at={[5, 0]} color={rowColors.yellow} text="3 menu" legs motion={rowStyles.trotting} />
    </>
  );
}

const art: Record<string, { background: string; viewBox: string; drawing: ReactNode }> = {
  "1.2": { background: "#CFE0FF", viewBox: "41.2 26.4 330 214.5", drawing: <CreateTable /> },
  "3.2": { background: "#FFD9C7", viewBox: "-15.4 -25.2 440.3 286.2", drawing: <Where /> },
  "5.2": { background: "#FFF0B8", viewBox: "-30 17.5 411.4 267.4", drawing: <GroupBy /> },
  "6.2": { background: "#FFD3E2", viewBox: "-27.7 14.8 391.6 254.5", drawing: <InnerJoin /> },
  "6.5": { background: "#D5F0E0", viewBox: "34.8 34.9 331.1 215.2", drawing: <DoubledRows /> },
  "8.3": { background: "#DDD3FF", viewBox: "-3.7 25.3 363.5 236.3", drawing: <Cte /> },
};

export const artBackground = (id: string) => art[id]!.background;

export function LessonArt({ id, children }: { id: string; children?: ReactNode }) {
  const { background, viewBox, drawing } = art[id]!;
  return (
    <span className={styles.tile} style={{ background }}>
      <svg viewBox={viewBox} width="100%" aria-hidden="true">{drawing}</svg>
      {children}
    </span>
  );
}
