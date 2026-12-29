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

/** Coba sendiri: kolom dinyalakan dan dimatikan, urutannya mengikuti urutan menekan. */
const columns = z.strictObject({
  kind: z.literal("columns"),
  heading: text,
  intro: text,
  table: text,
  /** Kolom yang sudah menyala, berurutan. */
  start: z.array(text).min(1),
});

/** Satu syarat yang digabung. Kolomnya tidak boleh berisi NULL. */
const condition = z.discriminatedUnion("sign", [
  z.strictObject({ column: text, sign: z.literal("="), value: text }),
  z.strictObject({ column: text, sign: z.enum(["<", "<=", ">", ">="]), value: z.int() }),
]);

/** Coba sendiri: dua syarat digabung dengan AND atau OR, lalu boleh dibalik dengan NOT. */
const combine = z.strictObject({
  kind: z.literal("combine"),
  heading: text,
  intro: text,
  table: text,
  conditions: z.tuple([condition, condition]),
});

/** Coba sendiri: dua batas BETWEEN digeser di garis angka. Batasnya boleh terbalik. */
const range = z.strictObject({
  kind: z.literal("range"),
  heading: text,
  intro: text,
  table: text,
  /** Kolom angka yang disaring. */
  column: text,
  /** Ujung garisnya. */
  min: z.int(),
  max: z.int(),
  step: z.int().positive(),
  start: z.tuple([z.int(), z.int()]),
}).refine(({ min, max, step, start }) => [max, ...start].every((value) => value >= min && value <= max && (value - min) % step === 0), "Batas harus tepat di salah satu langkah garisnya");

/** Coba sendiri: satu kata dan letaknya disusun menjadi pola LIKE. */
const pattern = z.strictObject({
  kind: z.literal("pattern"),
  heading: text,
  intro: text,
  table: text,
  /** Kolom teks yang dicocokkan. */
  column: text,
  words: z.array(z.string().regex(/^\p{L}+$/u)).min(2).max(3),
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
  /** Diucapkan satu baris di contoh. Kalau contohnya menyaring, baris yang terbuang. */
  aside: z.strictObject({ row: text, says: text }),
  rules: z.array(rule).min(1).max(6),
  play: z.discriminatedUnion("kind", [signs, columns, combine, range, pattern]),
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
export type ColumnPlay = z.infer<typeof columns>;
export type CombinePlay = z.infer<typeof combine>;
export type RangePlay = z.infer<typeof range>;
export type PatternPlay = z.infer<typeof pattern>;
export type Trap = z.infer<typeof trap>;
export type Exercise = z.infer<typeof exercise>;

export function defineLesson(input: z.input<typeof lesson>): Lesson {
  const result = lesson.safeParse(input);
  if (!result.success) throw new Error(`Pelajaran ${input.id}:\n${z.prettifyError(result.error)}`);
  return result.data;
}
