import type { Metadata } from "next";
import { lessons } from "../../../../../content/modules";
import { savedResults, savedTables } from "../../../../../content/saved";
import { seeds } from "../../../../../content/seeds";
import { linksOf, openExercises } from "../lesson-header";
import { Workbench } from "./workbench";

type Props = { params: Promise<{ modul: string; pelajaran: string; soal: string }> };

export const dynamicParams = false;
export const generateStaticParams = () =>
  lessons.flatMap((lesson) => {
    const [modul, pelajaran] = lesson.id.split(".");
    return openExercises(lesson).map((_, index) => ({ modul: modul!, pelajaran: pelajaran!, soal: String(index + 1) }));
  });

async function exerciseOf({ params }: Props) {
  const { modul, pelajaran, soal } = await params;
  const lesson = lessons.find((item) => item.id === `${modul}.${pelajaran}`)!;
  const number = Number(soal);
  return { lesson, number, exercise: lesson.exercises[number - 1]! };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lesson, number, exercise } = await exerciseOf(props);
  return { title: `Soal ${number}: ${exercise.title} | BarisSQL`, description: `${lesson.title}. ${exercise.prompt}` };
}

export default async function Page(props: Props) {
  const { lesson, number, exercise } = await exerciseOf(props);
  const { data, hiddenData } = seeds[lesson.seed];
  return (
    <Workbench
      title={lesson.title}
      links={linksOf(lesson)}
      exercise={exercise}
      position={[number, lesson.exercises.length]}
      expected={savedResults(lesson)[number - 1]!}
      tables={savedTables(lesson.seed)}
      data={data}
      hiddenData={hiddenData}
    />
  );
}
