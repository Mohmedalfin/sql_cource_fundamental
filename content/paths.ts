/** Alamat layar pelajaran, dari alamat pelajarannya di outline.ts, misalnya "menyaring-baris/where". */
export type LessonStep = number | "selesai";

/** Tanpa langkah berarti Materi. */
export const lessonPath = (address: string, step?: LessonStep) =>
  `/belajar/${address}${step ? `/${typeof step === "number" ? exerciseSlug(step) : step}` : ""}`;

export const exerciseSlug = (number: number) => `soal-${number}`;
export const stepOf = (slug: string) => Number(slug.replace("soal-", ""));
