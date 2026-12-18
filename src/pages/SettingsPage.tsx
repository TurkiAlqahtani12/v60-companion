import { useEffect, useRef, useState } from 'react';
import { Icon, Seg, Sheet, Stepper, toast } from '../components/ui';
import { useI18n } from '../lib/i18n';
import { actions, defaults, exportJson, getState, mergeData, parseImport, replaceAll, useStore } from '../lib/store';
import type { AppData, Theme } from '../lib/types';

type BIP = Event & { prompt: () => Promise<void> };
let deferred: BIP | null = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferred = e as BIP;
});

export default function SettingsPage() {
  const { t } = useI18n();
  const s = useStore((x) => x.settings);
  const file = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<AppData | null>(null);
  const [canInstall, setCanInstall] = useState(!!deferred);
  useEffect(() => {
    const on = () => setCanInstall(true);
    window.addEventListener('beforeinstallprompt', on);
    return () => window.removeEventListener('beforeinstallprompt', on);
  }, []);

  const doExport = () => {
    const blob = new Blob([exportJson()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `v60-companion-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const onFile = async (f?: File) => {
    if (!f) return;
    try {
      setPending(parseImport(await f.text()));
    } catch {
      toast(t('importFail'));
    }
    if (file.current) file.current.value = '';
  };

  const finish = (mode: 'merge' | 'replace') => {
    if (!pending) return;
    const cur = getState();
    replaceAll(mode === 'merge' ? mergeData(cur, pending) : { ...pending, settings: { ...pending.settings, lang: cur.settings.lang } });
    toast(t('importDone', { b: pending.brews.length, n: pending.beans.length }));
    setPending(null);
  };

  return (
    <>
      <div className="page-head">
        <h1>{t('settingsTitle')}</h1>
      </div>
      <div className="grid2">
        <section className="card stack" style={{ marginTop: 0 }}>
          <div className="field">
            <span className="label" id="lg">{t('language')}</span>
            <Seg full label={t('language')} value={s.lang} onChange={(v) => actions.settings({ lang: v })} options={[{ v: 'en', l: 'English' }, { v: 'ar', l: 'العربية' }]} />
          </div>
          <div className="field">
            <span className="label">{t('theme')}</span>
            <Seg<Theme> full label={t('theme')} value={s.theme} onChange={(v) => actions.settings({ theme: v })} options={[{ v: 'system', l: t('system') }, { v: 'light', l: t('lightMode') }, { v: 'dark', l: t('darkMode') }]} />
          </div>
          <Toggle label={t('hijri')} on={s.hijri} set={(v) => actions.settings({ hijri: v })} />
          <Toggle label={t('sound')} on={!s.muted} set={(v) => actions.settings({ muted: !v })} />
          <Toggle label={t('vibration')} on={s.vibrate} set={(v) => actions.settings({ vibrate: v })} />
          <div className="field">
            <span className="label">{t('cupSize')}</span>
            <Stepper label={t('cupSize')} value={s.cupSize} step={10} min={100} max={600} unit={t('g')} onChange={(n) => actions.settings({ cupSize: n })} />
          </div>
        </section>

        <section className="card stack" style={{ marginTop: 0 }}>
          <h2>{t('backup')}</h2>
          <p className="muted" style={{ margin: 0 }}>{t('backupIntro')}</p>
          <button className="btn" onClick={doExport}><Icon name="download" size={18} /> {t('exportData')}</button>
          <button className="btn" onClick={() => file.current?.click()}><Icon name="upload" size={18} /> {t('importData')}</button>
          <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => onFile(e.target.files?.[0])} />
          <hr className="sep" />
          <button className="btn danger" onClick={() => { if (confirm(t('resetConfirm'))) { const d = defaults(); replaceAll({ ...d, settings: getState().settings }); toast(t('saved')); } }}>
            <Icon name="trash" size={18} /> {t('resetAll')}
          </button>
        </section>

        <section className="card stack" style={{ marginTop: 0 }}>
          <h2>{t('install')}</h2>
          {canInstall ? (
            <button className="btn primary" onClick={async () => { await deferred?.prompt(); deferred = null; setCanInstall(false); }}>{t('install')}</button>
          ) : (
            <p className="muted" style={{ margin: 0 }}>{t('installHint')}</p>
          )}
        </section>

        <section className="card stack" style={{ marginTop: 0 }}>
          <h2>{t('about')}</h2>
          <p className="muted" style={{ margin: 0 }}>{t('aboutBody')}</p>
          <p style={{ margin: 0 }}>
            <a className="tap" href="./SOURCES.md" target="_blank" rel="noreferrer">SOURCES.md</a>
          </p>
        </section>
      </div>

      {pending && (
        <Sheet title={t('importData')} onClose={() => setPending(null)}>
          <div className="stack">
            <p>{t('importAsk')}</p>
            <button className="btn primary" onClick={() => finish('merge')}>{t('importMerge')}</button>
            <button className="btn danger" onClick={() => finish('replace')}>{t('importReplace')}</button>
          </div>
        </Sheet>
      )}
    </>
  );
}

function Toggle({ label, on, set }: { label: string; on: boolean; set: (v: boolean) => void }) {
  return (
    <label className="row between" style={{ minHeight: 44, cursor: 'pointer' }}>
      <span>{label}</span>
      <input type="checkbox" role="switch" className="switch" checked={on} onChange={(e) => set(e.target.checked)} />
    </label>
  );
}
