import { useEffect, useState } from 'react';
import type { Lang } from '../engine/index.ts';
import type { T } from '../i18n.ts';
import { digits } from '../i18n.ts';
import { GUIDE } from '../data/guide.ts';
import { canInstall, isIos, isStandalone, onInstallChange, promptInstall } from '../lib/pwa.ts';
import { Icon } from './Icon.tsx';
import type { ThemePref } from '../App.tsx';

const REPO = 'https://github.com/1804091Sadia/shuddho';
const APK = `${REPO}/releases/latest/download/Shuddho.apk`;

interface Props {
  t: T;
  lang: Lang;
  setLang: (l: Lang) => void;
  theme: ThemePref;
  setTheme: (t: ThemePref) => void;
  simple: boolean;
  setSimple: (v: boolean) => void;
}

export function MoreView({ t, lang, setLang, theme, setTheme, simple, setSimple }: Props) {
  const [installable, setInstallable] = useState(canInstall());
  useEffect(() => onInstallChange(() => setInstallable(canInstall())), []);
  const standalone = isStandalone();

  return (
    <section className="stack">
      <header className="section-head">
        <h1>{t('moreTitle')}</h1>
      </header>

      <div className="card">
        <h2 className="card-title">{t('settings')}</h2>
        <div className="setting">
          <span>{t('language')}</span>
          <div className="seg" role="group" aria-label={t('language')}>
            <button className={lang === 'bn' ? 'on' : ''} onClick={() => setLang('bn')} lang="bn">
              বাংলা
            </button>
            <button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')} lang="en">
              English
            </button>
          </div>
        </div>
        <div className="setting">
          <span>{t('theme')}</span>
          <div className="seg" role="group" aria-label={t('theme')}>
            {(['system', 'light', 'dark'] as ThemePref[]).map((x) => (
              <button key={x} className={theme === x ? 'on' : ''} onClick={() => setTheme(x)}>
                {t(x === 'system' ? 'themeSystem' : x === 'light' ? 'themeLight' : 'themeDark')}
              </button>
            ))}
          </div>
        </div>
        <label className="setting">
          <span className="grow">
            {t('showSimple')}
            <br />
            <small className="muted">{t('showSimpleSub')}</small>
          </span>
          <input type="checkbox" className="switch" checked={simple} onChange={(e) => setSimple(e.target.checked)} />
        </label>
      </div>

      <div className="card guide">
        <h2 className="card-title">
          <Icon name="book" size={20} />
          {t('guideTitle')}
        </h2>
        {GUIDE.map((g, i) => (
          <details key={g.id} open={i === 0}>
            <summary>{g.title[lang]}</summary>
            <p>{g.body[lang]}</p>
            {g.examples && (
              <ul className="examples" lang="bn">
                {g.examples.map(([a, b]) => (
                  <li key={a}>
                    <s>{a}</s>
                    <Icon name="chevronRight" size={14} />
                    <b>{b}</b>
                  </li>
                ))}
              </ul>
            )}
          </details>
        ))}
      </div>

      {!standalone && (
        <div className="card">
          <h2 className="card-title">
            <Icon name="smartphone" size={20} />
            {t('installTitle')}
          </h2>
          <p className="muted">{t('installBody')}</p>
          {installable ? (
            <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={() => void promptInstall()}>
              <Icon name="download" size={18} />
              {t('install')}
            </button>
          ) : (
            isIos() && <p className="small muted" style={{ marginTop: 8 }}>{t('iosHint')}</p>
          )}
          {!isIos() && (
            <>
              <a className="link-btn" href={APK} rel="noreferrer">
                <Icon name="download" size={18} />
                {t('androidApp')}
              </a>
              <p className="fine faint">{t('androidHint')}</p>
            </>
          )}
        </div>
      )}

      <div className="card">
        <h2 className="card-title">
          <Icon name="lock" size={20} />
          {t('privacyTitle')}
        </h2>
        <p className="muted">{t('privacyBody')}</p>
      </div>

      <div className="card">
        <h2 className="card-title">
          <Icon name="info" size={20} />
          {t('aboutTitle')}
        </h2>
        <p className="muted">{t('aboutBody')}</p>
        <a className="link-btn" href={REPO} target="_blank" rel="noreferrer">
          <Icon name="code" size={18} />
          {t('source')}
          <Icon name="external" size={14} />
        </a>
        <p className="fine faint">
          {t('version')} {digits(__APP_VERSION__, lang)} · MIT
        </p>
      </div>
    </section>
  );
}
