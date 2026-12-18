import { useMemo, useState } from 'react';
import { go } from '../App';
import { COLLECTED, ROASTER_BEANS } from '../data/roasterBeans';
import { fmtTime } from '../lib/brew';
import { fmtDate } from '../lib/format';
import { useI18n } from '../lib/i18n';
import { roasterLabel, SHOP_NAME, toRecipe, type RoasterBean } from '../lib/roaster';
import { actions, uid } from '../lib/store';
import type { Bean } from '../lib/types';
import { BeanEditor } from './LibraryPage';

const PAGE = 24;
const norm = (s: string) => s.toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');

/** Brew a roaster recipe: save it as one of the user's recipes and set it up. */
export function applyRoasterRecipe(b: RoasterBean, i: number) {
  const r = toRecipe(b, i);
  actions.saveRecipe(r);
  actions.setup({ recipeId: r.id, dose: r.dose, ratio: Math.round((r.water / r.dose) * 10) / 10, tempC: r.tempC, grind: r.grind });
  return r;
}

export default function RoastersTab() {
  const { t, lang } = useI18n();
  const [q, setQ] = useState('');
  const [roaster, setRoaster] = useState('');
  const [n, setN] = useState(PAGE);

  const roasters = useMemo(() => {
    const m = new Map<string, RoasterBean>();
    ROASTER_BEANS.forEach((b) => m.has(b.roaster) || m.set(b.roaster, b));
    return [...m.values()].sort((a, b) => a.roaster.localeCompare(b.roaster, 'ar'));
  }, []);

  const list = useMemo(() => {
    const words = norm(q.trim()).split(/\s+/).filter(Boolean);
    return ROASTER_BEANS.filter((b) => {
      if (roaster && b.roaster !== roaster) return false;
      const hay = norm([b.roaster, b.roasterEn, b.name, b.origin, b.process].filter(Boolean).join(' '));
      return words.every((w) => hay.includes(w));
    });
  }, [q, roaster]);

  return (
    <div className="stack">
      <p className="muted" style={{ margin: 0 }}>{t('roastersIntro', { d: fmtDate(COLLECTED, lang) })}</p>
      <div className="filters">
        <input className="input" type="search" value={q} placeholder={t('searchBeans')} aria-label={t('searchBeans')} onChange={(e) => { setQ(e.target.value); setN(PAGE); }} />
        <select className="input" value={roaster} aria-label={t('roasters')} onChange={(e) => { setRoaster(e.target.value); setN(PAGE); }}>
          <option value="">{t('allRoasters')}</option>
          {roasters.map((b) => <option key={b.roaster} value={b.roaster}>{roasterLabel(b, lang)}</option>)}
        </select>
      </div>
      <div className="faint">{t('nResults', { n: list.length })}</div>
      <div className="grid3">
        {list.slice(0, n).map((b) => <RoasterCard key={b.id} b={b} />)}
      </div>
      {n < list.length && <button className="btn" onClick={() => setN(n + PAGE * 2)}>{t('showMore')}</button>}
    </div>
  );
}

function RoasterCard({ b }: { b: RoasterBean }) {
  const { t, tr, lang } = useI18n();
  const [i, setI] = useState(0);
  const [draft, setDraft] = useState<Bean | null>(null);
  const rr = b.recipes[i];

  // Open the bean form with what the roaster states; roast date and roast level come from the user's bag.
  const addBean = () => {
    const r = toRecipe(b, i);
    actions.saveRecipe(r);
    setDraft({
      id: uid(), name: b.name, roaster: b.roaster, origin: b.origin ?? '', process: b.process ?? '', roastLevel: 'light',
      roastDate: undefined, priceSar: b.priceSar, weightG: b.weightG, notes: '', recipeId: r.id, createdAt: new Date().toISOString(),
    });
  };

  return (
    <article className="card stack" style={{ marginTop: 0, gap: 8 }}>
      <div dir="auto">
        <span className="eyebrow">{roasterLabel(b, lang)}</span>
        <h3 style={{ marginTop: 2 }}>{b.name}</h3>
        {(b.origin || b.process) && <div className="faint">{[b.origin, b.process].filter(Boolean).join(' · ')}</div>}
      </div>
      {b.recipes.length > 1 && (
        <div className="seg" role="tablist">
          {b.recipes.map((x, k) => (
            <button key={k} role="tab" aria-selected={k === i} onClick={() => setI(k)}>{x.ice ? t('iced') : t('hotV60')}</button>
          ))}
        </div>
      )}
      <div className="tags">
        <span className="pill">{rr.dose} {t('g')} : {rr.water} {t('g')}</span>
        {rr.ice ? <span className="pill water">{t('iceAmt', { n: rr.ice })}</span> : null}
        <span className="pill" dir="ltr">1:{Math.round(((rr.water + (rr.ice ?? 0)) / rr.dose) * 10) / 10}</span>
        {rr.tempC && <span className="pill" dir="ltr">{rr.tempC}°</span>}
        {rr.time && <span className="pill" dir="ltr">{fmtTime(rr.time[0])}{rr.time[1] !== rr.time[0] ? `–${fmtTime(rr.time[1])}` : ''}</span>}
        {rr.pours && rr.pours.length > 1 && <span className="pill" dir="ltr">{rr.pours.map((p) => p.to).join(' → ')}</span>}
      </div>
      <details>
        <summary className="faint">{t('roasterSays')}</summary>
        <p dir="rtl" lang="ar" style={{ whiteSpace: 'pre-line', margin: '6px 0 0' }}>{rr.text}</p>
      </details>
      <a className="faint tap" href={b.url} target="_blank" rel="noopener noreferrer">{t('viewAt', { s: tr(SHOP_NAME[b.shop]) })}</a>
      <div className="row" style={{ marginTop: 'auto', flexWrap: 'wrap' }}>
        <button className="btn primary" onClick={() => { applyRoasterRecipe(b, i); go('brew'); }}>{t('brewThis')}</button>
        <button className="btn" onClick={addBean}>{t('addToMine')}</button>
      </div>
      {draft && <BeanEditor bean={draft} isNew onClose={() => { setDraft(null); }} />}
    </article>
  );
}
