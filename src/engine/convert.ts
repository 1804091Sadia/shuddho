// সাধু → চলিত: find every sadhu word and offer its cholito form.
import type { Change, L10n, Token } from './types.ts';
import { bnWords } from './tokenize.ts';
import { canon, isPresentVerb, verbToCholito } from './verbs.ts';
import { SADHU_WORDS } from './lexicon.ts';
import { makeStyler } from './util.ts';

const WHY: Record<string, L10n> = {
  verb: { bn: 'সাধু ক্রিয়াপদ → চলিত রূপ', en: 'Sadhu verb form → cholito form' },
  pronoun: { bn: 'সাধু সর্বনাম/অব্যয় → চলিত রূপ', en: 'Sadhu pronoun or particle → cholito form' },
  neg: { bn: 'চলিত ভাষায় “নাই” ক্রিয়ার সঙ্গে যুক্ত হয়ে “-নি” হয়', en: 'In cholito, “নাই” after a verb becomes the suffix “-নি”' },
  nei: { bn: 'চলিত ভাষায় “নাই” → “নেই”', en: 'In cholito, “নাই” becomes “নেই”' },
  hoite: { bn: '“হইতে” অর্থ “থেকে” (অপাদান) নাকি “হতে” (ক্রিয়া) — দেখে নিন', en: '“হইতে” means “from” (থেকে) or “to be” (হতে) — check which' },
  guess: { bn: 'সম্ভাব্য সাধু ক্রিয়া — একবার দেখে নিন', en: 'Probably a sadhu verb — please check' },
};

const PARTICLES = ['ই', 'ও'];
const NAI = canon('নাই');
const HOITE = canon('হইতে');
const OPEKKHA = canon('অপেক্ষা');
const VERB_NEXT = new RegExp(`^(${canon('পার|হইব|হয়|হইল|হইয়া|চাই|চায়|লাগ|থাক|দেওয়া|দেয়া|দিব|হবে')})`, 'u');

function lookupWord(w: string): { options: string[]; sure: boolean } | null {
  const hit = SADHU_WORDS.get(w);
  if (hit) return { options: hit[0], sure: hit[1] };
  for (const p of PARTICLES) {
    if (w.length > 3 && w.endsWith(p)) {
      const inner = SADHU_WORDS.get(w.slice(0, -1));
      if (inner) return { options: inner[0].map((o) => o + p), sure: inner[1] };
    }
  }
  return null;
}

/** Adjacent tokens separated only by spaces (no punctuation or line break). */
const joined = (text: string, a: Token, b: Token) => /^ +$/.test(text.slice(a.end, b.start));

export function findSadhu(text: string): Change[] {
  const style = makeStyler(text);
  const toks = bnWords(text);
  const out: Change[] = [];
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    const w = canon(t.text);
    const next = toks[i + 1];
    const nextW = next && joined(text, t, next) ? canon(next.text) : '';

    if (w === NAI) {
      const prev = toks[i - 1];
      if (prev && joined(text, prev, t) && isPresentVerb(prev.text) && !out.some((c) => c.end > prev.start)) {
        out.push({ start: prev.start, end: t.end, from: text.slice(prev.start, t.end), options: [style(prev.text + 'নি')], sure: true, evidence: true, why: WHY.neg });
      } else {
        out.push({ start: t.start, end: t.end, from: t.text, options: [style('নেই')], sure: true, evidence: true, why: WHY.nei });
      }
      continue;
    }

    const bare = PARTICLES.some((p) => w === HOITE + p) ? w.slice(0, -1) : w;
    if (bare === HOITE) {
      const tail = w.slice(bare.length);
      const verbish = VERB_NEXT.test(nextW);
      out.push({
        start: t.start,
        end: t.end,
        from: t.text,
        options: verbish ? [style('হতে' + tail), style('থেকে' + tail)] : [style('থেকে' + tail), style('হতে' + tail)],
        sure: verbish,
        evidence: true,
        why: WHY.hoite,
      });
      continue;
    }

    if (w === OPEKKHA && /^কর/u.test(nextW)) continue; // অপেক্ষা করা = to wait

    const word = lookupWord(w);
    if (word) {
      out.push({ start: t.start, end: t.end, from: t.text, options: word.options.map(style), sure: word.sure, evidence: word.sure, why: WHY.pronoun });
      continue;
    }
    const verb = verbToCholito(w);
    if (verb) out.push({ start: t.start, end: t.end, from: t.text, options: [style(verb.cholito)], sure: verb.sure, evidence: verb.sure || verb.kind === 'perf', why: verb.sure ? WHY.verb : WHY.guess });
  }
  return out;
}

/** Apply chosen options. choice[i] = index into changes[i].options, or -1 to keep the original. */
export function applyChanges(text: string, changes: Change[], choice: (i: number) => number = () => 0): string {
  let out = '';
  let pos = 0;
  changes.forEach((c, i) => {
    const k = choice(i);
    out += text.slice(pos, c.start) + (k < 0 ? c.from : c.options[k] ?? c.from);
    pos = c.end;
  });
  return out + text.slice(pos);
}

export function toCholito(text: string): string {
  return applyChanges(text, findSadhu(text));
}
