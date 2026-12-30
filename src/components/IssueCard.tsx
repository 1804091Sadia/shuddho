import type { Category, Issue, Lang } from '../engine/index.ts';
import type { T, UIKey } from '../i18n.ts';
import { Icon } from './Icon.tsx';

export const CAT_LABEL: Record<Category, UIKey> = {
  spelling: 'cat_spelling',
  mixing: 'cat_mixing',
  punct: 'cat_punct',
  simple: 'cat_simple',
  unicode: 'cat_unicode',
};

/** Make spaces visible in short snippets: " ।" → "␣।". */
export function vis(s: string): string {
  if (s === '') return '∅';
  return /^\s+$|^\s|\s$|\s{2}/.test(s) ? s.replace(/ /g, '␣') : s;
}

interface Props {
  t: T;
  lang: Lang;
  issue: Issue;
  active?: boolean;
  onApply: (fix: string) => void;
  onIgnore: () => void;
  onFocus?: () => void;
  onClose?: () => void;
}

export function IssueCard({ t, lang, issue, active, onApply, onIgnore, onFocus, onClose }: Props) {
  const removal = issue.fixes.length === 1 && issue.fixes[0] === '';
  return (
    <article className={`issue cat-${issue.cat}${active ? ' on' : ''}`} onClick={onFocus}>
      <header className="issue-head">
        <span className="cat-dot" aria-hidden="true" />
        <span className="issue-cat">{t(CAT_LABEL[issue.cat])}</span>
        <span className={`tag ${issue.sure ? 'tag-sure' : 'tag-check'}`}>{issue.sure ? t('sure') : t('checkWord')}</span>
        {onClose && (
          <button className="icon-btn plain sm" onClick={onClose} aria-label={t('close')}>
            <Icon name="x" size={16} />
          </button>
        )}
      </header>
      <p className="issue-word" lang="bn">
        <span className="from">{vis(issue.text)}</span>
        {!removal && issue.fixes.length > 0 && (
          <>
            <Icon name="chevronRight" size={16} className="arrow" />
            <span className="to">{vis(issue.fixes[0])}</span>
          </>
        )}
      </p>
      <p className="issue-msg">{issue.msg[lang]}</p>
      <div className="issue-actions">
        {removal ? (
          <button
            className="btn btn-sm btn-primary"
            onClick={(e) => {
              e.stopPropagation();
              onApply('');
            }}
          >
            {t('removeIt')}
          </button>
        ) : (
          issue.fixes.map((f, k) => (
            <button
              key={f}
              className={`btn btn-sm ${k === 0 ? 'btn-primary' : 'btn-secondary'}`}
              lang="bn"
              onClick={(e) => {
                e.stopPropagation();
                onApply(f);
              }}
            >
              {k === 0 && <Icon name="check" size={16} />}
              {vis(f)}
            </button>
          ))
        )}
        <button
          className="btn btn-sm btn-ghost"
          onClick={(e) => {
            e.stopPropagation();
            onIgnore();
          }}
        >
          {t('ignore')}
        </button>
      </div>
    </article>
  );
}
