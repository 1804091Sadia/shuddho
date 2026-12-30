/**
 * য়/ড়/ঢ় can be stored as one code point (U+09DF…) or as letter + nukta. Unicode's NFC uses the
 * two-character form, but most Bangladeshi keyboards type the single one. Suggestions are written
 * in whichever form the document already uses, so accepting a fix never mixes the two.
 */
export function makeStyler(text: string): (s: string) => string {
  const composed = /[ড়ঢ়য়]/.test(text);
  const decomposed = /[ডঢয]়/.test(text);
  const useComposed = composed || !decomposed;
  return useComposed
    ? (s) => s.replace(/য়/g, 'য়').replace(/ড়/g, 'ড়').replace(/ঢ়/g, 'ঢ়')
    : (s) => s.normalize('NFC');
}

const WORD_CHAR = /[ঀ-৿‌‍A-Za-z]/;

/** The word around position i (for widening a mark that would otherwise cover only a vowel sign). */
export function wordAt(text: string, i: number): { start: number; end: number } {
  let s = i;
  let e = i;
  while (s > 0 && WORD_CHAR.test(text[s - 1])) s--;
  while (e < text.length && WORD_CHAR.test(text[e])) e++;
  return { start: s, end: Math.max(e, i + 1) };
}

export function clamp(n: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, n));
}
