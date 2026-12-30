// A transparent readability heuristic for Bangla. It is not a validated grade level: it rewards
// short sentences and everyday words, and the UI shows exactly which numbers drive the score.
import type { Readability } from './types.ts';
import { aksharas, allWords, bnWords, hasConjunct } from './tokenize.ts';
import { clamp } from './util.ts';

export const LONG_SENTENCE = 20;

const PASSIVE = /(করা|দেওয়া|দেয়া|নেওয়া|নেয়া|পাঠানো|জানানো|গ্রহণ করা) (হয়েছে|হবে|হচ্ছে|হলো|হল|হয়|হইয়াছে|হইবে|হইল|হইতেছে)/gu;

export function isHardWord(w: string): boolean {
  const n = aksharas(w);
  return n >= 5 || (n >= 4 && hasConjunct(w));
}

export function readability(text: string): Readability {
  const sentences: { start: number; end: number; words: number }[] = [];
  const re = /[^।?!\n]+[।?!]*/g;
  for (const m of text.matchAll(re)) {
    const words = allWords(m[0]).length;
    if (words === 0) continue;
    const start = m.index ?? 0;
    sentences.push({ start, end: start + m[0].length, words });
  }
  const words = sentences.reduce((s, x) => s + x.words, 0);
  const bn = bnWords(text);
  const hardWords = bn.filter((t) => isHardWord(t.text)).length;
  const passive = [...text.normalize('NFC').matchAll(new RegExp(PASSIVE.source.normalize('NFC'), 'gu'))].length;
  const avgWords = sentences.length ? words / sentences.length : 0;
  const pctHard = bn.length ? (hardWords / bn.length) * 100 : 0;
  const per100 = words ? (passive / words) * 100 : 0;
  const score = words === 0 ? 100 : Math.round(clamp(100 - 1.8 * Math.max(0, avgWords - 8) - 1.3 * pctHard - 2 * per100, 0, 100));
  const level: Readability['level'] = score >= 80 ? 'very-easy' : score >= 65 ? 'easy' : score >= 50 ? 'medium' : score >= 35 ? 'hard' : 'very-hard';
  return {
    words,
    sentences: sentences.length,
    avgWords: Math.round(avgWords * 10) / 10,
    longSentences: sentences.filter((s) => s.words > LONG_SENTENCE),
    hardWords,
    passive,
    score,
    level,
  };
}
