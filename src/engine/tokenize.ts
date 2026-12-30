import type { Token } from './types.ts';

// Bangla letters, vowel signs, hasanta, nukta, chandrabindu, anusvara, visarga, khanda-ta,
// plus ZWNJ/ZWJ (they occur inside Bangla words). Digits (০-৯) and currency signs are excluded.
const BN_WORD = /[ঁ-ঃঅ-ঌএঐও-নপ-রলশ-হ়-ৄেৈো-ৎৗড়ঢ়য়-ৣৰৱ‌‍]+/g;

const ANY_WORD = /[ঁ-ঃঅ-ঌএঐও-নপ-রলশ-হ়-ৄেৈো-ৎৗড়ঢ়য়-ৣৰৱ‌‍A-Za-z০-৯0-9]+/g;

export const BN_LETTER = /[অ-হড়-য়]/;

/** Bangla word tokens with exact offsets into the original text. */
export function bnWords(text: string): Token[] {
  const out: Token[] = [];
  for (const m of text.matchAll(BN_WORD)) {
    const start = m.index ?? 0;
    out.push({ text: m[0], start, end: start + m[0].length });
  }
  return out;
}

/** Bangla + Latin word tokens (for counting words and finding repeats). */
export function allWords(text: string): Token[] {
  const out: Token[] = [];
  for (const m of text.matchAll(ANY_WORD)) {
    const start = m.index ?? 0;
    out.push({ text: m[0], start, end: start + m[0].length });
  }
  return out;
}

const CONSONANT = /[ক-হৎড়ঢ়য়]/;
const IND_VOWEL = /[অ-ঔ]/;

/** Rough syllable (akshara) count: a conjunct counts once, a vowel sign does not add one. */
export function aksharas(word: string): number {
  let n = 0;
  for (let i = 0; i < word.length; i++) {
    const c = word[i];
    if (IND_VOWEL.test(c)) n++;
    else if (CONSONANT.test(c) && word[i - 1] !== '্') n++;
  }
  return n;
}

export function hasConjunct(word: string): boolean {
  return /[ক-হ]্[ক-হ]/.test(word);
}

/** Share of characters that are Bangla script (0–1), ignoring spaces and punctuation. */
export function banglaShare(text: string): number {
  let bn = 0;
  let letters = 0;
  for (const ch of text) {
    if (/[ঀ-৿]/.test(ch)) {
      bn++;
      letters++;
    } else if (/\p{L}/u.test(ch)) letters++;
  }
  return letters ? bn / letters : 0;
}
