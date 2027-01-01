import type { Metadata } from "next";
import { exerciseSlug, stepOf } from "@/content/paths";
import { savedResults, savedTables } from "@/content/saved";
import { seeds } from "@/content/seeds";
import { infoOf } from "@/features/lesson/lesson-info";
import { Workbench } from "@/features/exercise/workbench";
import { lessonOf, lessonParams, type LessonProps } from "../params";

type Props = LessonProps & { params: Promise<{ soal: string }> };

export const dynamicParams = false;
export const generateStaticParams = () =>
  lessonParams().flatMap(({ bab, pelajaran, lesson }) => lesson.exercises.map((_, index) => ({ bab, pelajaran, soal: exerciseSlug(index + 1) })));

async function exerciseOf(props: Props) {
  const lesson = await lessonOf(props);
  const number = stepOf((await props.params).soal);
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
