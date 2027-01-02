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

const stepKind = z.enum(["scan", "join", "filter", "group", "having", "project", "sort", "limit"]);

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

/** Coba sendiri: satu kolom yang sebagian isinya NULL ditanya dengan =, !=, = NULL, dan IS NULL. */
const nulls = z.strictObject({
  kind: z.literal("nulls"),
  heading: text,
  intro: text,
  table: text,
  column: text,
  /** Nilai yang dibandingkan, salah satu isi kolomnya. */
  value: text,
});

/** Coba sendiri: kolom pengelompok dinyalakan dan dimatikan, barisnya pindah nampan. */
const groups = z.strictObject({
  kind: z.literal("groups"),
  heading: text,
  intro: text,
  table: text,
  columns: z.array(text).min(2).max(3),
  /** Kolom angka yang dijumlahkan di tiap nampan. */
  sum: text,
  /** Kolom yang sudah menyala, menurut urutan `columns`. */
  start: z.array(text),
});

/** Coba sendiri: fungsi ringkasannya diganti, baris yang tidak dipakai tertidur. */
const functions = z.strictObject({
  kind: z.literal("functions"),
  heading: text,
  intro: text,
  table: text,
  /** `column` "*" hanya untuk COUNT. SUM dan AVG butuh kolom angka. */
  choices: z.array(z.strictObject({ name: z.enum(["COUNT", "SUM", "AVG", "MIN", "MAX"]), column: text })).min(2).max(6)
    .refine((choices) => choices.every(({ name, column }) => column !== "*" || name === "COUNT"), "Bintang hanya untuk COUNT"),
  /** Nomor pilihan yang pertama tampil, mulai dari 0. */
  start: z.int().min(0),
}).refine(({ choices, start }) => start < choices.length, "Pilihan pertamanya tidak ada");

/** Coba sendiri: batas WHERE digeser, barisnya terbuang sebelum naik nampan. `by` kolom tanggal, dan kedua kolomnya tidak boleh berisi NULL. */
const limit = z.strictObject({
  kind: z.literal("limit"),
  heading: text,
  intro: text,
  table: text,
  by: text,
  /** Kolom angka yang diuji. */
  column: text,
  min: z.int(),
  max: z.int(),
  step: z.int().positive(),
  start: z.int(),
}).refine(({ min, max, step, start }) => [max, start].every((value) => value >= min && value <= max && (value - min) % step === 0), "Batas harus tepat di salah satu langkah garisnya");

/** Coba sendiri: satu batas diuji di WHERE atau di HAVING, dan hasil keduanya berdampingan. */
const places = z.strictObject({
  kind: z.literal("places"),
  heading: text,
  intro: text,
  table: text,
  by: text,
  /** Kolom angka yang diuji di WHERE dan dijumlahkan di HAVING. */
  column: text,
  limits: z.array(z.int()).min(2).max(3),
  start: z.strictObject({ limit: z.int(), place: z.enum(["WHERE", "HAVING"]) }),
}).refine(({ limits, start }) => limits.includes(start.limit), "Batas pertamanya harus salah satu pilihannya");

/** Coba sendiri: baris ringkasan diurutkan menurut satu kolom, dengan atau tanpa DESC. Nilai tiap kolomnya tidak boleh ada yang sama. */
const order = z.strictObject({
  kind: z.literal("order"),
  heading: text,
  intro: text,
  table: text,
  /** Kolom tanggal pengelompoknya, dan kolom angka yang dijumlahkan. */
  by: text,
  sum: text,
  /** Kolom hasilnya: tanggalnya, banyaknya baris, dan jumlahnya. */
  columns: z.array(z.strictObject({ title: text, from: z.enum(["by", "count", "sum"]), says: z.strictObject({ ascending: text, descending: text }) })).length(3),
  start: z.strictObject({ column: text, descending: z.boolean() }),
}).refine(({ columns, start }) => columns.some(({ title }) => title === start.column), "Kolom pertamanya harus salah satu pilihannya");

/** Coba sendiri: satu kolom dipilih menjadi kunci, garisnya pindah dan hasilnya berubah. */
const keys = z.strictObject({
  kind: z.literal("keys"),
  heading: text,
  intro: text,
  /** Tabel di kiri. Kolom pertama pilihannya ikut tampil di hasil. */
  table: text,
  /** Tabel di kanan, kolom yang tetap menjadi kuncinya, dan kolom yang dibaca dari sana. */
  other: z.strictObject({ table: text, key: text, shows: text }),
  columns: z.array(z.strictObject({ name: text, tells: text, says: text })).min(2).max(3),
  start: text,
}).refine(({ columns, start }) => columns.some(({ name }) => name === start), "Kolom pertamanya harus salah satu pilihannya");

/** Coba sendiri: tabel dinyalakan satu per satu, tiap tabel satu baris query. Alias ditulis satu huruf. */
const tables = z.strictObject({
  kind: z.literal("tables"),
  heading: text,
  intro: text,
  /** Tabel pertama, selalu menyala. */
  table: text,
  /** Menurut urutan di query. Kolom pertama tetap tampil di ponsel. `on`: disambungkan ke tabel `to` yang sudah disebut di atasnya. */
  parts: z.array(z.strictObject({
    table: text, alias: z.string().length(1), columns: z.array(text).min(1).max(2),
    on: z.strictObject({ column: text, to: z.string().length(1), key: text }).optional(),
  })).min(2).max(4),
  /** Tempat tiap tabel dari kiri. Yang menyala harus selalu bersebelahan. */
  slots: z.array(z.string()),
  /** Kalimat untuk tiap susunan, misalnya "oi" untuk o dan i. */
  says: z.record(z.string(), text),
  start: z.array(z.string()),
}).refine(({ table, parts }) => parts.every(({ table: name, on }, index) => (index === 0 ? name === table && !on : on && parts.slice(0, index).some(({ alias }) => alias === on.to))), "Tiap tabel setelah yang pertama harus disambungkan ke tabel di atasnya")
  .refine(({ parts, slots }) => parts.map(({ alias }) => alias).sort().join() === [...slots].sort().join(), "Tiap tabel harus punya satu tempat");

/** Query yang jalan dan kelihatannya benar, tetapi hasilnya bukan yang diminta. */
const trap = z.strictObject({ intro: text, wrong: text, why: text, right: text });

/** Kata di pertanyaan sehari-hari, dan perintah yang biasanya cocok. */
const clue = z.strictObject({ words: z.array(text).min(1), commands: z.array(text).min(1) });

/** Yang ada di setiap pelajaran. */
const shared = {
  id: z.string().regex(/^\d+\.\d+$/),
  title: text,
  minutes: z.int().min(1).max(20),
  seed: z.enum(Object.keys(seeds) as [SeedName, ...SeedName[]]),
  goals: z.array(text).min(1),
  exercises: z.array(exercise).min(1),
  /** Judul layar selesai: apa yang sekarang bisa dilakukan user. */
  achievement: text,
  /** Catatan untuk diingat, di layar selesai dan di Materi atau halaman pembuka. */
  recap: z.array(text).min(1).max(4),
};

const lesson = z.strictObject({
  ...shared,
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
  play: z.discriminatedUnion("kind", [signs, columns, combine, range, pattern, nulls, groups, functions, limit, places, order, keys, tables]),
  trap,
  /** Ajakan sebelum tombol ke Soal 1. */
  closing: text,
});

/** Tantangan akhir sebuah bab: tanpa Materi, hanya halaman pembuka dan catatan kata. */
const challenge = z.strictObject({
  ...shared,
  heading: text,
  request: text,
  clues: z.array(clue).min(1).max(9),
});

/** Pelajaran dengan Materi. */
export type TaughtLesson = z.infer<typeof lesson>;
export type Challenge = z.infer<typeof challenge>;
export type Lesson = TaughtLesson | Challenge;
export type Clue = z.infer<typeof clue>;
export type Rule = z.infer<typeof rule>;
export type SignPlay = z.infer<typeof signs>;
export type ColumnPlay = z.infer<typeof columns>;
export type CombinePlay = z.infer<typeof combine>;
export type RangePlay = z.infer<typeof range>;
export type PatternPlay = z.infer<typeof pattern>;
export type NullPlay = z.infer<typeof nulls>;
export type GroupPlay = z.infer<typeof groups>;
export type FunctionPlay = z.infer<typeof functions>;
export type LimitPlay = z.infer<typeof limit>;
export type PlacesPlay = z.infer<typeof places>;
export type OrderPlay = z.infer<typeof order>;
export type KeyPlay = z.infer<typeof keys>;
export type TablePlay = z.infer<typeof tables>;
export type Trap = z.infer<typeof trap>;
export type Exercise = z.infer<typeof exercise>;

export const isTaught = (item: Lesson): item is TaughtLesson => "demo" in item;

export const defineLesson = (input: z.input<typeof lesson>): TaughtLesson => read(lesson, input);
export const defineChallenge = (input: z.input<typeof challenge>): Challenge => read(challenge, input);

function read<Format extends z.ZodType>(format: Format, input: { id: string }): z.output<Format> {
  const result = format.safeParse(input);
  if (!result.success) throw new Error(`Pelajaran ${input.id}:\n${z.prettifyError(result.error)}`);
  return result.data;
}
