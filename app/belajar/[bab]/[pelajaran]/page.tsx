import type { Metadata } from "next";
import { Material } from "@/features/lesson/material";
import { lessonOf, lessonParams, type LessonProps } from "./params";

export const dynamicParams = false;
export const generateStaticParams = () => lessonParams().map(({ bab, pelajaran }) => ({ bab, pelajaran }));

export async function generateMetadata(props: LessonProps): Promise<Metadata> {
  const lesson = await lessonOf(props);
  return { title: `${lesson.title} | BarisSQL`, description: lesson.goals.join(". ") };
}

export default async function Page(props: LessonProps) {
  return <Material lesson={await lessonOf(props)} />;
}
