export type RowRef = { table: string; rid: string };

/** `cells` menyimpan nilai dalam bentuk teks PostgreSQL, atau null. */
export type TraceRow = { key: string; sources: RowRef[]; cells: Record<string, unknown> };

export type StepKind =
  | "create" | "insert" | "update" | "delete" | "reject"
  | "scan" | "join" | "filter" | "group" | "having"
  | "window" | "project" | "distinct" | "setop" | "sort" | "limit"
  | "cte";

export type DropReason = "false" | "unknown" | "no_match" | "cut";

export type Issue = { code: string; severity: "error" | "warning"; rows: string[]; message: string };

export type Group = { key: string; label: string; members: string[] };

export type Verdict = "true" | "false" | "unknown";

/** Satu syarat yang sudah diisi nilai baris atau kelompoknya. */
export type Test = {
  text: string;
  verdict: Verdict;
  /** Tidak ada kalau bentuk syaratnya tidak dikenal, misalnya `harga * 2 > 30000`. */
  reason?: Reason;
};

/** `column` nama kolom atau hitungan, misalnya `sum(total)`. `left` adalah isinya. Semua nilai ditulis seperti di SQL, jadi teks memakai petik. */
type Subject = { column: string; left: string };
export type Reason =
  | (Subject & { kind: "compare"; operator: string; right: string })
  | (Subject & { kind: "between"; low: string; high: string; negated: boolean })
  | (Subject & { kind: "in"; items: string[]; negated: boolean })
  | (Subject & { kind: "like"; pattern: string; negated: boolean; anyCase: boolean })
  /** `negated`: IS NOT NULL. */
  | (Subject & { kind: "null"; negated: boolean })
  | { kind: "not"; part: Test }
  | { kind: "and"; parts: Test[] }
  | { kind: "or"; parts: Test[] };

/** `cross` juga untuk dua tabel yang dipisah koma di FROM. */
export type JoinKind = "inner" | "left" | "right" | "full" | "cross";

export type JoinInfo = {
  kind: JoinKind;
  /** Kolom yang disamakan di ON: milik tabel yang sudah ada, lalu milik tabel yang baru datang. Syarat bentuk lain tidak dicatat. */
  keys: { left: string; right: string }[];
};

export type Step = {
  id: string;
  kind: StepKind;
  /** Bagian query yang disorot, sebagai indeks string JavaScript. */
  sqlRange: [number, number];
  rowsIn: TraceRow[];
  rowsOut: TraceRow[];
  dropped: { key: string; reason: DropReason }[];
  join?: JoinInfo;
  groups?: Group[];
  /** Khusus GROUP BY: nama kolom pengelompoknya di `cells`. Sisanya hitungan. Kosong kalau semua baris satu kelompok. */
  by?: string[];
  /** Khusus ORDER BY: kolom hasil yang diurutkan, atau null kalau tidak ditampilkan. */
  order?: { column: number | null; descending: boolean }[];
  /** Khusus WHERE dan HAVING: ujian tiap baris atau kelompok menurut kuncinya. Syarat AND diuji sendiri-sendiri. */
  tests?: Record<string, Test[]>;
  stats: { rowsIn: number; rowsOut: number; groups?: number };
  issues: Issue[];
};

export type Trace = {
  sql: string;
  steps: Step[];
  result: { columns: string[]; rows: unknown[][] };
  coverage: "full" | "result_only";
  unsupported?: string;
};

/** Langkah tempat hasil user mulai berbeda dari yang diminta. */
export type Cause = {
  /** Nomor langkah di Trace user. */
  step: number;
  /** Kunci baris yang terbuang di langkah itu, padahal diminta. */
  missing: string[];
  /** Kunci baris yang lolos dari langkah itu, padahal tidak diminta. Di GROUP BY: kelompok yang salah. */
  extra: string[];
  /** Barisnya terbuang di WHERE, padahal soal menyaring kelompoknya di HAVING. */
  tooEarly?: boolean;
  /** Hitungan yang salah, dengan kolom hasil tempatnya tampil. Hanya kalau isi kelompoknya sudah benar. */
  counts?: { label: string; column: string }[];
  /** Kelompoknya dibuat dari kolom yang lain. Tidak ada kalau kelompoknya sudah benar dan hanya hitungannya yang salah. */
  grouping?: {
    /** Banyaknya kelompok di query user dan yang diminta. */
    made: number;
    wanted: number;
    /** Kolom yang tidak perlu dikelompokkan. */
    needless: string[];
    /** Kolom yang belum dikelompokkan. */
    lacking: string[];
  };
  /** Pasangan di satu JOIN berbeda dari yang diminta. `left` dan `right` menurut urutan tabel di query user. */
  pairs?: {
    /** Semua baris kiri, dengan kunci baris kanan yang disambungkan user dan yang seharusnya. */
    rows: { left: string; made: string[]; wanted: string[] }[];
    /** Kolom yang seharusnya disamakan. `table`: tabel pemilik kolom `left`. */
    keys: { table: string; left: string; right: string }[];
  };
};
