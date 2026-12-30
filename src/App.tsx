import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Lang } from './engine/index.ts';
import { initialLang, makeT } from './i18n.ts';
import type { UIKey } from './i18n.ts';
import { load, save } from './lib/storage.ts';
import { dataUrlToBlob, exitApp, listenForShares, onBackButton, setSystemBars } from './lib/native.ts';
import { readTextFile } from './lib/importer.ts';
import { Icon, Logo } from './components/Icon.tsx';
import type { IconName } from './components/Icon.tsx';
import { CheckView } from './components/CheckView.tsx';
import { ConvertView } from './components/ConvertView.tsx';
import { NumbersView } from './components/NumbersView.tsx';
import { MoreView } from './components/MoreView.tsx';

export type Tab = 'check' | 'convert' | 'numbers' | 'more';
export type ThemePref = 'system' | 'light' | 'dark';

const TABS: { id: Tab; icon: IconName; label: UIKey; short?: UIKey }[] = [
  { id: 'check', icon: 'checkCircle', label: 'navCheck' },
  { id: 'convert', icon: 'swap', label: 'navConvert', short: 'navConvertShort' },
  { id: 'numbers', icon: 'banknote', label: 'navNumbers' },
  { id: 'more', icon: 'book', label: 'navMore' },
];

/** Persist a string state in localStorage, debounced so typing stays smooth. */
function useDraft(key: string): [string, (s: string) => void] {
  const [value, setValue] = useState(() => load(key, ''));
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => save(key, value), 400);
    return () => window.clearTimeout(timer.current);
  }, [key, value]);
  return [value, setValue];
}

export function App() {
  const [lang, setLang] = useState<Lang>(initialLang);
  const [theme, setTheme] = useState<ThemePref>(() => load<ThemePref>('shuddho.theme', 'system'));
  const [simple, setSimple] = useState(() => load('shuddho.simple', true));
  const [tab, setTab] = useState<Tab>(() => {
    const q = new URLSearchParams(window.location.search).get('tab') as Tab | null;
    return q && TABS.some((x) => x.id === q) ? q : 'check';
  });
  const [checkText, setCheckText] = useDraft('shuddho.draft');
  const [convertText, setConvertText] = useDraft('shuddho.convert');
  const [toast, setToast] = useState<string | null>(null);
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine));
  const t = useMemo(() => makeT(lang), [lang]);

  useEffect(() => {
    save('shuddho.lang', lang);
    document.documentElement.lang = lang;
    document.title = lang === 'bn' ? 'শুদ্ধ · বাংলা লেখা যাচাই' : 'Shuddho · Bangla writing checker';
  }, [lang]);

  useEffect(() => {
    save('shuddho.theme', theme);
    const root = document.documentElement;
    if (theme === 'system') delete root.dataset.theme;
    else root.dataset.theme = theme;
    const apply = () => setSystemBars(theme === 'dark' || (theme === 'system' && window.matchMedia?.('(prefers-color-scheme: dark)').matches));
    apply();
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    mq?.addEventListener?.('change', apply);
    return () => mq?.removeEventListener?.('change', apply);
  }, [theme]);

  useEffect(() => save('shuddho.simple', simple), [simple]);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  // Text shared to the installed web app (share_target) or passed as ?text=
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const shared = [p.get('title'), p.get('text'), p.get('url')].filter((x): x is string => Boolean(x?.trim())).join('\n').trim();
    if (shared && p.get('tab') === 'convert') setConvertText(shared);
    else if (shared) {
      setCheckText(shared);
      setTab('check');
    }
    if (shared || p.get('tab')) window.history.replaceState(null, '', window.location.pathname);
  }, [setCheckText, setConvertText]);

  const toastTimer = useRef<number | undefined>(undefined);
  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  // Text or a .txt/.docx file shared from another Android app ("Check in Shuddho").
  useEffect(
    () =>
      listenForShares((data) => {
        void (async () => {
          try {
            let text = data.text ?? '';
            if (data.kind !== 'text' && data.dataUrl) {
              const docx = data.mime?.includes('wordprocessingml');
              let name = data.name || (docx ? 'shared.docx' : 'shared.txt');
              if (docx && !name.toLowerCase().endsWith('.docx')) name += '.docx';
              const blob = await dataUrlToBlob(data.dataUrl);
              text = await readTextFile(new File([blob], name, { type: data.mime }));
            }
            if (!text.trim()) return;
            setCheckText(text.trim());
            setTab('check');
            window.scrollTo({ top: 0 });
          } catch (e) {
            showToast((e as Error).message === 'too-big' ? t('tooBig') : t('fileFail'));
          }
        })();
      }),
    [setCheckText, showToast, t],
  );

  const goTab = (id: Tab) => {
    setTab(id);
    window.scrollTo({ top: 0 });
  };

  const live = useRef(tab);
  live.current = tab;
  useEffect(() => {
    let off = () => {};
    void onBackButton(() => {
      if (live.current !== 'check') setTab('check');
      else void exitApp();
    }).then((f) => (off = f));
    return () => off();
  }, []);

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <button className="brand" onClick={() => goTab('check')} aria-label={t('appName')}>
            <Logo size={34} />
            <span className="brand-text">
              <strong>{t('appName')}</strong>
              <small>{t('tagline')}</small>
            </span>
          </button>
          <nav className="tabs-desktop" aria-label="Main">
            {TABS.map((x) => (
              <button key={x.id} className={`tab-pill${tab === x.id ? ' active' : ''}`} onClick={() => goTab(x.id)} aria-current={tab === x.id ? 'page' : undefined}>
                <Icon name={x.icon} size={18} />
                {t(x.label)}
              </button>
            ))}
          </nav>
          <div className="top-actions">
            <div className="seg" role="group" aria-label={t('language')}>
              <button className={lang === 'bn' ? 'on' : ''} onClick={() => setLang('bn')} lang="bn">
                বাং
              </button>
              <button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')} lang="en">
                EN
              </button>
            </div>
          </div>
        </div>
      </header>

      {!online && (
        <div className="offline-bar" role="status">
          <Icon name="wifiOff" size={16} /> {t('offline')}
        </div>
      )}

      <main className="main">
        {tab === 'check' && (
          <CheckView
            t={t}
            lang={lang}
            text={checkText}
            setText={setCheckText}
            simple={simple}
            toast={showToast}
            onConvertAll={(text) => {
              setConvertText(text);
              goTab('convert');
            }}
          />
        )}
        {tab === 'convert' && (
          <ConvertView
            t={t}
            lang={lang}
            text={convertText}
            setText={setConvertText}
            toast={showToast}
            onCheck={(text) => {
              setCheckText(text);
              goTab('check');
            }}
          />
        )}
        {tab === 'numbers' && <NumbersView t={t} lang={lang} toast={showToast} />}
        {tab === 'more' && <MoreView t={t} lang={lang} setLang={setLang} theme={theme} setTheme={setTheme} simple={simple} setSimple={setSimple} />}
      </main>

      <nav className="bottom-nav" aria-label="Main">
        {TABS.map((x) => (
          <button key={x.id} className={tab === x.id ? 'active' : ''} onClick={() => goTab(x.id)} aria-current={tab === x.id ? 'page' : undefined}>
            <span className="nav-ico">
              <Icon name={x.icon} size={22} />
            </span>
            <span>{t(x.short ?? x.label)}</span>
          </button>
        ))}
      </nav>

      <div className={`toast${toast ? ' show' : ''}`} role="status" aria-live="polite">
        {toast}
      </div>
    </div>
  );
}
