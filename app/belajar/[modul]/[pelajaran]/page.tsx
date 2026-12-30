import type { Metadata } from "next";
import Link from "next/link";
import { lessons } from "../../../../content/modules";
import { addressOf, lessonAt } from "../../../../content/outline";
import { lessonPath } from "../../../../content/paths";
import { savedDemo, savedExamples, savedTables, type SavedExamples } from "../../../../content/saved";
import { isTaught, type TaughtLesson } from "../../../../content/schema";
import type { QueryResult } from "../../../../engine/database";
import type { Difference } from "../../../../engine/grade";
import { settled } from "../../../../stage/process";
import { canTray, inOrder, trayStageAt } from "../../../../stage/trays";
import { RowCharacter } from "../../../_iso/row-character";
import { colorByGroup, summarizes } from "../../../_ui/grouped";
import { paletteColor } from "../../../_ui/living-table";
import { resultRows } from "../../../_ui/table-rows";
import { ColumnPlayground } from "./column-playground";
import { CombinePlayground, type Tested } from "./combine-playground";
import { Explainer } from "./explainer";
import { FunctionPlayground } from "./function-playground";
import frame from "./lesson-frame.module.css";
import { GroupPlayground } from "./group-playground";
import { LessonHeader } from "./lesson-header";
import { infoOf } from "./lesson-info";
import { LessonSky } from "./lesson-sky";
import styles from "./material.module.css";
import { LimitPlayground } from "./limit-playground";
import { NullPlayground, type Asked } from "./null-playground";
import { Opening } from "./opening";
import { OrderPlayground } from "./order-playground";
import { PatternPlayground, type Named } from "./pattern-playground";
import { PlacePlayground } from "./place-playground";
import { RangePlayground, type Priced } from "./range-playground";
import { RecapList } from "./recap-list";
import { RuleBook, type RuleExample } from "./rule-book";
import { SignPlayground } from "./sign-playground";
import { Speech } from "./speech";
import { TrapStory } from "./trap-story";

type Props = { params: Promise<{ modul: string; pelajaran: string }> };

export const dynamicParams = false;
export const generateStaticParams = () =>
  lessons.map((lesson) => {
    const [modul, pelajaran] = addressOf(lesson.id).split("/");
    return { modul: modul!, pelajaran: pelajaran! };
  });

async function lessonOf({ params }: Props) {
  const { modul, pelajaran } = await params;
  return lessonAt(`${modul}/${pelajaran}`)!;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const lesson = await lessonOf(props);
  return { title: `${lesson.title} | BarisSQL`, description: lesson.goals.join(". ") };
}

/** Materi: satu gagasan dalam enam bagian, dari permintaan di kedai sampai catatan ringkas. Tantangan akhir hanya punya halaman pembuka. */
export default async function Page(props: Props) {
  const lesson = await lessonOf(props);
  if (!isTaught(lesson)) return <Opening lesson={lesson} />;
  const { rules, trap } = savedExamples(lesson);
  const trace = savedDemo(lesson);
  const speaker = trace.steps[0]!.rowsOut.findIndex((row) => Object.values(row.cells).includes(lesson.aside.row));
  const color = canTray(trace) ? trayStageAt(trace, settled(trace, 0)).rows[speaker]!.color : speaker;
  const shownOf = shownIn(lesson);
  return (
    <div className={frame.base}>
      <div className={frame.sky}>
        <LessonSky />
        <LessonHeader lesson={infoOf(lesson)} current={0} />
        <Explainer heading={lesson.heading} request={lesson.request} trace={trace} steps={lesson.demo.steps} />
      </div>
      <RuleBook rules={lesson.rules} examples={lesson.rules.map(({ sql }, index) => shownOf(sql, rules[index]!))} />
      <Play lesson={lesson} />
      <TrapStory trap={lesson.trap} {...trapRows(lesson, trap)} />
      <section className={styles.closing} aria-label="Catatan ringkas">
        <div className={styles.notes}>
          <h2>Yang perlu diingat</h2>
          <RecapList notes={lesson.recap} />
          <Speech tone="note" color={paletteColor(color)} sunglasses><p>{lesson.aside.says}</p></Speech>
        </div>
        <div className={styles.turn}>
          <h2>{lesson.closing}</h2>
          <Link href={lessonPath(addressOf(lesson.id), 1)} className={styles.start}>Kerjakan Soal 1</Link>
          <div className={styles.crowd} aria-hidden="true">
            {[3, 0, 2].map((color) => (
              <svg key={color} viewBox="-87 -52 119 120"><RowCharacter unit={31} length={3} color={paletteColor(color)} legs /></svg>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

/** Isi etalase sebelum dan sesudah diperbaiki. Kelompok yang salah ditulis berurutan, supaya nilai yang berulang kelihatan bersebelahan. */
function trapRows(lesson: TaughtLesson, saved: SavedExamples["trap"]) {
  const shownOf = shownIn(lesson);
  const { wrong, right } = lesson.trap;
  const [before, after] = [shownOf(wrong, saved.wrong, saved), shownOf(right, saved.right)];
  if (!before.grouped || /\bORDER BY\b/.test(wrong)) return { before, after };
  const ordered = ({ rows }: RuleExample) => rows.filter((row) => row.state !== "missing").sort((a, b) => inOrder(a.cells[0]!, b.cells[0]!));
  return { before: { ...before, rows: ordered(before) }, after: { ...after, rows: ordered(after) } };
}

/** Hasil contoh sebagai tokoh baris, dengan warna yang sama seperti di tabel asalnya. */
function shownIn(lesson: TaughtLesson) {
  const tables = savedTables(lesson.seed);
  return (sql: string, result: QueryResult, wanted?: { right: QueryResult; difference: Difference }) => {
    const table = tables.find((item) => item.name === /FROM (\w+)/.exec(sql)?.[1])!;
    const source = { columns: table.columns.map((column) => column.name), rows: table.rows };
    return {
      columns: result.columns,
      rows: resultRows(result, wanted?.right ?? result, wanted?.difference ?? null, source, colorByGroup(sql, source)),
      total: table.rows.length,
      grouped: summarizes(sql),
    };
  };
}

/** Bagian "coba sendiri", dengan baris yang warnanya sama seperti di tabelnya. */
function Play({ lesson: { seed, play } }: { lesson: TaughtLesson }) {
  const table = savedTables(seed).find((item) => item.name === play.table)!;
  const columns = table.columns.map((column) => column.name);
  const rawCell = (row: number, name: string) => table.rows[row]![columns.indexOf(name)] ?? null;
  const cell = (row: number, name: string) => rawCell(row, name)!;
  switch (play.kind) {
    case "signs": {
      const players = play.rows.map((name) => {
        const row = table.rows.findIndex((_, index) => cell(index, "nama") === name);
        return { name, value: Number(cell(row, play.column)), color: paletteColor(row) };
      });
      return <SignPlayground play={play} players={players} />;
    }
    case "columns": return <ColumnPlayground play={play} source={{ columns, rows: table.rows }} />;
    case "groups": return <GroupPlayground play={play} source={{ columns, rows: table.rows }} />;
    case "functions": return <FunctionPlayground play={play} source={{ columns, rows: table.rows }} />;
    case "limit": return <LimitPlayground play={play} source={{ columns, rows: table.rows }} />;
    case "places": return <PlacePlayground play={play} source={{ columns, rows: table.rows }} />;
    case "order": return <OrderPlayground play={play} source={{ columns, rows: table.rows }} />;
    case "combine": {
      const [first, second] = play.conditions;
      const players = table.rows.map((_, row): Tested => ({ name: cell(row, "nama"), cells: [cell(row, first.column), cell(row, second.column)], color: row }));
      return <CombinePlayground play={play} players={players} />;
    }
    case "range": {
      const players = table.rows.map((_, row): Priced => ({ name: cell(row, "nama"), value: Number(cell(row, play.column)), color: row }));
      return <RangePlayground play={play} players={players} />;
    }
    case "pattern": {
      const players = table.rows.map((_, row): Named => ({ name: cell(row, "nama"), text: cell(row, play.column), color: row }));
      return <PatternPlayground play={play} players={players} />;
    }
    case "nulls": {
      const players = table.rows.map((_, row): Asked => ({ name: cell(row, "nama"), cell: rawCell(row, play.column), color: row }));
      return <NullPlayground play={play} players={players} />;
    }
  }
}
