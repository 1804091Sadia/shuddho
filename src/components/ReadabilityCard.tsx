import type { Lang, Readability } from '../engine/index.ts';
import type { T, UIKey } from '../i18n.ts';
import { digits } from '../i18n.ts';
import { Icon } from './Icon.tsx';

const LEVEL: Record<Readability['level'], UIKey> = {
  'very-easy': 'level_very_easy',
  easy: 'level_easy',
  medium: 'level_medium',
  hard: 'level_hard',
  'very-hard': 'level_very_hard',
};

export function ReadabilityCard({ t, lang, text, r }: { t: T; lang: Lang; text: string; r: Readability }) {
  const n = (x: number) => digits(x, lang);
  const circ = 2 * Math.PI * 26;
  const rows: [UIKey, number | string][] = [
    ['words', r.words],
    ['sentences', r.sentences],
    ['avgLen', r.avgWords],
    ['longS', r.longSentences.length],
    ['hardW', r.hardWords],
    ['passive', r.passive],
  ];
  return (
    <section className="card read-card" aria-labelledby="read-title">
      <div className="read-top">
        <svg className={`gauge lvl-${r.level}`} width="68" height="68" viewBox="0 0 64 64" role="img" aria-label={`${r.score}/100`}>
          <circle cx="32" cy="32" r="26" className="gauge-track" />
          <circle cx="32" cy="32" r="26" className="gauge-val" strokeDasharray={`${(r.score / 100) * circ} ${circ}`} transform="rotate(-90 32 32)" />
          <text x="32" y="37" textAnchor="middle">
            {n(r.score)}
          </text>
        </svg>
        <div>
          <h2 id="read-title" className="card-title">
            {t('readTitle')}
          </h2>
          <p className={`read-level lvl-${r.level}`}>{t(LEVEL[r.level])}</p>
        </div>
      </div>
      <dl className="stats">
        {rows.map(([k, v]) => (
          <div key={k} className={k === 'longS' && Number(v) > 0 ? 'warn' : ''}>
            <dt>{t(k)}</dt>
            <dd>{typeof v === 'number' ? n(v) : v}</dd>
          </div>
        ))}
      </dl>
      {r.longSentences.slice(0, 3).map((s) => (
        <p key={s.start} className="long-s small" lang="bn">
          <Icon name="info" size={16} />
          <span>
            <span className="muted">{t('longSentenceAt', { n: s.words })}</span>
            <br />“{text.slice(s.start, Math.min(s.end, s.start + 90)).trim()}
            {s.end - s.start > 90 ? '…' : ''}”
          </span>
        </p>
      ))}
      <p className="fine faint">{t('readNote')}</p>
    </section>
  );
}
