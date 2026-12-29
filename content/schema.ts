/** Format satu pelajaran. Isi yang salah gagal saat build. */
import { z } from "zod";
import { seeds, type SeedName } from "./seeds";

const text = z.string().trim().min(1);

const exercise = z.strictObject({
  title: text,
  prompt: text,
  /** Tabel yang dibuka lebih dulu di panel data. */
  table: text,
  /** Isi awal editor. Kosong berarti menulis dari nol. */
  starter: z.string(),
  solution: text,
  /** Urutan baris ikut dinilai. Solusinya harus punya urutan yang pasti. */
  ordered: z.boolean(),
  /** Dibuka satu per satu, dari arah berpikir sampai hampir jawaban. */
  hints: z.array(text).min(1),
  /** Satu kalimat setelah jawaban benar: apa yang baru saja dibuktikan. */
  takeaway: text,
});

const lesson = z.strictObject({
  id: z.string().regex(/^\d+\.\d+$/),
  title: text,
  minutes: z.int().min(1).max(20),
  seed: z.enum(Object.keys(seeds) as [SeedName, ...SeedName[]]),
  goals: z.array(text).min(1),
  /** Materi: satu gagasan, lalu contoh yang dianimasikan. */
  heading: text,
  explanation: z.array(text).min(1),
  demo: z.strictObject({
    caption: text,
    sql: text,
    /** Catatan per jenis langkah di animasi. */
    notes: z.partialRecord(z.enum(["scan", "join", "filter", "group", "project", "sort", "limit"]), text),
  }),
  exercises: z.array(exercise).min(1),
  /** Catatan untuk diingat di layar selesai. */
  recap: z.array(text).min(1).max(4),
});

export type Lesson = z.infer<typeof lesson>;
export type Exercise = z.infer<typeof exercise>;

export function defineLesson(input: Lesson): Lesson {
  const result = lesson.safeParse(input);
  if (!result.success) throw new Error(`Pelajaran ${input.id}:\n${z.prettifyError(result.error)}`);
  return result.data;
}
