export type Lang = 'bn' | 'en';

export interface L10n {
  bn: string;
  en: string;
}

/** Kinds of issue, in the order they win when two overlap. */
export type Category = 'unicode' | 'spelling' | 'mixing' | 'punct' | 'simple';

export interface Issue {
  /** Stable key used to ignore an issue (same word + same advice). */
  key: string;
  cat: Category;
  start: number;
  end: number;
  /** The text being flagged (text.slice(start, end)). */
  text: string;
  /** Suggested replacements, best first. Empty = advice only. */
  fixes: string[];
  /** True when the first fix is safe to apply without looking (used by "Fix all"). */
  sure: boolean;
  msg: L10n;
}

/** One word changed by the sadhu → cholito converter. */
export interface Change {
  start: number;
  end: number;
  from: string;
  /** Options, best first. options[0] is used in the output by default. */
  options: string[];
  sure: boolean;
  /** The word is certainly sadhu (even if the right cholito form needs a human look). */
  evidence: boolean;
  why: L10n;
}

export interface Token {
  text: string;
  start: number;
  end: number;
}

export type Register = 'sadhu' | 'cholito' | 'mixed' | 'none';

export interface RegisterReport {
  style: Register;
  sadhu: number;
  cholito: number;
}

export interface Readability {
  words: number;
  sentences: number;
  avgWords: number;
  longSentences: { start: number; end: number; words: number }[];
  hardWords: number;
  passive: number;
  /** 0 (very hard) – 100 (very easy). Transparent heuristic, see readability.ts. */
  score: number;
  level: 'very-easy' | 'easy' | 'medium' | 'hard' | 'very-hard';
}

export interface CheckResult {
  issues: Issue[];
  register: RegisterReport;
  readability: Readability;
  /** Text looks like legacy Bijoy/SutonnyMJ (ANSI) rather than Unicode. */
  legacyEncoding: boolean;
}
