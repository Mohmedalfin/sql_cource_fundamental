import type { Metadata } from "next";
import { lessons } from "../../../../content/modules";
import { savedResults, savedTables } from "../../../../content/saved";
import { seeds } from "../../../../content/seeds";
import { Workbench } from "./workbench";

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

export default async function Page(props: Props) {
  const lesson = await lessonOf(props);
  const { data, hiddenData } = seeds[lesson.seed];
  return (
    <Workbench
      lesson={{ id: lesson.id, title: lesson.title }}
      exercise={lesson.exercises[0]!}
      position={[1, lesson.exercises.length]}
      expected={savedResults(lesson)[0]!}
      tables={savedTables(lesson.seed)}
      data={data}
      hiddenData={hiddenData}
    />
  );
}
