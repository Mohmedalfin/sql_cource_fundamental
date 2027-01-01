"use client";

/** Panggung tiga langkahnya: baris pesanan disalin untuk tiap isinya, lalu masuk mesin SUM. */
import { formatValue } from "@/stage/read";
import { Eye } from "@/components/characters/parts";
import { ROW_HEIGHT, ROW_WIDTH, RowCharacter, Shine, TopText } from "@/components/iso/row-character";
import { INK, land, orderColors, rowColors, screenColors, WHITE } from "@/components/iso/colors";
import { Box, Cloud, Island, Slot } from "@/components/iso/shapes";
import { COS, createSpace, SIN } from "@/components/iso/space";
import type { DoubleTotalData, JoinedRow } from "./data";
import type { DoubleTotalFrame } from "./double-total";
import { sceneryStyles } from "@/components/scenery";
import styles from "./landing.module.css";

const U = 48;
const space = createSpace(U, 372, 96);
const ORDER = 4.7;
const ITEM = 2.6;
const GAP = 1.25;
const ORDER_Y = ITEM + 0.12;
const machine = { x: 6.75, y: 1.35, w: 1.7, d: 4.7, h: 2.35 };

const itemColors: Record<string, string> = {
  "Kopi Susu": rowColors.orange,
  Matcha: rowColors.green,
  Croissant: rowColors.yellow,
};
const orderColor = (row: JoinedRow, first: JoinedRow) =>
  row.copy ? orderColors.copy : row.customer === first.customer ? orderColors.first : rowColors.purple;

const shift = (x: number, y: number) => ({ "--x": `${(x - y) * COS * U}px`, "--y": `${(x + y) * SIN * U}px` });
const money = (value: number) => formatValue("total", value);

export function DoubleTotalScene({ data: { rows, sums, actual }, frame }: { data: DoubleTotalData; frame: DoubleTotalFrame }) {
  const { x: mx, y: my, w: mw, d: md, h: mh } = machine;
  const sum = sums[frame.added]!;
  const note = space.at([mx + mw + 0.1, my + md * 0.5, -1.35]);

  return (
    <svg
      className={styles.doubleSvg}
      data-step={frame.step}
      data-sum={sum}
      viewBox="0 0 700 520"
      role="img"
      aria-label="Baris pesanan digabungkan dengan isinya, lalu dijumlahkan"
    >
      <Cloud className={`${sceneryStyles.cloud} ${styles.cloud}`} x={60} y={120} scale={1} />
      <Cloud className={`${sceneryStyles.cloud} ${styles.cloud}`} x={560} y={60} scale={0.8} />
      <Cloud className={`${sceneryStyles.cloud} ${styles.cloud}`} x={20} y={430} scale={1.25} />
      <Island space={space} at={[5.2, 2.6]} size={[1.5, 2.2]} depth={0.5} colors={land.bridge} />
      <Island space={space} at={[-0.3, -0.35]} size={[5.35, ITEM + ORDER + 0.85]} depth={0.8} />
      {rows.map((_, index) => (
        <g key={index}>
          <Slot space={space} x={0.05 + index * GAP} y={0} length={ITEM} />
          <Slot space={space} x={0.05 + index * GAP} y={ORDER_Y} length={ORDER} />
        </g>
      ))}

      {rows.map((row, index) => {
        const x = 0.05 + index * GAP;
        // Di langkah FROM, tiap pesanan berdiri rapat dan salinannya belum ada.
        const from = rows.findIndex((other) => other.customer === row.customer);
        const start = rows.slice(0, from).filter((other) => !other.copy).length;
        const moved = row.copy || start !== index;
        return (
          <g key={index} className={frame.adding === index ? styles.jump : undefined}>
            <g transform={`translate(${space.at([x, 0]).join(" ")})`}>
              <g className={`${styles.mover} ${styles.joined}`} style={{ ...shift(0, -2.2), "--delay": `${0.75 + index * 0.16}s` } as React.CSSProperties}>
                <Box space={createSpace(U)} at={[0, 0, 0]} size={[ROW_WIDTH, ITEM, ROW_HEIGHT]} colors={[itemColors[row.item]!]} radius={U * 0.14} />
                <Shine unit={U} length={ITEM} z={ROW_HEIGHT} />
                <TopText unit={U} y={ITEM / 2} z={ROW_HEIGHT} size={0.44} baseline={0.64} align="middle">{row.item}</TopText>
              </g>
            </g>
            <g transform={`translate(${space.at([x, ORDER_Y]).join(" ")})`}>
              <g
                className={`${styles.mover} ${row.copy ? styles.joined : moved ? styles.moved : ""}`}
                style={{ ...shift((start - index) * GAP, 0), "--delay": row.copy ? "0.3s" : "0s" } as React.CSSProperties}
              >
                <RowCharacter unit={U} length={ORDER} color={orderColor(row, rows[0]!)}>
                  <TopText unit={U} y={ORDER - 1.72} z={ROW_HEIGHT} size={0.46} baseline={0.64}>{row.customer}</TopText>
                  <TopText unit={U} y={0.16} z={ROW_HEIGHT} size={0.46} baseline={0.64} align="end">{money(row.total)}</TopText>
                </RowCharacter>
              </g>
            </g>
          </g>
        );
      })}

      {/* Mesin hitung berdiri di depan barisnya, jadi digambar sesudahnya. */}
      <Island space={space} at={[mx - 0.35, my - 0.35]} size={[mw + 0.7, md + 0.7]} depth={0.8} />
      <Box space={space} at={[mx, my, 0]} size={[mw, md, mh]} colors={land.gate} radius={8} />
      <text transform={space.onTop([mx + 0.15, my + md / 2 - 0.85, mh])} y={1.12 * U} textAnchor="middle" className={styles.code} fontSize={0.95 * U} fill={WHITE}>SUM</text>
      <g transform={space.onFront([mx + mw, my + md, mh])}>
        <rect x={0.35 * U} y={0.42 * U} width={(md - 0.7) * U} height={1.45 * U} rx={12} fill={INK} />
        <text x={(md - 0.62) * U} y={1.43 * U} textAnchor="end" className={styles.code} fontSize={0.82 * U} fill={frame.added > 1 ? screenColors.doubled : screenColors.right}>
          {money(sum)}
        </text>
      </g>
      {[0.5, 1.35].map((edge) => (
        <Eye key={edge} at={space.at([mx + mw - 0.3, my + md - edge, mh])} radius={0.34 * U} look={-1} />
      ))}

      {rows.map((row, index) => {
        const [x, y] = space.at([0.05 + index * GAP + 0.4, ORDER_Y + ORDER * 0.42, 1.5]);
        return (
          <g key={index} className={`${styles.plus} ${frame.adding === index ? styles.rise : ""}`}>
            <text x={x} y={y} textAnchor="middle" fontWeight={700} fontSize={30} fill={row.copy ? "var(--brand-bad)" : "var(--brand-ink)"} stroke="var(--brand-surface)" strokeWidth={8} strokeLinejoin="round" paintOrder="stroke">
              +{money(row.total)}
            </text>
          </g>
        );
      })}
      <g className={styles.should} transform={`translate(${note.join(" ")})`} opacity={frame.step === 2 && frame.added === rows.length ? 1 : 0}>
        <rect x={-128} y={-19} width={256} height={46} rx={14} fill="var(--brand-line)" />
        <rect x={-127} y={-22} width={254} height={44} rx={13} fill="var(--brand-surface)" stroke="var(--brand-line)" strokeWidth={2} />
        <text y={8} textAnchor="middle" fontWeight={600} fontSize={23} fill="var(--brand-ink)">seharusnya {money(actual)}</text>
      </g>
    </svg>
  );
}
