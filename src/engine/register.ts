// সাধু না চলিত? Count clear evidence for each style and flag the minority (গুরুচণ্ডালী দোষ).
import type { Issue, RegisterReport } from './types.ts';
import { bnWords } from './tokenize.ts';
import { canon, isPresentVerb, verbToSadhu } from './verbs.ts';
import { CHOLITO_WORDS } from './lexicon.ts';
import { findSadhu } from './convert.ts';
import { makeStyler } from './util.ts';

interface Marker {
  start: number;
  end: number;
  text: string;
  fixes: string[];
  sure: boolean;
}

const NI = canon('নি');

function cholitoMarkers(text: string): Marker[] {
  const style = makeStyler(text);
  const out: Marker[] = [];
  for (const t of bnWords(text)) {
    const w = canon(t.text);
    const word = CHOLITO_WORDS.get(w);
    if (word) {
      out.push({ start: t.start, end: t.end, text: t.text, fixes: word[0].map(style), sure: word[1] });
      continue;
    }
    const verb = verbToSadhu(w);
    if (verb) {
      out.push({ start: t.start, end: t.end, text: t.text, fixes: [style(verb)], sure: true });
      continue;
    }
    if (w.endsWith(NI) && w.length > 3 && isPresentVerb(w.slice(0, -NI.length))) {
      out.push({ start: t.start, end: t.end, text: t.text, fixes: [style(t.text.slice(0, -2) + ' নাই')], sure: true });
    }
  }
  return out;
}

export function analyzeRegister(text: string): { report: RegisterReport; issues: Issue[] } {
  // Only confident sadhu words count as evidence; tatsama words like নিকট are fine in formal cholito.
  const sadhu = findSadhu(text).filter((c) => c.evidence);
  const cholito = cholitoMarkers(text);
  const s = sadhu.length;
  const c = cholito.length;
  const style: RegisterReport['style'] = s === 0 && c === 0 ? 'none' : s > 0 && c > 0 ? 'mixed' : s > 0 ? 'sadhu' : 'cholito';
  const report: RegisterReport = { style, sadhu: s, cholito: c };
  if (style !== 'mixed') return { report, issues: [] };

  const toCholito = c >= s;
  const issues: Issue[] = toCholito
    ? sadhu.map((m) => ({
        key: `mixing:${canon(m.from)}`,
        cat: 'mixing',
        start: m.start,
        end: m.end,
        text: m.from,
        fixes: m.options,
        sure: m.sure,
        msg: {
          bn: 'লেখার বেশিরভাগ চলিত রীতিতে, কিন্তু এই শব্দটি সাধু। একই লেখায় সাধু-চলিত মেশানো গুরুচণ্ডালী দোষ।',
          en: 'Most of the text is cholito, but this word is sadhu. Mixing the two styles is called guruchandali.',
        },
      }))
    : cholito.map((m) => ({
        key: `mixing:${canon(m.text)}`,
        cat: 'mixing',
        start: m.start,
        end: m.end,
        text: m.text,
        fixes: m.fixes,
        sure: m.sure,
        msg: {
          bn: 'লেখার বেশিরভাগ সাধু রীতিতে, কিন্তু এই শব্দটি চলিত। পুরো লেখা এক রীতিতে রাখুন — অথবা “সাধু → চলিত” দিয়ে সবটা চলিত করুন।',
          en: 'Most of the text is sadhu, but this word is cholito. Keep one style — or convert everything with “Sadhu → Cholito”.',
        },
      }));
  return { report, issues };
}
