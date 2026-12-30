/** Alamat pelajaran, dipakai ketiga halamannya. */
import { lessons } from "@/content/modules";
import { addressOf, lessonAt } from "@/content/outline";

export type LessonProps = { params: Promise<{ bab: string; pelajaran: string }> };

export const lessonParams = () =>
  lessons.map((lesson) => {
    const [bab, pelajaran] = addressOf(lesson.id).split("/");
    return { bab: bab!, pelajaran: pelajaran!, lesson };
  });

/** Hanya untuk alamat dari `lessonParams`. Alamat lain sudah dijawab 404 oleh `dynamicParams`. */
export async function lessonOf({ params }: LessonProps) {
  const { bab, pelajaran } = await params;
  return lessonAt(`${bab}/${pelajaran}`)!;
}
