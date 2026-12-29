/** Alamat layar pelajaran. Tanpa langkah berarti Materi. */
export type LessonStep = number | "selesai";

export const lessonPath = (id: string, step?: LessonStep) =>
  `/belajar/${id.replace(".", "/")}${step ? `/${step}` : ""}`;
