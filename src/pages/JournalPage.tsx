import { useEffect, useMemo, useState } from 'react';
import { go } from '../App';
import { Bars, ChartCard, Columns, RatingDots, type Point } from '../components/charts';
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
          {usedBeans.length > 0 && (
            <select className="input" style={{ marginBottom: 14, maxWidth: 360 }} aria-label={t('bean')} value={bean} onChange={(e) => setBean(e.target.value)}>
              <option value="">{t('allBeans')}</option>
              {usedBeans.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          )}
          <Stats brews={list} />
          <div className="journal" style={{ marginTop: 18 }}>
            <div className="stack">
              <div className="row" style={{ gap: 10 }}>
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

function Stats({ brews }: { brews: Brew[] }) {
  const { t, lang, tr } = useI18n();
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
  const recipeName = (id: string) => {
    const r = findRecipe(id, custom); // falls back to the first built-in when the recipe was deleted
    return r.id === id ? tr(r.name) : brews.find((b) => b.recipeId === id)?.recipeName ?? id;
  };
  const favName = fav ? recipeName(fav) : '—';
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
      {brews.length >= 2 && (
        <div className="charts">
          <WeeksChart brews={brews} />
          {rated.length >= 2 && <RatingChart brews={brews} recipeName={recipeName} />}
          {new Set(brews.map((b) => b.recipeId)).size >= 2 && <RecipeChart brews={brews} recipeName={recipeName} />}
          {costs.length > 0 && <SpendChart brews={brews} beans={beans} />}
        </div>
      )}
    </section>
  );
}

const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const DAY = 86400000;
const shortDate = (d: Date, lang: 'en' | 'ar') => new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', { day: 'numeric', month: 'short' }).format(d);

/** 12 rolling 7-day weeks ending today, so the newest column is always "this week". */
function WeeksChart({ brews }: { brews: Brew[] }) {
  const { t, lang } = useI18n();
  const end = new Date(); end.setHours(24, 0, 0, 0);
  const data: Point[] = Array.from({ length: 12 }, (_, k) => {
    const from = new Date(+end - (12 - k) * 7 * DAY);
    const to = +from + 7 * DAY;
    const n = brews.filter((b) => { const d = +new Date(b.date); return d >= +from && d < to; }).length;
    const day = shortDate(from, lang);
    return { tick: (11 - k) % 4 === 0 ? day : '', title: t('weekOf', { d: day }), v: n, text: String(n) };
  });
  return (
    <ChartCard title={t('brewsPerWeek')} sub={t('last12Weeks')} rows={[...data].reverse()} cols={[t('colWeek'), t('totalBrews')]}>
      <Columns data={data} label={t('chartWeeksAria', { list: data.map((d) => `${d.title} ${d.v}`).join(', ') })} />
    </ChartCard>
  );
}

function RatingChart({ brews, recipeName }: { brews: Brew[]; recipeName: (id: string) => string }) {
  const { t, lang } = useI18n();
  const pts = brews.filter((b) => b.rating).sort((a, b) => a.date.localeCompare(b.date)).slice(-30);
  const data: Point[] = pts.map((b) => ({ tick: shortDate(new Date(b.date), lang), title: `${fmtDate(b.date, lang)} · ${recipeName(b.recipeId)}`, v: b.rating!, text: `${b.rating} / 5` }));
  // Rolling mean of the last 5 brews smooths day-to-day noise.
  const line = pts.map((_, i) => avg(pts.slice(Math.max(0, i - 4), i + 1).map((p) => p.rating!)));
  return (
    <ChartCard title={t('ratingTrend')} sub={t('ratingSub')} rows={[...data].reverse()} cols={[t('colDate'), t('colRating')]}>
      <RatingDots data={data} avgLine={line} label={t('chartRatingAria', { n: data.length, a: data[0].tick, b: data[data.length - 1].tick })} />
    </ChartCard>
  );
}

/** Most-brewed recipes, five at most, the rest folded into "Other". */
function RecipeChart({ brews, recipeName }: { brews: Brew[]; recipeName: (id: string) => string }) {
  const { t, lang } = useI18n();
  const groups = new Map<string, Brew[]>();
  brews.forEach((b) => groups.set(b.recipeId, [...(groups.get(b.recipeId) ?? []), b]));
  const sorted = [...groups.entries()].sort((a, b) => b[1].length - a[1].length);
  const shown = sorted.length > 6 ? sorted.slice(0, 5) : sorted;
  const rest = sorted.slice(shown.length).flatMap(([, bs]) => bs);
  const point = (title: string, bs: Brew[]): Point => {
    const r = bs.filter((b) => b.rating).map((b) => b.rating!);
    return { tick: '', title, v: bs.length, text: String(bs.length), note: r.length ? t('avgOf', { n: fmtNum(avg(r), lang, 1) }) : undefined };
  };
  const data = [...shown.map(([id, bs]) => point(recipeName(id), bs)), ...(rest.length ? [point(t('otherRecipes'), rest)] : [])];
  return (
    <ChartCard title={t('whatYouBrew')} sub={t('perRecipe')} rows={data} cols={[t('colRecipe'), t('totalBrews')]}>
      <Bars data={data} label={t('whatYouBrew')} />
    </ChartCard>
  );
}

/** Calendar months, the last six; cost comes from the bean's price and bag weight. */
function SpendChart({ brews, beans }: { brews: Brew[]; beans: Bean[] }) {
  const { t, lang } = useI18n();
  const now = new Date();
  const fmtMonth = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', { month: 'short' });
  const fmtMonthYear = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', { month: 'long', year: 'numeric' });
  const data: Point[] = Array.from({ length: 6 }, (_, k) => {
    const m = new Date(now.getFullYear(), now.getMonth() - (5 - k), 1);
    const sum = brews.filter((b) => { const d = new Date(b.date); return d.getFullYear() === m.getFullYear() && d.getMonth() === m.getMonth(); })
      .reduce((s, b) => s + (costOf(b, beans) ?? 0), 0);
    const v = Math.round(sum * 100) / 100;
    return { tick: fmtMonth.format(m), title: fmtMonthYear.format(m), v, text: `${fmtSar(v, lang)} ${t('sar')}` };
  });
  return (
    <ChartCard title={t('spendMonth')} sub={t('spendSub')} rows={[...data].reverse()} cols={[t('colMonth'), t('colSpent')]}>
      <Columns data={data} label={t('chartSpendAria', { list: data.map((d) => `${d.title} ${d.text}`).join(', ') })} />
    </ChartCard>
  );
}
