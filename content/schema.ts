/** Format satu pelajaran. Isi yang salah gagal saat build. */
import { z } from "zod";
import { seeds, type SeedName } from "./seeds";

const text = z.string().trim().min(1);

const exercise = z.strictObject({
  title: text,
  /** Melengkapi query, menulis dari kosong, memperbaiki yang salah, atau tantangan. */
  kind: z.enum(["complete", "write", "fix", "challenge"]),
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

const stepKind = z.enum(["scan", "join", "filter", "group", "project", "sort", "limit"]);

/** Satu aturan menulis, dengan contoh yang hasilnya disimpan mesin. */
const rule = z.strictObject({
  title: text,
  detail: text,
  sql: text,
  /** Cara menulis nilai, ditampilkan di bawah hasilnya. */
  values: z.array(z.strictObject({ kind: text, value: text, quoted: z.boolean() })).default([]),
});

/** Coba sendiri: satu tombol tanda pembanding, dan baris yang ikut atau tidak. */
const signs = z.strictObject({
  kind: z.literal("signs"),
  heading: text,
  intro: text,
  table: text,
  /** Kolom angka yang dibandingkan. */
  column: text,
  limit: z.int(),
  start: z.enum(["=", "!=", "<", "<=", ">", ">="]),
  /** Nama baris yang ikut bermain, urut dari kiri. */
  rows: z.array(text).min(3).max(6),
});

/** Query yang jalan dan kelihatannya benar, tetapi hasilnya bukan yang diminta. */
const trap = z.strictObject({ intro: text, wrong: text, why: text, right: text });

const lesson = z.strictObject({
  id: z.string().regex(/^\d+\.\d+$/),
  title: text,
  minutes: z.int().min(1).max(20),
  seed: z.enum(Object.keys(seeds) as [SeedName, ...SeedName[]]),
  goals: z.array(text).min(1),
  /** Materi: satu gagasan. Kata SQL di awal judulnya ditonjolkan. */
  heading: text,
  /** Kebutuhan di kedai yang membuat gagasannya diperlukan. */
  request: text,
  demo: z.strictObject({
    sql: text,
    /** Satu per langkah query, sesuai urutan kerjanya. */
    steps: z.array(z.strictObject({
      kind: stepKind,
      /** Lanjutan dari nama perintahnya, misalnya "membaca tabel". */
      title: text,
      detail: text,
      /** Kalimat di atas panggung setelah langkahnya selesai. */
      note: text,
    })).min(1),
  }),
  /** Diucapkan satu baris yang terbuang di contoh. */
  aside: z.strictObject({ row: text, says: text }),
  rules: z.array(rule).min(1).max(6),
  play: signs,
  trap,
  /** Ajakan sebelum tombol ke Soal 1. */
  closing: text,
  exercises: z.array(exercise).min(1),
  /** Judul layar selesai: apa yang sekarang bisa dilakukan user. */
  achievement: text,
  /** Catatan untuk diingat, di akhir Materi dan di layar selesai. */
  recap: z.array(text).min(1).max(4),
});

export type Lesson = z.infer<typeof lesson>;
export type Rule = z.infer<typeof rule>;
export type SignPlay = z.infer<typeof signs>;
export type Trap = z.infer<typeof trap>;
export type Exercise = z.infer<typeof exercise>;

export function defineLesson(input: z.input<typeof lesson>): Lesson {
  const result = lesson.safeParse(input);
  if (!result.success) throw new Error(`Pelajaran ${input.id}:\n${z.prettifyError(result.error)}`);
  return result.data;
}
