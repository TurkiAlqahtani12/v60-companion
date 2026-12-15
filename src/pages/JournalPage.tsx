import { useEffect, useMemo, useState } from 'react';
import { go } from '../App';
import { Chip, Icon, Rating, Sheet, Stars, toast } from '../components/ui';
import { GRIND } from '../data/recipes';
import { findRecipe, fmtTime, round1, waterOf } from '../lib/brew';
import { fmtDate, fmtNum, fmtSar } from '../lib/format';
import { useI18n } from '../lib/i18n';
import { actions, getState, uid, useStore } from '../lib/store';
import type { Bean, Brew } from '../lib/types';
import { TASTE_TAGS } from './BrewMode';

function useWide() {
  const q = '(min-width: 1024px)';
  const [wide, setWide] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const on = () => setWide(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return wide;
}

const costOf = (b: Brew, beans: Bean[]) => {
  const bean = beans.find((x) => x.id === b.beanId);
  return bean?.priceSar && bean.weightG ? (bean.priceSar / bean.weightG) * b.dose : null;
};

export default function JournalPage({ arg }: { arg: string }) {
  const { t, lang } = useI18n();
  const brews = useStore((s) => s.brews);
  const beans = useStore((s) => s.beans);
  const hijri = useStore((s) => s.settings.hijri);
  const wide = useWide();
  const [bean, setBean] = useState('');
  const [sort, setSort] = useState<'recent' | 'best'>('recent');

  const list = useMemo(() => {
    const l = brews.filter((b) => !bean || b.beanId === bean);
    return sort === 'best' ? [...l].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0) || b.date.localeCompare(a.date)) : [...l].sort((a, b) => b.date.localeCompare(a.date));
  }, [brews, bean, sort]);
  // On a wide screen, open the newest brew rather than an empty panel.
  const sel = brews.find((b) => b.id === arg) ?? (wide ? list[0] : undefined);
  const beanName = (id?: string) => beans.find((b) => b.id === id)?.name;

  const logManual = () => {
    const s = getState().setup;
    const r = findRecipe(s.recipeId, getState().recipes);
    const b: Brew = {
      id: uid(), date: new Date().toISOString(), recipeId: r.id, recipeName: r.name[lang] || r.name.en, beanId: s.beanId,
      dose: s.dose, water: waterOf(s), ratio: s.ratio, grind: s.grind, grindNote: s.grindNote, tempC: s.tempC, roast: s.roast,
      waterName: s.waterName, tags: [], notes: '', kasuya: r.variant === 'kasuya' ? s.kasuya : undefined, ice: r.ice ? Math.round((waterOf(s) * r.ice) / r.water) : undefined,
    };
    actions.saveBrew(b);
    go('journal/' + b.id);
  };

  const usedBeans = beans.filter((b) => brews.some((x) => x.beanId === b.id));

  return (
    <>
      <div className="page-head">
        <div className="row between">
          <h1>{t('journalTitle')}</h1>
          <button className="btn" onClick={logManual}><Icon name="plus" size={18} /> {t('logManual')}</button>
        </div>
      </div>
      {brews.length === 0 ? (
        <div className="card stack" style={{ alignItems: 'flex-start' }}>
          <p className="muted" style={{ margin: 0 }}>{t('noBrews')}</p>
          <button className="btn primary" onClick={() => go('brew')}>{t('startBrew')}</button>
        </div>
      ) : (
        <>
          <Stats />
          <div className="journal" style={{ marginTop: 18 }}>
            <div className="stack">
              <div className="row" style={{ gap: 10 }}>
                <select className="input" style={{ flex: 1, minWidth: 0 }} aria-label={t('bean')} value={bean} onChange={(e) => setBean(e.target.value)}>
                  <option value="">{t('allBeans')}</option>
                  {usedBeans.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
                <div className="seg" role="group" aria-label="sort">
                  <button aria-pressed={sort === 'recent'} onClick={() => setSort('recent')}>{t('sortRecent')}</button>
                  <button aria-pressed={sort === 'best'} onClick={() => setSort('best')}>{t('sortBest')}</button>
                </div>
              </div>
              <ul className="blist">
                {list.map((b) => (
                  <li key={b.id}>
                    <button className="bitem" aria-current={b.id === sel?.id} onClick={() => go('journal/' + b.id)}>
                      <span className="t">{beanName(b.beanId) || b.recipeName}</span>
                      <Stars n={b.rating} />
                      <span className="s">
                        {fmtDate(b.date, lang, hijri)}{beanName(b.beanId) ? ` · ${b.recipeName}` : ''} · <span className="num">{b.dose} {t('g')} · 1:{round1(b.ratio)}</span>
                        {b.totalTime ? <> · <span className="num">{fmtTime(b.totalTime)}</span></> : null}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            {wide ? (
              sel ? <Detail key={sel.id} b={sel} /> : <div className="card muted">{t('selectBrew')}</div>
            ) : (
              sel && (
                <Sheet title={beanName(sel.beanId) || sel.recipeName} onClose={() => go('journal')}>
                  <Detail key={sel.id} b={sel} bare />
                </Sheet>
              )
            )}
          </div>
        </>
      )}
    </>
  );
}

function Detail({ b, bare }: { b: Brew; bare?: boolean }) {
  const { t, lang } = useI18n();
  const beans = useStore((s) => s.beans);
  const hijri = useStore((s) => s.settings.hijri);
  const bean = beans.find((x) => x.id === b.beanId);
  const cost = costOf(b, beans);
  const [notes, setNotes] = useState(b.notes);
  const upd = (p: Partial<Brew>) => actions.saveBrew({ ...b, ...p });

  const again = () => {
    actions.setup({
      recipeId: b.recipeId, dose: b.dose, ratio: b.ratio, grind: b.grind, grindNote: b.grindNote, tempC: b.tempC, roast: b.roast,
      beanId: b.beanId, waterName: b.waterName, ...(b.kasuya ? { kasuya: b.kasuya } : {}),
    });
    toast(t('applied'));
    go('brew');
  };

  const rows: [string, React.ReactNode][] = [
    [t('recipe'), b.recipeName],
    [t('bean'), bean ? `${bean.name}${bean.roaster ? ' · ' + bean.roaster : ''}` : '—'],
    [t('dose'), <span className="num">{b.dose} {t('g')} → {b.water - (b.ice ?? 0)} {t('g')}{b.ice ? ` + ${t('iceAmt', { n: b.ice })}` : ''} (1:{round1(b.ratio)})</span>],
    [t('grind'), `${GRIND[b.grind]?.[`name`][lang] ?? ''}${b.grindNote ? ' · ' + b.grindNote : ''}`],
    [t('temp'), <span className="num">{b.tempC}°C</span>],
    [t('roastLevel'), t(b.roast)],
    [t('waterUsed'), b.waterName || '—'],
    [t('totalTime'), b.totalTime ? <span className="num">{fmtTime(b.totalTime)}</span> : '—'],
  ];
  if (cost != null) rows.push([t('costCup'), `${fmtSar(cost, lang)} ${t('sar')}`]);

  const body = (
    <div className="stack">
      {!bare && <h2>{bean?.name || b.recipeName}</h2>}
      <div className="faint">{fmtDate(b.date, lang, hijri, true)}</div>
      <dl className="kv">{rows.map(([k, v]) => <FragmentRow key={k} k={k} v={v} />)}</dl>
      <div>
        <div className="label" style={{ marginBottom: 6 }}>{t('rating')}</div>
        <Rating value={b.rating ?? 0} onChange={(n) => upd({ rating: n })} />
      </div>
      <div className="chips" aria-label={t('tasteTags')}>
        {TASTE_TAGS.map((k) => (
          <Chip key={k} on={b.tags.includes(k)} onClick={() => upd({ tags: b.tags.includes(k) ? b.tags.filter((x) => x !== k) : [...b.tags, k] })}>{t(`tag_${k}`)}</Chip>
        ))}
      </div>
      <div className="field">
        <label htmlFor="jn">{t('notes')}</label>
        <textarea id="jn" className="input" value={notes} placeholder={t('notesPh')} onChange={(e) => setNotes(e.target.value)} onBlur={() => notes !== b.notes && upd({ notes })} />
      </div>
      <div className="row">
        <button className="btn primary" style={{ flex: 1 }} onClick={again}><Icon name="restart" size={18} /> {t('brewAgain')}</button>
        <button className="btn danger" onClick={() => { if (confirm(t('confirmDelete'))) { actions.deleteBrew(b.id); go('journal'); } }} aria-label={t('delete')}>
          <Icon name="trash" size={18} />
        </button>
      </div>
    </div>
  );
  return bare ? body : <div className="card sticky">{body}</div>;
}

function FragmentRow({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <>
      <dt>{k}</dt>
      <dd>{v}</dd>
    </>
  );
}

function Stats() {
  const { t, lang, tr } = useI18n();
  const brews = useStore((s) => s.brews);
  const beans = useStore((s) => s.beans);
  const custom = useStore((s) => s.recipes);

  const top = <T extends string>(xs: (T | undefined)[]) => {
    const m = new Map<T, number>();
    xs.forEach((x) => x && m.set(x, (m.get(x) ?? 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  };
  // Favourite = highest average rating among recipes brewed at least twice; fall back to most brewed.
  const byRecipe = new Map<string, number[]>();
  brews.forEach((b) => b.rating && byRecipe.set(b.recipeId, [...(byRecipe.get(b.recipeId) ?? []), b.rating]));
  const fav = [...byRecipe.entries()].filter(([, r]) => r.length >= 2).sort((a, b) => avg(b[1]) - avg(a[1]))[0]?.[0] ?? top(brews.map((b) => b.recipeId));
  const favName = fav ? tr(findRecipe(fav, custom).name) : '—';
  const topBeanId = top(brews.map((b) => b.beanId));
  const rated = brews.filter((b) => b.rating).map((b) => b.rating!);
  const costs = brews.map((b) => costOf(b, beans)).filter((x): x is number => x != null);

  return (
    <section aria-labelledby="st">
      <h2 id="st" className="sr-only">{t('stats')}</h2>
      <div className="stat-tiles">
        <div className="tile"><div className="k">{t('totalBrews')}</div><div className="v num">{brews.length}</div></div>
        <div className="tile"><div className="k">{t('avgRating')}</div><div className="v num">{rated.length ? fmtNum(avg(rated), lang, 1) + ' / 5' : '—'}</div></div>
        <div className="tile"><div className="k">{t('favRecipe')}</div><div className="v" style={{ fontSize: '1.05rem' }}>{favName}</div></div>
        <div className="tile"><div className="k">{t('topBean')}</div><div className="v" style={{ fontSize: '1.05rem' }}>{beans.find((b) => b.id === topBeanId)?.name ?? '—'}</div></div>
        {costs.length > 0 && <div className="tile"><div className="k">{t('avgCost')}</div><div className="v num">{fmtSar(avg(costs), lang)} <small className="faint">{t('sar')}</small></div></div>}
      </div>
      {rated.length >= 2 && <Trend />}
    </section>
  );
}

const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

function Trend() {
  const { t, lang } = useI18n();
  const brews = useStore((s) => s.brews);
  const pts = brews.filter((b) => b.rating).sort((a, b) => a.date.localeCompare(b.date)).slice(-30);
  const W = 600, H = 150, PX = 28, PY = 14;
  const x = (i: number) => PX + (pts.length === 1 ? 0 : (i / (pts.length - 1)) * (W - PX - 10));
  const y = (r: number) => PY + ((5 - r) / 4) * (H - PY * 2);
  // Rolling mean of the last 5 brews smooths day-to-day noise.
  const roll = pts.map((_, i) => avg(pts.slice(Math.max(0, i - 4), i + 1).map((p) => p.rating!)));
  const line = roll.map((r, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(r).toFixed(1)}`).join(' ');
  const desc = `${t('ratingTrend')}: ${pts.map((p) => p.rating).join(', ')}`;
  return (
    <div className="card" style={{ marginTop: 14 }}>
      <div className="row between">
        <h3>{t('ratingTrend')}</h3>
        <span className="faint" style={{ fontSize: '.8125rem' }}>{fmtDate(pts[0].date, lang)} → {fmtDate(pts[pts.length - 1].date, lang)}</span>
      </div>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={desc} direction="ltr">
        {[1, 2, 3, 4, 5].map((r) => (
          <g key={r}>
            <line x1={PX} x2={W - 10} y1={y(r)} y2={y(r)} stroke="var(--line)" strokeWidth="1" />
            <text x={PX - 8} y={y(r) + 4} fontSize="11" textAnchor="end" fill="var(--ink-3)">{r}</text>
          </g>
        ))}
        {pts.map((p, i) => <circle key={p.id} cx={x(i)} cy={y(p.rating!)} r="3.5" fill="var(--ink-3)" opacity=".55"><title>{fmtDate(p.date, lang)}: {p.rating}</title></circle>)}
        <path d={line} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
    </div>
  );
}
