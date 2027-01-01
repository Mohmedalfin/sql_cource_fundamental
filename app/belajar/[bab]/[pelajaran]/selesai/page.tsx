import type { Metadata } from "next";
import { Summary } from "@/features/lesson/summary";
import { lessonOf, lessonParams, type LessonProps } from "../params";

export const dynamicParams = false;
export const generateStaticParams = () => lessonParams().map(({ bab, pelajaran }) => ({ bab, pelajaran }));

export async function generateMetadata(props: LessonProps): Promise<Metadata> {
  return { title: `Ringkasan: ${(await lessonOf(props)).title} | BarisSQL` };
}

export default async function Page(props: LessonProps) {
  return <Summary lesson={await lessonOf(props)} />;
}
