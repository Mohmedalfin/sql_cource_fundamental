import type { Metadata } from "next";
import { lessons } from "../../../../../content/modules";
import { addressOf, lessonAt } from "../../../../../content/outline";
import { exerciseSlug, stepOf } from "../../../../../content/paths";
import { savedResults, savedTables } from "../../../../../content/saved";
import { seeds } from "../../../../../content/seeds";
import { infoOf } from "../lesson-info";
import { Workbench } from "./workbench";

type Props = { params: Promise<{ modul: string; pelajaran: string; soal: string }> };

export const dynamicParams = false;
export const generateStaticParams = () =>
  lessons.flatMap((lesson) => {
    const [modul, pelajaran] = addressOf(lesson.id).split("/");
    return lesson.exercises.map((_, index) => ({ modul: modul!, pelajaran: pelajaran!, soal: exerciseSlug(index + 1) }));
  });

async function exerciseOf({ params }: Props) {
  const { modul, pelajaran, soal } = await params;
  const lesson = lessonAt(`${modul}/${pelajaran}`)!;
  const number = stepOf(soal);
  return { lesson, number, exercise: lesson.exercises[number - 1]! };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lesson, number, exercise } = await exerciseOf(props);
  return { title: `Soal ${number}: ${exercise.title} | BarisSQL`, description: `${lesson.title}. ${exercise.prompt}` };
}

export default async function Page(props: Props) {
  const { lesson, number, exercise } = await exerciseOf(props);
  const { hiddenData } = seeds[lesson.seed];
  return (
    <Workbench
      key={number}
      lesson={infoOf(lesson)}
      exercise={exercise}
      clues={"clues" in lesson ? lesson.clues : undefined}
      number={number}
      expected={savedResults(lesson)[number - 1]!}
      tables={savedTables(lesson.seed)}
      hiddenData={hiddenData}
    />
  );
}
