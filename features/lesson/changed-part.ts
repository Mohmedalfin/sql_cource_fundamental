/** Bagian `text` yang tidak sama dengan `other`, dilebarkan sampai katanya utuh. */
export function changedPart(text: string, other: string): [number, number] {
  let start = 0;
  while (start < text.length && start < other.length && text[start] === other[start]) start++;
  let end = text.length;
  for (let at = other.length; end > start && at > start && text[end - 1] === other[at - 1]; at--) end--;
  while (start > 0 && inWord(text[start - 1]!)) start--;
  while (end < text.length && inWord(text[end]!)) end++;
  return [start, end];
}

const inWord = (letter: string) => /[^\s()]/.test(letter);
