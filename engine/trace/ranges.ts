/** Letak tiap klausa di teks query, sebagai indeks string JavaScript. */
import type { ScanToken } from "libpg-query";

export type Range = [number, number];

export type Ranges = {
  from: Range;
  select: Range;
  /** Isi SELECT tanpa kata SELECT-nya. */
  items: Range;
  tables: Range[];
  joins: Range[];
  where: Range;
  group: Range;
  having: Range;
  order: Range;
  limit: Range;
};

/** Parser menghitung posisi dalam byte UTF-8, editor dalam indeks string. */
export function byteToIndex(sql: string): number[] {
  const map: number[] = [];
  const encoder = new TextEncoder();
  let byte = 0;
  let index = 0;
  for (const char of sql) {
    const length = encoder.encode(char).length;
    for (let i = 0; i < length; i++) map[byte + i] = index;
    byte += length;
    index += char.length;
  }
  map[byte] = index;
  return map;
}

type Word = { word: string; start: number; end: number; depth: number };

function words(sql: string, tokens: ScanToken[]): Word[] {
  const map = byteToIndex(sql);
  let depth = 0;
  return tokens
    .filter((token) => !token.tokenName.endsWith("_COMMENT") && token.text !== ";")
    .map((token) => {
      if (token.text === ")") depth--;
      const word = { word: token.text.toLowerCase(), start: map[token.start]!, end: map[token.end]!, depth };
      if (token.text === "(") depth++;
      return word;
    });
}

export function clauseRanges(sql: string, tokens: ScanToken[]): Ranges {
  const list = words(sql, tokens);
  const span = (first: number, afterLast: number): Range =>
    first >= 0 && afterLast > first ? [list[first]!.start, list[afterLast - 1]!.end] : [0, sql.length];
  const top = (predicate: (word: Word, i: number) => boolean) =>
    list.findIndex((word, i) => word.depth === 0 && predicate(word, i));

  const selectAt = top((w) => w.word === "select");
  // "IS DISTINCT FROM" bukan klausa FROM.
  const fromAt = top((w, i) => w.word === "from" && list[i - 1]?.word !== "distinct");
  const whereAt = top((w) => w.word === "where");
  const end = list.length;
  const groupAt = top((w, i) => w.word === "group" && list[i + 1]?.word === "by");
  const orderAt = top((w, i) => w.word === "order" && list[i + 1]?.word === "by");
  const limitAt = top((w, i) => i > fromAt && ["limit", "offset", "fetch"].includes(w.word));
  const orderEnd = limitAt > orderAt ? limitAt : end;
  const havingAt = top((w) => w.word === "having");
  const havingEnd = orderAt >= 0 ? orderAt : limitAt >= 0 ? limitAt : end;
  const groupEnd = havingAt >= 0 ? havingAt : havingEnd;
  const whereEnd = groupAt >= 0 ? groupAt : groupEnd;
  const fromEnd = whereAt >= 0 ? whereAt : whereEnd;

  // Koma di antara dua tabel juga menggabungkan, sama seperti CROSS JOIN.
  const joinWords = list.flatMap((w, i) => (i > fromAt && i < fromEnd && w.depth === 0 && ["join", ","].includes(w.word) ? [i] : []));
  const joinStarts = joinWords.map((i) => {
    let start = i;
    while (list[i]!.word === "join" && ["inner", "left", "right", "full", "outer", "cross"].includes(list[start - 1]?.word ?? "")) start--;
    return start;
  });
  const joinEnds = joinStarts.map((_, i) => joinStarts[i + 1] ?? fromEnd);
  // CROSS JOIN dan koma tidak punya ON, jadi tabelnya sampai di ujung.
  const onWords = joinWords.map((i, n) => list.findIndex((w, j) => j > i && j < joinEnds[n]! && w.depth === 0 && w.word === "on"));

  return {
    select: span(selectAt, fromAt),
    items: span(selectAt + 1, fromAt),
    from: span(fromAt, fromEnd),
    tables: [
      span(fromAt, joinStarts[0] ?? fromEnd),
      ...joinWords.map((i, n) => span(i + 1, onWords[n]! < 0 ? joinEnds[n]! : onWords[n]!)),
    ],
    joins: joinStarts.map((start, i) => span(start, joinEnds[i]!)),
    where: span(whereAt, whereEnd),
    group: span(groupAt, groupEnd),
    having: span(havingAt, havingEnd),
    order: span(orderAt, orderEnd),
    limit: span(limitAt, end),
  };
}
