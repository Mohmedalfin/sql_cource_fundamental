import type { Metadata } from "next";
import Link from "next/link";
import { lessons } from "../../../../content/modules";
import { lessonPath } from "../../../../content/paths";
import { savedDemo, savedTables } from "../../../../content/saved";
import type { Lesson } from "../../../../content/schema";
import { RowCharacter } from "../../../_iso/row-character";
import { Eyes, paletteColor, rowColor } from "../../../_ui/living-table";
import { Explainer } from "./explainer";
import frame from "./lesson-frame.module.css";
import { LessonHeader } from "./lesson-header";
import { infoOf } from "./lesson-info";
import { LessonSky } from "./lesson-sky";
import styles from "./material.module.css";
import { SignPlayground, type Player } from "./sign-playground";

type Props = { params: Promise<{ modul: string; pelajaran: string }> };

export const dynamicParams = false;
export const generateStaticParams = () =>
  lessons.map((lesson) => {
    const [modul, pelajaran] = lesson.id.split(".");
    return { modul: modul!, pelajaran: pelajaran! };
  });

async function lessonOf({ params }: Props) {
  const { modul, pelajaran } = await params;
  return lessons.find((lesson) => lesson.id === `${modul}.${pelajaran}`)!;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const lesson = await lessonOf(props);
  return { title: `${lesson.title} | BarisSQL`, description: lesson.goals.join(". ") };
}

/** Materi: satu gagasan, contoh yang bergerak, lalu ajakan ke Soal 1. */
export default async function Page(props: Props) {
  const lesson = await lessonOf(props);
  const trace = savedDemo(lesson);
  const speaker = trace.steps[0]!.rowsOut.findIndex((row) => Object.values(row.cells).includes(lesson.aside.row));
  return (
    <div className={frame.base}>
      <div className={frame.sky}>
        <LessonSky />
        <LessonHeader lesson={infoOf(lesson)} current={0} />
        <Explainer
          heading={lesson.heading}
          trace={trace}
          steps={lesson.demo.steps}
          aside={{ says: lesson.aside.says, color: paletteColor(speaker) }}
        />
      </div>
      {lesson.signs && <SignPlayground play={lesson.signs} players={playersOf(lesson, lesson.signs)} />}
      {lesson.literals.length > 0 && (
        <section className={styles.literals} aria-label="Menulis teks dan angka">
          {lesson.literals.map(({ kind, value, title, detail }, index) => (
            <div key={value} className={styles.literal} data-kind={kind}>
              <div className={styles.written} data-quoted={kind === "text"}>
                <span className={styles.token} style={rowColor(index === 0 ? 1 : 0)}><Eyes mood="awake" />{value}</span>
              </div>
              <div><h2>{title}</h2><p>{detail}</p></div>
            </div>
          ))}
        </section>
      )}
      <section className={styles.closing} aria-labelledby="giliranmu">
        <h2 id="giliranmu">{lesson.closing}</h2>
        <Link href={lessonPath(lesson.id, 1)} className={styles.start}>Kerjakan Soal 1</Link>
        <div className={styles.crowd} aria-hidden="true">
          {[3, 0, 2, 1].map((color) => (
            <svg key={color} viewBox="-87 -52 119 120"><RowCharacter unit={31} length={3} color={paletteColor(color)} legs /></svg>
          ))}
        </div>
      </section>
    </div>
  );
}

/** Baris yang ikut bermain, dengan warna yang sama seperti di tabelnya. */
function playersOf(lesson: Lesson, { table: name, column, rows }: NonNullable<Lesson["signs"]>): Player[] {
  const table = savedTables(lesson.seed).find((item) => item.name === name)!;
  const at = (wanted: string) => table.columns.findIndex((item) => item.name === wanted);
  return rows.map((label) => {
    const index = table.rows.findIndex((row) => row[at("nama")] === label);
    return { name: label, value: Number(table.rows[index]![at(column)]), color: paletteColor(index) };
  });
}
