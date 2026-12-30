import type { Category, CheckResult, Issue } from './types.ts';
import { analyzeRegister } from './register.ts';
import { checkSimpler, checkSpelling } from './spelling.ts';
import { checkPunct, checkUnicode, looksLegacy } from './punct.ts';
import { readability } from './readability.ts';

/** When two issues overlap, the more fundamental one wins. */
const PRIORITY: Record<Category, number> = { unicode: 0, spelling: 1, mixing: 2, punct: 3, simple: 4 };

export interface CheckOptions {
  simple?: boolean;
  ignored?: ReadonlySet<string>;
}

export function check(text: string, opts: CheckOptions = {}): CheckResult {
  const { report, issues: mixing } = analyzeRegister(text);
  const all: Issue[] = [
    ...checkUnicode(text),
    ...checkSpelling(text),
    ...mixing,
    ...checkPunct(text),
    ...(opts.simple === false ? [] : checkSimpler(text)),
  ].filter((i) => !opts.ignored?.has(i.key));

  all.sort((a, b) => PRIORITY[a.cat] - PRIORITY[b.cat] || a.start - b.start);
  const kept: Issue[] = [];
  for (const i of all) {
    if (kept.some((k) => k.start < i.end && i.start < k.end)) continue;
    kept.push(i);
  }
  kept.sort((a, b) => a.start - b.start);
  return { issues: kept, register: report, readability: readability(text), legacyEncoding: looksLegacy(text) };
}

/** Apply one replacement. */
export function applyIssue(text: string, issue: Issue, fix = issue.fixes[0] ?? ''): string {
  return text.slice(0, issue.start) + fix + text.slice(issue.end);
}

/** Apply every issue marked sure (from the end so offsets stay valid). */
export function applySure(text: string, issues: Issue[]): { text: string; count: number } {
  let out = text;
  let count = 0;
  for (const i of [...issues].sort((a, b) => b.start - a.start)) {
    if (!i.sure || i.fixes.length === 0) continue;
    out = applyIssue(out, i);
    count++;
  }
  return { text: out, count };
}
