import Link from "next/link";
import { addressOf } from "@/content/outline";
import { lessonPath } from "@/content/paths";
import { savedDemo, savedExamples, savedTables, type SavedExamples } from "@/content/saved";
import { isTaught, type Lesson, type TaughtLesson } from "@/content/schema";
import type { QueryResult } from "@/engine/database";
import type { Difference } from "@/engine/grade";
import type { Trace, TraceRow } from "@/engine/trace/types";
import { settled } from "@/stage/process";
import { canTray, inOrder, trayStageAt } from "@/stage/trays";
import { Drawing } from "@/components/drawing";
import { RowCharacter } from "@/components/iso/row-character";
import { joinsTables, resultTint, summarizes } from "@/features/animation/grouped";
import { tintColor } from "@/features/animation/living-table";
import { resultRows, type Tint } from "@/features/animation/table-rows";
import { Play } from "@/features/playground/play";
import { Explainer } from "./explainer";
import frame from "./lesson-frame.module.css";
import { LessonHeader } from "./lesson-header";
import { infoOf } from "./lesson-info";
import { LessonSky } from "./lesson-sky";
import styles from "./material.module.css";
import { Opening } from "./opening";
import { RecapList } from "./recap-list";
import { RuleBook, type RuleExample } from "./rule-book";
import { Speech } from "./speech";
import { TrapStory } from "./trap-story";

/** Materi: satu gagasan dalam enam bagian, dari permintaan di kedai sampai catatan ringkas. Tantangan akhir hanya punya halaman pembuka. */
export function Material({ lesson }: { lesson: Lesson }) {
  if (!isTaught(lesson)) return <Opening lesson={lesson} />;
  const { rules, trap } = savedExamples(lesson);
  const trace = savedDemo(lesson);
  const color = speakerColor(lesson, trace);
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
          <Speech tone="note" color={tintColor(color)} sunglasses><p>{lesson.aside.says}</p></Speech>
        </div>
        <div className={styles.turn}>
          <h2>{lesson.closing}</h2>
          <Link href={lessonPath(addressOf(lesson.id), 1)} className={styles.start}>Kerjakan Soal 1</Link>
          <div className={styles.crowd} aria-hidden="true">
            {[3, 0, 2].map((color) => (
              <Drawing key={color} viewBox="-87 -52 119 120"><RowCharacter unit={31} length={3} color={tintColor(color)} legs /></Drawing>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

/** Warna baris yang berbicara, sama seperti di contohnya. */
function speakerColor({ aside }: TaughtLesson, trace: Trace): Tint {
  const says = (row: TraceRow) => Object.values(row.cells).includes(aside.row);
  if (joinsTables(trace.sql)) return trace.steps.find((step) => step.kind === "scan" && step.rowsOut.some(says))!.rowsOut[0]!.sources[0]!.table;
  const speaker = trace.steps[0]!.rowsOut.findIndex(says);
  return canTray(trace) ? trayStageAt(trace, settled(trace, 0)).rows[speaker]!.color : speaker;
}

/** Isi etalase sebelum dan sesudah diperbaiki. Kelompok yang salah ditulis berurutan, supaya nilai yang berulang kelihatan bersebelahan. Pasangan yang salah ada di semua barisnya, jadi tidak ditandai satu per satu. */
function trapRows(lesson: TaughtLesson, saved: SavedExamples["trap"]) {
  const shownOf = shownIn(lesson);
  const { wrong, right } = lesson.trap;
  const [before, after] = [shownOf(wrong, saved.wrong, saved), shownOf(right, saved.right)];
  if (before.joined) return { before: { ...before, rows: before.rows.filter((row) => row.state !== "missing").map((row) => ({ ...row, state: "normal" as const })) }, after };
  if (!before.grouped || /\bORDER BY\b/.test(wrong)) return { before, after };
  const ordered = ({ rows }: RuleExample) => rows.filter((row) => row.state !== "missing").sort((a, b) => inOrder(a.cells[0]!, b.cells[0]!));
  return { before: { ...before, rows: ordered(before) }, after: { ...after, rows: ordered(after) } };
}

/** Hasil contoh sebagai tokoh baris, dengan warna yang sama seperti di tabel asalnya. Di pelajaran JOIN, warnanya menurut tabel. */
function shownIn(lesson: TaughtLesson) {
  const joining = joinsTables(lesson.demo.sql);
  const tables = savedTables(lesson.seed);
  return (sql: string, result: QueryResult, wanted?: { right: QueryResult; difference: Difference }) => {
    const table = tables.find((item) => item.name === /FROM (\w+)/.exec(sql)?.[1])!;
    const source = { columns: table.columns.map((column) => column.name), rows: table.rows };
    return {
      columns: result.columns,
      rows: resultRows(result, wanted?.right ?? result, wanted?.difference ?? null, source, joining ? () => table.name : resultTint(sql, source)),
      total: table.rows.length,
      grouped: summarizes(sql),
      joined: joinsTables(sql),
    };
  };
}
