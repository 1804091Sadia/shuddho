// প্রমিত বানান (Bangla Academy standard spelling) and plain-language suggestions.
import type { Issue } from './types.ts';
import { bnWords } from './tokenize.ts';
import { canon } from './verbs.ts';
import { SIMPLER, SPELLING, SUFFIXES } from './lexicon.ts';
import { makeStyler } from './util.ts';

type Table = Map<string, [string[], boolean]>;

function lookup(table: Table, w: string): { fixes: string[]; sure: boolean } | null {
  const hit = table.get(w);
  if (hit) return { fixes: hit[0], sure: hit[1] };
  for (const suf of SUFFIXES) {
    if (w.length > suf.length + 1 && w.endsWith(suf)) {
      const base = table.get(w.slice(0, -suf.length));
      if (base) return { fixes: base[0].map((f) => f + suf), sure: base[1] };
    }
  }
  return null;
}

const SPELL_MSG = {
  bn: 'প্রমিত বাংলা বানান (বাংলা একাডেমি) অনুযায়ী এভাবে লিখুন।',
  en: 'Standard Bangla spelling (Bangla Academy) writes it this way.',
};

// Rules that work on letter patterns rather than whole words.
const PATTERNS: { re: RegExp; fix: (m: RegExpExecArray) => string; msg: { bn: string; en: string } }[] = [
  {
    // র-ফলার পরে একই ব্যঞ্জন দুবার নয়: কার্য্য → কার্য, কর্ম্ম → কর্ম
    re: /র্([ক-হ])্\1/g,
    fix: (m) => `র্${m[1]}`,
    msg: { bn: 'রেফ (র্)-এর পরে ব্যঞ্জন দ্বিত্ব হয় না।', en: 'No doubled consonant after reph (র্).' },
  },
  {
    re: /র্দ্ধ/g,
    fix: () => 'র্ধ',
    msg: { bn: 'রেফ (র্)-এর পরে “দ্ধ” নয়, “ধ” লিখুন: অর্ধ, বর্ধিত।', en: 'After reph write ধ, not দ্ধ: অর্ধ, বর্ধিত.' },
  },
  {
    re: /এ্যা/g,
    fix: () => 'অ্যা',
    msg: { bn: 'ইংরেজি “অ্যা” ধ্বনি “অ্যা” দিয়ে লিখুন (অ্যাপ, অ্যাকাউন্ট)।', en: 'Write the English “a” sound as অ্যা (অ্যাপ, অ্যাকাউন্ট).' },
  },
  {
    // শব্দশেষে বিসর্গ বাদ: মূলতঃ → মূলত
    re: /([ঀ-৿]{2,}ত)ঃ(?=[\s,।;:!?)]|$)/g,
    fix: (m) => m[1],
    msg: { bn: 'প্রমিত বানানে শব্দের শেষে বিসর্গ (ঃ) বাদ যায়: মূলত, প্রধানত।', en: 'Standard spelling drops a final visarga (ঃ): মূলত, প্রধানত.' },
  },
];

export function checkSpelling(text: string): Issue[] {
  const style = makeStyler(text);
  const out: Issue[] = [];
  for (const t of bnWords(text)) {
    const hit = lookup(SPELLING, canon(t.text));
    if (!hit) continue;
    const fixes = hit.fixes.map(style);
    if (fixes[0] === t.text) continue;
    out.push({ key: `spelling:${canon(t.text)}`, cat: 'spelling', start: t.start, end: t.end, text: t.text, fixes, sure: hit.sure, msg: SPELL_MSG });
  }
  for (const p of PATTERNS) {
    p.re.lastIndex = 0;
    for (let m = p.re.exec(text); m; m = p.re.exec(text)) {
      const start = m.index;
      const end = start + m[0].length;
      if (out.some((o) => o.start < end && start < o.end)) continue;
      // Widen to the whole word so the mark and the fix read naturally.
      let ws = start;
      let we = end;
      while (ws > 0 && /[ঀ-৿]/.test(text[ws - 1])) ws--;
      while (we < text.length && /[ঀ-৿]/.test(text[we]) && text[we] !== 'ঃ') we++;
      const word = text.slice(ws, we);
      const fixed = text.slice(ws, start) + p.fix(m) + text.slice(end, we);
      out.push({ key: `spelling:${canon(word)}`, cat: 'spelling', start: ws, end: we, text: word, fixes: [fixed], sure: true, msg: p.msg });
    }
  }
  return out;
}

export function checkSimpler(text: string): Issue[] {
  const style = makeStyler(text);
  const out: Issue[] = [];
  for (const t of bnWords(text)) {
    const hit = lookup(SIMPLER, canon(t.text));
    if (!hit) continue;
    out.push({
      key: `simple:${canon(t.text)}`,
      cat: 'simple',
      start: t.start,
      end: t.end,
      text: t.text,
      fixes: hit.fixes.map(style),
      sure: false,
      msg: {
        bn: 'কঠিন বা দাপ্তরিক শব্দ। সবার বোঝার জন্য সহজ শব্দ ব্যবহার করতে পারেন (আনুষ্ঠানিক চিঠিতে রেখেও দিতে পারেন)।',
        en: 'A heavy, formal word. A simpler one is easier for everyone (you may keep it in formal letters).',
      },
    });
  }
  return out;
}
