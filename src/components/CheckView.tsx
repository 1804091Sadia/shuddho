import { useEffect, useMemo, useRef, useState } from 'react';
import type { Category, Issue, Lang } from '../engine/index.ts';
import { applyIssue, applySure, check } from '../engine/index.ts';
import type { T, UIKey } from '../i18n.ts';
import { digits } from '../i18n.ts';
import { CHECK_SAMPLES } from '../data/samples.ts';
import { readClipboard, writeClipboard } from '../lib/native.ts';
import { readTextFile } from '../lib/importer.ts';
import { Editor, issueId } from './Editor.tsx';
import { CAT_LABEL, IssueCard } from './IssueCard.tsx';
import { Icon } from './Icon.tsx';
import { ReadabilityCard } from './ReadabilityCard.tsx';

const CATS: Category[] = ['spelling', 'mixing', 'punct', 'unicode', 'simple'];

interface Props {
  t: T;
  lang: Lang;
  text: string;
  setText: (s: string) => void;
  simple: boolean;
  toast: (msg: string) => void;
  onConvertAll: (text: string) => void;
}

export function CheckView({ t, lang, text, setText, simple, toast, onConvertAll }: Props) {
  const [ignored, setIgnored] = useState<Set<string>>(() => new Set());
  const [filter, setFilter] = useState<Category | 'all'>('all');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [undo, setUndo] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const result = useMemo(() => check(text, { simple, ignored }), [text, simple, ignored]);
  const { issues, register } = result;
  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const i of issues) c[i.cat] = (c[i.cat] ?? 0) + 1;
    return c;
  }, [issues]);
  const sureCount = issues.filter((i) => i.sure && i.fixes.length > 0).length;
  const shown = filter === 'all' ? issues : issues.filter((i) => i.cat === filter);
  const active = issues.find((i) => issueId(i) === activeId) ?? null;
  const empty = text.trim() === '';

  useEffect(() => {
    if (filter !== 'all' && !counts[filter]) setFilter('all');
  }, [counts, filter]);

  const edit = (next: string) => {
    setText(next);
    setActiveId(null);
  };

  const apply = (issue: Issue, fix: string) => {
    setUndo(text);
    edit(applyIssue(text, issue, fix));
  };

  const ignore = (issue: Issue) => {
    setIgnored((s) => new Set(s).add(issue.key));
    setActiveId(null);
  };

  const fixAll = () => {
    const r = applySure(text, issues);
    if (!r.count) return;
    setUndo(text);
    edit(r.text);
    toast(t('fixedN', { n: r.count }));
  };

  const paste = async () => {
    try {
      const s = await readClipboard();
      if (s) edit(text.trim() ? `${text.replace(/\s*$/, '')}\n${s}` : s);
    } catch {
      toast(t('pasteFail'));
    }
  };

  const openFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      edit(await readTextFile(file));
      setUndo(null);
    } catch (e) {
      toast((e as Error).message === 'too-big' ? t('tooBig') : t('fileFail'));
    }
  };

  const onCaret = (pos: number) => {
    const hit = issues.find((i) => pos >= i.start && pos <= i.end);
    setActiveId(hit ? issueId(hit) : null);
  };

  return (
    <section className="stack check-view">
      <div className="toolbar" role="toolbar" aria-label={t('editorLabel')}>
        <button className="tool" onClick={() => void paste()}>
          <Icon name="clipboard" size={18} />
          <span>{t('paste')}</span>
        </button>
        <button className="tool" onClick={() => fileRef.current?.click()}>
          <Icon name="file" size={18} />
          <span>{t('openFile')}</span>
        </button>
        <button
          className="tool"
          disabled={empty}
          onClick={() => {
            void writeClipboard(text).then(() => toast(t('copied')));
          }}
        >
          <Icon name="copy" size={18} />
          <span>{t('copy')}</span>
        </button>
        <button
          className="tool"
          disabled={empty}
          onClick={() => {
            setUndo(text);
            edit('');
            toast(t('cleared'));
          }}
        >
          <Icon name="trash" size={18} />
          <span>{t('clear')}</span>
        </button>
        {undo !== null && (
          <button
            className="tool tool-undo"
            onClick={() => {
              edit(undo);
              setUndo(null);
            }}
          >
            <Icon name="undo" size={18} />
            <span>{t('undo')}</span>
          </button>
        )}
        <input ref={fileRef} type="file" accept=".txt,.md,.docx,text/plain" hidden onChange={(e) => void openFile(e.target.files?.[0]).finally(() => (e.target.value = ''))} />
      </div>

      <div className="editor-wrap">
        <Editor value={text} onChange={edit} issues={issues} activeId={activeId} onCaret={onCaret} placeholder={t('editorPh')} label={t('editorLabel')} />
        {active && (
          <div className="active-issue rise">
            <IssueCard t={t} lang={lang} issue={active} active onApply={(f) => apply(active, f)} onIgnore={() => ignore(active)} onClose={() => setActiveId(null)} />
          </div>
        )}
      </div>

      {empty ? (
        <div className="card empty-card">
          <h2>{t('emptyTitle')}</h2>
          <p className="muted">{t('emptySub')}</p>
          <p className="small faint">{t('trySample')}</p>
          <div className="chips">
            {CHECK_SAMPLES.map((s) => (
              <button key={s.id} className="chip" onClick={() => edit(s.text)}>
                <Icon name="pen" size={16} />
                {s.title[lang]}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <>
          {result.legacyEncoding && (
            <div className="note note-warn" role="status">
              <Icon name="alert" size={18} />
              <p>{t('legacy')}</p>
            </div>
          )}

          <div className="summary card">
            <div className="summary-top">
              <div>
                <p className="summary-count">{issues.length ? t('issuesN', { n: issues.length }) : t('allClear')}</p>
                <p className="small muted">
                  {t('style')}: <strong className={`style-${register.style}`}>{t(`style_${register.style}` as UIKey)}</strong>
                </p>
              </div>
              {sureCount > 0 && (
                <button className="btn btn-primary" onClick={fixAll}>
                  <Icon name="wand" size={18} />
                  {t('fixAll', { n: sureCount })}
                </button>
              )}
            </div>
            {issues.length > 0 && (
              <div className="chips scroll filters" role="tablist">
                <button className={`chip${filter === 'all' ? ' on' : ''}`} onClick={() => setFilter('all')} role="tab" aria-selected={filter === 'all'}>
                  {t('filterAll')} <b>{digits(issues.length, lang)}</b>
                </button>
                {CATS.filter((c) => counts[c]).map((c) => (
                  <button key={c} className={`chip cat-${c}${filter === c ? ' on' : ''}`} onClick={() => setFilter(c)} role="tab" aria-selected={filter === c}>
                    <span className="cat-dot" aria-hidden="true" />
                    {t(CAT_LABEL[c])} <b>{digits(counts[c], lang)}</b>
                  </button>
                ))}
              </div>
            )}
            {(register.style === 'mixed' || register.style === 'sadhu') && (
              <div className={`note ${register.style === 'mixed' ? 'note-warn' : 'note-info'}`}>
                <Icon name={register.style === 'mixed' ? 'alert' : 'info'} size={18} />
                <div className="grow">
                  <p>{register.style === 'mixed' ? t('styleMixedNote') : t('styleSadhuNote')}</p>
                  <button className="link-btn" onClick={() => onConvertAll(text)}>
                    <Icon name="swap" size={16} />
                    {t('convertAll')}
                  </button>
                </div>
              </div>
            )}
            {issues.length === 0 && <p className="muted small">{t('allClearSub')}</p>}
            {ignored.size > 0 && (
              <p className="small faint">
                {t('ignoredN', { n: ignored.size })} ·{' '}
                <button className="link-btn inline" onClick={() => setIgnored(new Set())}>
                  {t('restoreIgnored')}
                </button>
              </p>
            )}
          </div>

          <div className="issue-list">
            {shown.map((i) => (
              <IssueCard
                key={issueId(i)}
                t={t}
                lang={lang}
                issue={i}
                active={issueId(i) === activeId}
                onFocus={() => setActiveId(issueId(i))}
                onApply={(f) => apply(i, f)}
                onIgnore={() => ignore(i)}
              />
            ))}
          </div>

          <ReadabilityCard t={t} lang={lang} text={text} r={result.readability} />
        </>
      )}
    </section>
  );
}
