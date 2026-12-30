import { useMemo, useState } from 'react';
import type { Lang, NumberStyle } from '../engine/index.ts';
import { groupBd, numberBn, numberEn, parseAmount, takaBn, takaEn, toBnDigits } from '../engine/index.ts';
import type { T } from '../i18n.ts';
import { load, save } from '../lib/storage.ts';
import { writeClipboard } from '../lib/native.ts';
import { Icon } from './Icon.tsx';

const EXAMPLES = ['১২৫০০', '250000', '1,23,45,678.50', '৭৮৫.২৫'];

export function NumbersView({ t, toast }: { t: T; lang: Lang; toast: (m: string) => void }) {
  const [input, setInput] = useState(() => load('shuddho.amount', '১২,৫০০.৫০'));
  const [money, setMoney] = useState(() => load('shuddho.money', true));
  const [style, setStyle] = useState<NumberStyle>(() => load<NumberStyle>('shuddho.numstyle', 'formal'));
  const [only, setOnly] = useState(() => load('shuddho.only', true));

  const update = <V,>(key: string, set: (v: V) => void) => (v: V) => {
    set(v);
    save(key, v);
  };

  const parsed = useMemo(() => parseAmount(input), [input]);
  const rows = useMemo(() => {
    if (!parsed) return [];
    const { whole, fraction } = parsed;
    const grouped = groupBd(whole, fraction, money);
    const bn = money ? takaBn(whole, fraction, style, only) : numberBn(whole, style) + (fraction ? ` দশমিক ${[...fraction].map((d) => numberBn(BigInt(d))).join(' ')}` : '');
    const en = money ? takaEn(whole, fraction, only) : numberEn(whole) + (fraction ? ` Point ${[...fraction].map((d) => numberEn(BigInt(d))).join(' ')}` : '');
    return [
      { label: t('inBangla'), value: bn, lang: 'bn', big: true },
      { label: t('inEnglish'), value: en, lang: 'en', big: true },
      { label: t('inBnDigits'), value: (money ? '৳ ' : '') + toBnDigits(grouped), lang: 'bn', big: false },
      { label: t('inEnDigits'), value: (money ? 'Tk ' : '') + grouped, lang: 'en', big: false },
    ];
  }, [parsed, money, style, only, t]);

  return (
    <section className="stack">
      <header className="section-head">
        <h1>{t('numbersTitle')}</h1>
        <p className="muted">{t('numbersSub')}</p>
      </header>

      <div className="card stack-sm">
        <label className="field-label" htmlFor="amount">
          {t('amountLabel')}
        </label>
        <input
          id="amount"
          className="input amount-input"
          inputMode="decimal"
          autoComplete="off"
          value={input}
          placeholder={t('amountPh')}
          onChange={(e) => update('shuddho.amount', setInput)(e.target.value)}
        />
        <div className="chips">
          {EXAMPLES.map((x) => (
            <button key={x} className="chip" onClick={() => update('shuddho.amount', setInput)(x)}>
              {x}
            </button>
          ))}
        </div>
        <div className="row wrap gap-xs">
          <div className="seg" role="group">
            <button className={money ? 'on' : ''} onClick={() => update('shuddho.money', setMoney)(true)}>
              {t('money')}
            </button>
            <button className={!money ? 'on' : ''} onClick={() => update('shuddho.money', setMoney)(false)}>
              {t('plain')}
            </button>
          </div>
          <div className="seg" role="group">
            <button className={style === 'formal' ? 'on' : ''} onClick={() => update<NumberStyle>('shuddho.numstyle', setStyle)('formal')} lang="bn">
              {t('formal')}
            </button>
            <button className={style === 'everyday' ? 'on' : ''} onClick={() => update<NumberStyle>('shuddho.numstyle', setStyle)('everyday')} lang="bn">
              {t('everyday')}
            </button>
          </div>
          {money && (
            <label className="check-label">
              <input type="checkbox" className="switch" checked={only} onChange={(e) => update('shuddho.only', setOnly)(e.target.checked)} />
              {t('addOnly')}
            </label>
          )}
        </div>
      </div>

      {input.trim() && !parsed && <p className="note note-warn">{t('badNumber')}</p>}

      {rows.map((r) => (
        <div key={r.label} className="card result-row">
          <div className="grow">
            <p className="small muted">{r.label}</p>
            <p className={r.big ? 'result-big' : 'result-mid'} lang={r.lang}>
              {r.value}
            </p>
          </div>
          <button className="icon-btn" aria-label={`${t('copy')}: ${r.label}`} onClick={() => void writeClipboard(r.value).then(() => toast(t('copied')))}>
            <Icon name="copy" size={18} />
          </button>
        </div>
      ))}
    </section>
  );
}
