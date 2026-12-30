import { useLayoutEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import type { Issue } from '../engine/index.ts';

export const issueId = (i: Issue) => `${i.start}:${i.key}`;

interface Props {
  value: string;
  onChange: (v: string) => void;
  issues: Issue[];
  activeId: string | null;
  onCaret: (pos: number) => void;
  placeholder: string;
  label: string;
  minHeight?: number;
}

/**
 * A plain <textarea> with a mirror layer behind it. The mirror renders the same text (transparent)
 * with <mark>s on the flagged ranges, so highlights line up with the real text while typing stays
 * native — IME, autocorrect, undo and screen readers all keep working.
 */
export function Editor({ value, onChange, issues, activeId, onCaret, placeholder, label, minHeight = 220 }: Props) {
  const ta = useRef<HTMLTextAreaElement>(null);
  const back = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ta.current;
    if (!el) return;
    const fit = () => {
      el.style.height = 'auto';
      el.style.height = `${Math.max(el.scrollHeight + 2, minHeight)}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el.parentElement ?? el);
    return () => ro.disconnect();
  }, [value, minHeight]);

  useLayoutEffect(() => {
    if (!activeId) return;
    const m = back.current?.querySelector<HTMLElement>('mark.on');
    if (!m) return;
    const r = m.getBoundingClientRect();
    const top = 90;
    const bottom = window.innerHeight - 170;
    if (r.top < top || r.bottom > bottom) window.scrollBy({ top: r.top - window.innerHeight / 3, behavior: 'smooth' });
  }, [activeId]);

  const parts: ReactNode[] = [];
  let pos = 0;
  for (const i of issues) {
    if (i.start < pos) continue;
    parts.push(value.slice(pos, i.start));
    const id = issueId(i);
    parts.push(
      <mark key={id} className={`hl hl-${i.cat}${id === activeId ? ' on' : ''}`}>
        {value.slice(i.start, i.end)}
      </mark>,
    );
    pos = i.end;
  }
  parts.push(value.slice(pos), ' ');

  const caret = () => {
    const el = ta.current;
    if (el && el.selectionStart === el.selectionEnd) onCaret(el.selectionStart);
  };

  return (
    <div className="editor">
      <div className="editor-back" ref={back} aria-hidden="true">
        {parts}
      </div>
      <textarea
        ref={ta}
        className="editor-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onClick={caret}
        onKeyUp={caret}
        placeholder={placeholder}
        aria-label={label}
        spellCheck={false}
        autoCorrect="off"
        autoCapitalize="off"
        lang="bn"
      />
    </div>
  );
}
