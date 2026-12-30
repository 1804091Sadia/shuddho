// Punctuation, spacing and Unicode problems in Bangla text.
import type { Issue } from './types.ts';
import { aksharas, allWords, banglaShare } from './tokenize.ts';
import { canon } from './verbs.ts';
import { wordAt } from './util.ts';

const ABBR = new Set(
  'মো মোছা মোসা ড ডা অব খ্রি পৃ প্রা লি সা রা আ রহ ইং নং বি এ এস এম জে কে ইউ পি সি ডি টি আর এল এন ও কো জনাব'.split(' ').map(canon),
);
const VISARGA_OK = new Set('পুনঃ অতঃ ইতঃ নমঃ দুঃ উঃ আঃ বাঃ ছিঃ ইঃ মোঃ'.split(' ').map(canon));
const REPEAT = new Set('এবং কিন্তু অথবা বা এর জন্য থেকে হয়েছে হবে এই যে ও the and of to a in is'.split(' ').map(canon));

export function checkPunct(text: string): Issue[] {
  const out: Issue[] = [];
  const push = (i: Omit<Issue, 'key'>) => out.push({ ...i, key: `${i.cat}:${i.text}:${i.fixes[0] ?? ''}` });
  const bangla = banglaShare(text) > 0.5;

  if (bangla) {
    // Space before । , ? ! ; :
    for (const m of text.matchAll(/([ঀ-৿]) +([।,;:?!])/g)) {
      const start = (m.index ?? 0) + 1;
      const end = start + m[0].length - 1;
      push({
        cat: 'punct', start, end, text: text.slice(start, end), fixes: [m[2]], sure: true,
        msg: { bn: 'যতিচিহ্নের আগে ফাঁকা জায়গা হয় না।', en: 'No space before a punctuation mark.' },
      });
    }
    // Missing space after । , ? ! ;
    for (const m of text.matchAll(/([।,;?!])(?=[অ-হড়-য়])/g)) {
      const start = m.index ?? 0;
      push({
        cat: 'punct', start, end: start + 1, text: m[1], fixes: [m[1] + ' '], sure: true,
        msg: { bn: 'যতিচিহ্নের পরে একটি ফাঁকা জায়গা দিন।', en: 'Add a space after the punctuation mark.' },
      });
    }
    // English full stop used as দাঁড়ি
    for (const m of text.matchAll(/([ঀ-৿]+)\.(?=\s|$)/g)) {
      const word = m[1];
      const n = aksharas(word);
      if (n < 2 || ABBR.has(canon(word))) continue;
      const start = (m.index ?? 0) + word.length;
      push({
        cat: 'punct', start, end: start + 1, text: '.', fixes: ['।'], sure: n >= 3,
        msg: { bn: 'বাংলা বাক্যের শেষে দাঁড়ি (।) দিন, ইংরেজি ফুলস্টপ (.) নয়।', en: 'End a Bangla sentence with a dari (।), not a full stop (.).' },
      });
    }
    // Visarga used as a colon: বিষয়ঃ → বিষয়:
    for (const m of text.matchAll(/([ঀ-৿]+)ঃ(?=[ \t]|\n|$)/g)) {
      const word = m[1] + 'ঃ';
      if (VISARGA_OK.has(canon(word)) || m[1].endsWith('ত') || aksharas(m[1]) < 2) continue;
      const start = m.index ?? 0;
      push({
        cat: 'punct', start, end: start + word.length, text: word, fixes: [m[1] + ':'], sure: true,
        msg: { bn: 'কোলন বোঝাতে বিসর্গ (ঃ) নয়, কোলন (:) ব্যবহার করুন — যেমন “বিষয়:”।', en: 'Use a colon (:), not a visarga (ঃ), as a colon — e.g. “বিষয়:”.' },
      });
    }
  }

  // Two or more spaces inside a line
  for (const m of text.matchAll(/(?<=\S) {2,}(?=\S)/g)) {
    const start = m.index ?? 0;
    push({
      cat: 'punct', start, end: start + m[0].length, text: m[0], fixes: [' '], sure: true,
      msg: { bn: 'একাধিক ফাঁকা জায়গা।', en: 'More than one space.' },
    });
  }

  // Accidentally repeated short words (Bangla doubling like ধীরে ধীরে is fine and not listed).
  const words = allWords(text);
  for (let i = 1; i < words.length; i++) {
    const a = words[i - 1];
    const b = words[i];
    if (a.text !== b.text || !REPEAT.has(canon(b.text)) || !/^ +$/.test(text.slice(a.end, b.start))) continue;
    push({
      cat: 'punct', start: a.end, end: b.end, text: text.slice(a.end, b.end), fixes: [''], sure: true,
      msg: { bn: 'একই শব্দ দুবার লেখা হয়েছে।', en: 'The same word appears twice.' },
    });
  }
  return out;
}

const UNI: { re: RegExp; fix: string; bn: string; en: string }[] = [
  { re: /ো/g, fix: 'ো', bn: 'ো-কার ভেঙে “ে” + “া” টাইপ হয়েছে। দেখতে এক হলেও খোঁজা ও বানান-পরীক্ষায় সমস্যা হয়।', en: 'ো is typed as two signs (ে + া). It looks the same but breaks search and spell-check.' },
  { re: /ৌ/g, fix: 'ৌ', bn: 'ৌ-কার ভেঙে টাইপ হয়েছে।', en: 'ৌ is typed as two signs.' },
  { re: /অা/g, fix: 'আ', bn: '“অ” + “া” দিয়ে “আ” লেখা হয়েছে।', en: '“আ” is typed as অ + া.' },
  { re: /([া-ৌ্])\1/g, fix: '$1', bn: 'একই কার/হসন্ত দুবার টাইপ হয়েছে।', en: 'The same vowel sign is typed twice.' },
];

export function checkUnicode(text: string): Issue[] {
  const out: Issue[] = [];
  for (const u of UNI) {
    for (const m of text.matchAll(u.re)) {
      const at = m.index ?? 0;
      const w = wordAt(text, at);
      const word = text.slice(w.start, w.end);
      const fixed = text.slice(w.start, at) + m[0].replace(new RegExp(u.re.source), u.fix) + text.slice(at + m[0].length, w.end);
      out.push({ key: `unicode:${word}`, cat: 'unicode', start: w.start, end: w.end, text: word, fixes: [fixed], sure: true, msg: { bn: u.bn, en: u.en } });
    }
  }
  return out;
}

/** Text typed with a legacy ANSI font (Bijoy/SutonnyMJ) shows up as Latin-1 junk like "‡kL nvwmbv". */
export function looksLegacy(text: string): boolean {
  const chars = text.replace(/\s/g, '');
  if (chars.length < 30) return false;
  const bangla = (chars.match(/[ঀ-৿]/g) ?? []).length;
  const junk = (chars.match(/[¡-ÿ†‡ˆŒœŠšŸŽž‘-„‰‹›]/g) ?? []).length;
  return bangla < chars.length * 0.05 && junk > chars.length * 0.04;
}
