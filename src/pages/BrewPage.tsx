import { useEffect, useMemo, useRef } from 'react';
import { BRANDS } from '../data/water';
import { GRIND } from '../data/recipes';
import { GrindScale, Icon, Seg, Stepper, toast } from '../components/ui';
import { allRecipes, findRecipe, fmtTime, iceOf, recommend, restState, round1, scaledSteps, waterOf } from '../lib/brew';
import { useI18n } from '../lib/i18n';
import { actions, useStore } from '../lib/store';
import type { Recipe, Roast } from '../lib/types';
import { unlockAudio } from '../lib/cues';
import { go } from '../App';

export function selectRecipe(r: Recipe, keepDose = true) {
  const dose = keepDose ? undefined : r.dose;
  actions.setup({ recipeId: r.id, ratio: round1(r.water / r.dose), tempC: r.tempC, grind: r.grind, ...(dose ? { dose } : {}) });
}

export default function BrewPage() {
  const { t, tr, dir } = useI18n();
  const setup = useStore((s) => s.setup);
  const custom = useStore((s) => s.recipes);
  const beans = useStore((s) => s.beans);
  const brews = useStore((s) => s.brews);
  const cupSize = useStore((s) => s.settings.cupSize);
  const recipes = allRecipes(custom);
  const r = findRecipe(setup.recipeId, custom);
  const water = waterOf(setup);
  const ice = iceOf(r, setup);
  const steps = useMemo(() => scaledSteps(r, setup), [r, setup]);
  const reco = recommend(r, setup.roast);
  const recoApplied = reco.tempC === setup.tempC && reco.ratio === setup.ratio && reco.grind === setup.grind;
  const waterNames = useMemo(() => [...new Set([...brews.map((b) => b.waterName).filter(Boolean), ...BRANDS.map((b) => tr(b.name))])], [brews, tr]);
  const activeBeans = beans.filter((b) => !b.archived);
  const bean = beans.find((b) => b.id === setup.beanId);
  const rest = bean ? restState(bean.roastDate, bean.roastLevel) : null;

  // Keep the selected recipe visible in the horizontal strip.
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = scroller.current;
    const el = box?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!box || !el) return;
    const id = requestAnimationFrame(() => {
      const b = box.getBoundingClientRect(), e = el.getBoundingClientRect();
      if (e.left < b.left || e.right > b.right) box.scrollBy({ left: e.left - b.left - 8 });
    });
    return () => cancelAnimationFrame(id);
  }, [r.id]);

  const hour = new Date().getHours();
  const greet = hour < 12 ? t('morning') : hour < 17 ? t('afternoon') : t('evening');

  const setWater = (w: number) => actions.setup({ dose: round1(w / setup.ratio) });
  const setCups = (c: number) => actions.setup({ cups: c, dose: round1((c * cupSize) / setup.ratio) });

  return (
    <>
      <div className="page-head">
        <span className="eyebrow">{greet}</span>
        <h1>{t('setupTitle')}</h1>
      </div>
      <div className="hero">
        <div className="stack">
          <section aria-labelledby="h-recipe">
            <div className="row between" style={{ marginBottom: 8 }}>
              <h2 id="h-recipe" className="label" style={{ fontFamily: 'var(--font-body)', fontSize: '.875rem' }}>{t('recipe')}</h2>
              <a href="#/recipes" className="btn ghost" style={{ minHeight: 36, padding: '0 10px' }}>{t('navRecipes')}</a>
            </div>
            <div className="recipe-scroller" ref={scroller} role="group" aria-label={t('recipe')}>
              {recipes.map((x) => (
                <button key={x.id} className="rcard" aria-pressed={x.id === r.id} onClick={() => selectRecipe(x)}>
                  <span className="t">{tr(x.name)}</span>
                  <span className="a">{x.builtin || x.roaster ? x.author : t('custom')}</span>
                  <span className="m num">{x.dose} {t('g')} · 1:{round1(x.water / x.dose)} · {x.tempC}°{x.ice ? ` · ${t('iced')}` : ''}</span>
                </button>
              ))}
            </div>
            <p className="faint" style={{ marginTop: 6 }}>{tr(r.goodFor)}</p>
          </section>

          <section className="card stack" aria-label={t('dose')}>
            <div className="trio">
              <div>
                <div className="lab">{t('dose')}</div>
                <Stepper label={t('dose')} value={setup.dose} step={0.5} min={5} max={100} digits={1} unit={t('g')} onChange={(n) => actions.setup({ dose: n })} />
              </div>
              <div>
                <div className="lab">{t('ratio')}</div>
                <Stepper label={t('ratio')} value={setup.ratio} step={0.5} min={10} max={22} digits={1} prefix="1:" onChange={(n) => actions.setup({ ratio: n })} />
              </div>
              <div>
                <div className="lab">{t('water')}</div>
                <Stepper label={t('water')} value={water} step={10} min={50} max={1500} unit={t('g')} onChange={setWater} />
              </div>
            </div>
            {ice > 0 && <p className="inset num" style={{ margin: 0, textAlign: 'center' }}>{t('hotPlusIce', { h: water - ice, i: ice })}</p>}
            <div className="row between">
              <div>
                <div className="label">{t('cups')}</div>
                <div className="faint">{t('cupHint', { n: cupSize })}</div>
              </div>
              <div style={{ width: 160 }}>
                <Stepper label={t('cups')} value={setup.cups} min={1} max={6} onChange={setCups} />
              </div>
            </div>
            {r.variant === 'kasuya' && (
              <div className="inset stack" style={{ gap: 10 }}>
                <div>
                  <div className="label" style={{ marginBottom: 6 }}>{t('balance')}</div>
                  <Seg full label={t('balance')} value={setup.kasuya.balance} onChange={(v) => actions.setup({ kasuya: { ...setup.kasuya, balance: v } })}
                    options={[{ v: 'sweet', l: t('sweeter') }, { v: 'standard', l: t('standard') }, { v: 'bright', l: t('brighter') }]} />
                </div>
                <div>
                  <div className="label" style={{ marginBottom: 6 }}>{t('strength')}</div>
                  <Seg full label={t('strength')} value={setup.kasuya.strength} onChange={(v) => actions.setup({ kasuya: { ...setup.kasuya, strength: v } })}
                    options={[{ v: 1, l: `1 · ${t('lighter')}` }, { v: 2, l: `2 · ${t('medium')}` }, { v: 3, l: `3 · ${t('standard')}` }]} />
                </div>
              </div>
            )}
          </section>

          <section className="card stack">
            <div>
              <div className="label" style={{ marginBottom: 6 }}>{t('roastLevel')}</div>
              <Seg full label={t('roastLevel')} value={setup.roast} onChange={(v: Roast) => actions.setup({ roast: v })}
                options={[{ v: 'light', l: t('light') }, { v: 'medium', l: t('medium') }, { v: 'dark', l: t('dark') }]} />
            </div>
            <div>
              <div className="label" style={{ marginBottom: 6 }}>{t('grind')}</div>
              <GrindScale value={setup.grind} onChange={(n) => actions.setup({ grind: n })} />
              <div className="field" style={{ marginTop: 6 }}>
                <label htmlFor="gn">{t('grinderSetting')}</label>
                <input id="gn" className="input" value={setup.grindNote} placeholder={t('grinderPh')} onChange={(e) => actions.setup({ grindNote: e.target.value })} />
              </div>
            </div>
            <div className="row between">
              <div className="label">{t('temp')}</div>
              <div style={{ width: 180 }}>
                <Stepper label={t('temp')} value={setup.tempC} min={70} max={100} unit="°C" onChange={(n) => actions.setup({ tempC: n })} />
              </div>
            </div>
          </section>

          <section className="card grid2">
            <div className="field">
              <label htmlFor="bean">{t('bean')}</label>
              <select id="bean" className="input" value={setup.beanId ?? ''} onChange={(e) => {
                const b = beans.find((x) => x.id === e.target.value);
                actions.setup({ beanId: e.target.value || undefined, ...(b ? { roast: b.roastLevel } : {}) });
              }}>
                <option value="">{t('noBean')}</option>
                {activeBeans.map((b) => <option key={b.id} value={b.id}>{b.name}{b.roaster ? ` · ${b.roaster}` : ''}</option>)}
              </select>
              {rest && <span className={'pill ' + (rest.state === 'peak' ? 'good' : rest.state === 'old' ? 'bad' : 'warn')}>{t(`rest_${rest.state}`)} · {rest.days === 1 ? t('daySince1') : t('daysSince', { n: rest.days })}</span>}
              {!activeBeans.length && <a href="#/library/beans" className="faint">{t('addBean')} →</a>}
            </div>
            <div className="field">
              <label htmlFor="wn">{t('waterUsed')}</label>
              <input id="wn" className="input" list="waters" value={setup.waterName} placeholder={t('waterPh')} onChange={(e) => actions.setup({ waterName: e.target.value })} />
              <datalist id="waters">{waterNames.map((w) => <option key={w} value={w} />)}</datalist>
            </div>
          </section>
        </div>

        <aside className="stack sticky">
          <section className="card stack" aria-label={t('recipe')}>
            <div>
              <span className="eyebrow">{r.builtin || r.roaster ? t('by', { a: r.author }) : t('custom')}</span>
              <h2 style={{ marginTop: 4 }}>{tr(r.name)}</h2>
            </div>
            <div className="row" style={{ gap: 18 }}>
              <div className="summary-big"><b>{round1(setup.dose)}</b><span className="muted">{t('g')}</span></div>
              <Icon name="arrow" className="muted flip-rtl" />
              <div className="summary-big"><b>{water - ice}</b><span className="muted">{t('g')}</span></div>
            </div>
            {ice > 0 && <span className="pill water num" style={{ alignSelf: 'flex-start' }}>+ {t('iceAmt', { n: ice })}</span>}
            <div className="row" style={{ gap: 8 }}>
              <span className="pill num">1:{round1(setup.ratio)}</span>
              <span className="pill num">{setup.tempC}°C</span>
              <span className="pill water">{t('target')} <span className="num">{fmtTime(r.targetTime)}</span></span>
            </div>
            <ol className="steplist" aria-label={t('steps')}>
              {steps.map((s, i) => (
                <li key={i}>
                  <span className="tm num">{fmtTime(s.at)}</span>
                  <span>{t(`kind_${s.kind}`)}</span>
                  <span className="g num">{s.to != null ? `${s.to} ${t('g')}` : ''}</span>
                </li>
              ))}
            </ol>
            {Math.abs(water - r.water) > 1 && <p className="faint" style={{ margin: 0 }}>{t('scaledNote')}</p>}
            <button className="btn primary big block" onClick={() => { unlockAudio(); go('go'); }}>
              <Icon name="play" /> {t('startBrew')}
            </button>
          </section>

          <section className="card reco" aria-labelledby="h-reco">
            <div className="row between">
              <h3 id="h-reco">{t('recommended')}</h3>
              <button className="btn" style={{ minHeight: 40 }} disabled={recoApplied} onClick={() => { actions.setup({ tempC: reco.tempC, ratio: reco.ratio, grind: reco.grind }); toast(t('applied')); }}>
                {recoApplied ? <><Icon name="check" size={18} /> {t('applied')}</> : t('apply')}
              </button>
            </div>
            <div className="row" style={{ gap: 8, marginTop: 6 }}>
              <span className="pill good num">{reco.tempC}°C</span>
              <span className="pill good num">1:{reco.ratio}</span>
              <span className="pill good">{t('grind')}: {tr(GRIND[reco.grind].name)}</span>
            </div>
            <ul>
              {reco.why.map((w, i) => <li key={i}>{tr(w)}</li>)}
              {r.tempNote && <li>{tr(r.tempNote)}</li>}
            </ul>
            <button className="btn ghost" style={{ minHeight: 40, paddingInline: 8 }} onClick={() => selectRecipe(r, false)}>{t('useRecipe')}</button>
          </section>
        </aside>
      </div>
      <div className="startbar-space" aria-hidden="true" />
      <div className="startbar">
        <span className="num"><b>{round1(setup.dose)} {t('g')} {dir === 'rtl' ? '←' : '→'} {water - ice} {t('g')}</b><br /><span className="faint">{ice ? `${t('iceAmt', { n: ice })} · ` : ''}1:{round1(setup.ratio)} · {setup.tempC}°C · {fmtTime(r.targetTime)}</span></span>
        <button className="btn primary" onClick={() => { unlockAudio(); go('go'); }}>
          <Icon name="play" size={18} /> {t('start')}
        </button>
      </div>
    </>
  );
}
