import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { Change, Lang } from '../engine/index.ts';
import { applyChanges, findSadhu } from '../engine/index.ts';
import type { T } from '../i18n.ts';
import { SADHU_SAMPLE } from '../data/samples.ts';
import { writeClipboard } from '../lib/native.ts';
import { Icon } from './Icon.tsx';

interface Props {
  t: T;
  lang: Lang;
  text: string;
  setText: (s: string) => void;
  toast: (msg: string) => void;
  onCheck: (text: string) => void;
}

const keyOf = (c: Change) => `${c.start}:${c.from}`;

export function ConvertView({ t, lang, text, setText, toast, onCheck }: Props) {
  const changes = useMemo(() => findSadhu(text), [text]);
  const [choice, setChoice] = useState<Record<string, number>>({});
  const [activeKey, setActiveKey] = useState<string | null>(null);

  useEffect(() => setActiveKey(null), [text]);

  const pick = (c: Change) => choice[keyOf(c)] ?? 0;
  const output = useMemo(() => applyChanges(text, changes, (i) => choice[keyOf(changes[i])] ?? 0), [text, changes, choice]);
  const unsure = changes.filter((c) => !c.sure).length;
  const active = changes.find((c) => keyOf(c) === activeKey) ?? null;

  const parts: ReactNode[] = [];
  let pos = 0;
  for (const c of changes) {
    parts.push(text.slice(pos, c.start));
    const k = pick(c);
    const word = k < 0 ? c.from : c.options[k];
    parts.push(
      <button
        key={keyOf(c)}
        className={`chg${c.sure ? '' : ' unsure'}${k < 0 ? ' kept' : ''}${keyOf(c) === activeKey ? ' on' : ''}`}
        onClick={() => setActiveKey(keyOf(c) === activeKey ? null : keyOf(c))}
        aria-label={`${c.from} → ${word}`}
      >
        {word}
      </button>,
    );
    pos = c.end;
  }
  parts.push(text.slice(pos));

  return (
    <section className="stack">
      <header className="section-head">
        <h1>{t('convertTitle')}</h1>
        <p className="muted">{t('convertSub')}</p>
      </header>

      <div className="card stack-sm">
        <div className="row between">
          <label htmlFor="sadhu-in" className="field-label">
            {t('inputLabel')}
          </label>
          <div className="row gap-xs">
            {text ? (
              <button className="btn btn-sm btn-ghost" onClick={() => setText('')}>
                <Icon name="trash" size={16} />
                {t('clear')}
              </button>
            ) : (
              <button className="btn btn-sm btn-secondary" onClick={() => setText(SADHU_SAMPLE)}>
                <Icon name="pen" size={16} />
                {t('useSample')}
              </button>
            )}
          </div>
        </div>
        <textarea id="sadhu-in" className="textarea plain-input" lang="bn" rows={6} value={text} placeholder={t('convertPh')} onChange={(e) => setText(e.target.value)} spellCheck={false} />
      </div>

      {text.trim() && (
        <div className="card stack-sm">
          <div className="row between wrap">
            <h2 className="field-label">{t('outputLabel')}</h2>
            {changes.length > 0 && (
              <p className="small muted">
                {t('changesN', { n: changes.length })}
                {unsure > 0 && (
                  <>
                    {' · '}
                    <span className="unsure-count">{t('unsureN', { n: unsure })}</span>
                  </>
                )}
              </p>
            )}
          </div>
          {changes.length === 0 ? (
            <p className="muted">{t('noSadhu')}</p>
          ) : (
            <>
              {active && (
                <div className="change-card rise" role="dialog" aria-label={active.from}>
                  <p className="issue-word" lang="bn">
                    <span className="from">{active.from}</span>
                    <Icon name="chevronRight" size={16} className="arrow" />
                    <span className="to">{pick(active) < 0 ? active.from : active.options[pick(active)]}</span>
                  </p>
                  <p className="issue-msg">{active.why[lang]}</p>
                  <div className="issue-actions">
                    {active.options.map((o, k) => (
                      <button key={o} lang="bn" className={`btn btn-sm ${pick(active) === k ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setChoice((s) => ({ ...s, [keyOf(active)]: k }))}>
                        {pick(active) === k && <Icon name="check" size={16} />}
                        {o}
                      </button>
                    ))}
                    <button className={`btn btn-sm ${pick(active) < 0 ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setChoice((s) => ({ ...s, [keyOf(active)]: -1 }))}>
                      {t('keepOriginal')}
                    </button>
                  </div>
                </div>
              )}
              <div className="converted" lang="bn">
                {parts}
              </div>
              <div className="row wrap gap-xs">
                <button className="btn btn-primary" onClick={() => void writeClipboard(output).then(() => toast(t('copied')))}>
                  <Icon name="copy" size={18} />
                  {t('copyOutput')}
                </button>
                <button className="btn btn-secondary" onClick={() => onCheck(output)}>
                  <Icon name="checkCircle" size={18} />
                  {t('sendToCheck')}
                </button>
              </div>
            </>
          )}
          <p className="fine faint">{t('convertNote')}</p>
        </div>
      )}
    </section>
  );
}
