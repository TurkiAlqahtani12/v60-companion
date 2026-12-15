import { lazy, Suspense, useState } from 'react';
import { go } from '../App';
import { Icon, Seg, Sheet, toast } from '../components/ui';
import { ORIGINS, PROCESSES, ROASTS, type Origin, type StartParams } from '../data/origins';
import { GRIND } from '../data/recipes';
import { allRecipes, restState } from '../lib/brew';
import { fmtDate, fmtSar, todayISO } from '../lib/format';
import { useI18n } from '../lib/i18n';
import { actions, uid, useStore } from '../lib/store';
import type { Bean, Roast } from '../lib/types';

type Tab = 'origins' | 'process' | 'roast' | 'roasters' | 'beans';
const TABS: Tab[] = ['roasters', 'beans', 'origins', 'process', 'roast'];
// The roaster catalogue is large: load it only when its tab opens.
const RoastersTab = lazy(() => import('./RoastersTab'));

export default function LibraryPage({ arg }: { arg: string }) {
  const { t } = useI18n();
  const tab: Tab = (TABS as string[]).includes(arg) ? (arg as Tab) : 'roasters';
  const labels: Record<Tab, string> = { origins: t('origins'), process: t('process'), roast: t('roast'), roasters: t('roasters'), beans: t('myBeans') };
  return (
    <>
      <div className="page-head">
        <h1>{t('libraryTitle')}</h1>
      </div>
      <div className="seg full scroll" role="tablist" aria-label={t('libraryTitle')} style={{ marginBottom: 18 }}>
        {TABS.map((k) => (
          <button key={k} role="tab" aria-selected={tab === k} ref={tab === k ? (el) => el?.scrollIntoView({ block: 'nearest', inline: 'nearest' }) : undefined} onClick={() => go('library/' + k)}>{labels[k]}</button>
        ))}
      </div>
      <div role="tabpanel" aria-label={labels[tab]}>
        {tab === 'origins' && <Origins />}
        {tab === 'process' && <Processes />}
        {tab === 'roast' && <Roasts />}
        {tab === 'roasters' && <Suspense fallback={<p className="faint">{t('loading')}</p>}><RoastersTab /></Suspense>}
        {tab === 'beans' && <Beans />}
      </div>
    </>
  );
}

function applyStart(p: StartParams, msg: string) {
  actions.setup({ ratio: p.ratio, tempC: Math.round((p.temp[0] + p.temp[1]) / 2), grind: p.grind });
  toast(msg);
  go('brew');
}

function Params({ p }: { p: StartParams }) {
  const { t, tr } = useI18n();
  return (
    <div className="stack" style={{ gap: 6 }}>
      <div className="label">{t('startingPoint')}</div>
      <div className="params">
        <div><b>1:{p.ratio}</b><span>{t('ratio')}</span></div>
        <div><b>{p.temp[0]}–{p.temp[1]}°</b><span>{t('temp')}</span></div>
        <div><b style={{ fontFamily: 'inherit', fontSize: '.9375rem', direction: 'inherit' }}>{tr(GRIND[p.grind].name)}</b><span>{t('grind')}</span></div>
      </div>
      <p className="faint" style={{ margin: 0 }}>{tr(p.note)} {t('startingNote')}</p>
    </div>
  );
}

function Origins() {
  const { tr } = useI18n();
  const [open, setOpen] = useState<Origin | null>(null);
  return (
    <>
      <div className="grid3">
        {ORIGINS.map((o) => (
          <button key={o.id} className={'ocard' + (o.featured ? ' featured' : '')} onClick={() => setOpen(o)} aria-haspopup="dialog">
            <span className="swatch" style={{ background: o.hue }} />
            <h3>{tr(o.name)}</h3>
            <span className="muted" style={{ fontSize: '.9375rem' }}>{tr(o.profile)}</span>
            <span className="tags">{o.notes.map((n) => <span key={n.en} className="pill">{tr(n)}</span>)}</span>
          </button>
        ))}
      </div>
      {open && <OriginSheet o={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function OriginSheet({ o, onClose }: { o: Origin; onClose: () => void }) {
  const { t, tr } = useI18n();
  return (
    <Sheet title={tr(o.name)} onClose={onClose}>
      <div className="stack">
        <dl className="kv">
          <dt>{t('regions')}</dt><dd>{tr(o.regions)}</dd>
          <dt>{t('altitude')}</dt><dd className="num">{t('metres', { a: '\u2066' + o.altitude + '\u2069' })}</dd>
          <dt>{t('varieties')}</dt><dd>{o.varieties}</dd>
          <dt>{t('processes')}</dt><dd>{tr(o.processes)}</dd>
        </dl>
        {o.history && (
          <div>
            <h3>{t('history')}</h3>
            <p className="muted">{tr(o.history)}</p>
          </div>
        )}
        <div>
          <h3>{t('cupProfile')}</h3>
          <p className="muted">{tr(o.profile)}</p>
          <div className="tags">{o.notes.map((n) => <span key={n.en} className="pill">{tr(n)}</span>)}</div>
        </div>
        <div>
          <h3>{t('brewIt')}</h3>
          <p className="muted">{tr(o.v60)}</p>
        </div>
        <Params p={o.start} />
        <button className="btn primary block" onClick={() => applyStart(o.start, t('applied'))}>{t('applyToBrew')}</button>
      </div>
    </Sheet>
  );
}

function Processes() {
  const { t, tr } = useI18n();
  return (
    <div className="grid2">
      {PROCESSES.map((p) => (
        <article key={p.id} className="card stack" style={{ marginTop: 0 }}>
          <h2>{tr(p.name)}</h2>
          <dl className="kv">
            <dt>{t('how')}</dt><dd>{tr(p.how)}</dd>
            <dt>{t('taste')}</dt><dd>{tr(p.taste)}</dd>
            <dt>{t('brewIt')}</dt><dd>{tr(p.brew)}</dd>
          </dl>
          <Params p={p.start} />
          <button className="btn" onClick={() => applyStart(p.start, t('applied'))}>{t('applyToBrew')}</button>
        </article>
      ))}
    </div>
  );
}

function Roasts() {
  const { t, tr } = useI18n();
  const shade: Record<string, string> = { light: '#B98552', medium: '#7A4A26', dark: '#3A2114' };
  return (
    <div className="grid3">
      {ROASTS.map((r) => (
        <article key={r.id} className="card stack" style={{ marginTop: 0 }}>
          <div className="row">
            <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
              <ellipse cx="17" cy="17" rx="11" ry="15" fill={shade[r.id]} transform="rotate(25 17 17)" />
              <path d="M12 6 C 20 13, 14 21, 22 28" stroke="rgba(0,0,0,.35)" strokeWidth="2" fill="none" />
            </svg>
            <h2>{tr(r.name)}</h2>
          </div>
          <dl className="kv">
            <dt>{t('looks')}</dt><dd>{tr(r.looks)}</dd>
            <dt>{t('taste')}</dt><dd>{tr(r.taste)}</dd>
            <dt>{t('brewIt')}</dt><dd>{tr(r.brew)}</dd>
          </dl>
          <div className="params" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <div><b>{r.temp[0]}–{r.temp[1]}°</b><span>{t('temp')}</span></div>
            <div><b>1:{r.ratio[0]}–{r.ratio[1]}</b><span>{t('ratio')}</span></div>
          </div>
          <p className="faint" style={{ margin: 0 }}>{t('startingNote')}</p>
          <button className="btn" onClick={() => { actions.setup({ roast: r.id as Roast }); toast(t('applied')); go('brew'); }}>{t('applyToBrew')}</button>
        </article>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- beans
function Beans() {
  const { t, tr, lang } = useI18n();
  const beans = useStore((s) => s.beans);
  const brews = useStore((s) => s.brews);
  const custom = useStore((s) => s.recipes);
  const dose = useStore((s) => s.setup.dose);
  const [edit, setEdit] = useState<Bean | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const list = beans.filter((b) => !!b.archived === showArchived);
  const blank = (): Bean => ({ id: uid(), name: '', roaster: '', origin: '', process: '', roastLevel: 'light', roastDate: todayISO(), notes: '', createdAt: new Date().toISOString(), weightG: 250 });

  return (
    <>
      <div className="row between" style={{ marginBottom: 12 }}>
        <button className="btn primary" onClick={() => setEdit(blank())}><Icon name="plus" size={18} /> {t('addBean')}</button>
        {beans.some((b) => b.archived) && (
          <label className="row faint" style={{ gap: 6 }}>
            <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} /> {t('archived')}
          </label>
        )}
      </div>
      {list.length === 0 && <p className="muted card">{t('noBeans')}</p>}
      <div className="grid3">
        {list.map((b) => {
          const r = restState(b.roastDate, b.roastLevel);
          const n = brews.filter((x) => x.beanId === b.id).length;
          const cpc = b.priceSar && b.weightG ? (b.priceSar / b.weightG) * dose : null;
          const rec = b.recipeId ? allRecipes(custom).find((x) => x.id === b.recipeId) : undefined;
          return (
            <article key={b.id} className="card stack" style={{ marginTop: 0, gap: 8 }}>
              <div>
                <span className="eyebrow">{b.roaster || '—'}</span>
                <h3 style={{ marginTop: 2 }}>{b.name}</h3>
                <div className="faint">{[b.origin, b.process, t(b.roastLevel)].filter(Boolean).join(' · ')}</div>
              </div>
              {r && (
                <div>
                  <span className={'pill ' + (r.state === 'peak' ? 'good' : r.state === 'resting' ? 'water' : r.state === 'fading' ? 'warn' : 'bad')}>
                    {t(`rest_${r.state}`)} · {t('daysSince', { n: r.days })}
                  </span>
                  <p className="faint" style={{ margin: '6px 0 0' }}>{t(`restHint_${r.state}`)}</p>
                </div>
              )}
              <div className="row faint" style={{ gap: 12, fontSize: '.875rem' }}>
                {b.roastDate && <span>{t('roastDate')}: {fmtDate(b.roastDate, lang)}</span>}
                {cpc != null && <span>{t('costPerCup', { c: fmtSar(cpc, lang) })}</span>}
                <span>{t('brews', { n })}</span>
              </div>
              {rec && (
                <div className="faint" style={{ fontSize: '.875rem' }}>
                  {rec.roaster ? t('roasterRecipe') : t('suggestedRecipe')}: <b><bdi>{tr(rec.name)}</bdi></b> · {rec.dose} {t('g')} · 1:{Math.round((rec.water / rec.dose) * 10) / 10}{rec.ice ? ` · ${t('iced')}` : ''} · {rec.tempC}°
                </div>
              )}
              {b.notes && <p style={{ margin: 0 }}>{b.notes}</p>}
              <div className="row" style={{ marginTop: 'auto' }}>
                <button className="btn" onClick={() => {
                  actions.setup({ beanId: b.id, roast: b.roastLevel });
                  if (rec) actions.setup({ recipeId: rec.id, dose: rec.dose, ratio: Math.round((rec.water / rec.dose) * 10) / 10, tempC: rec.tempC, grind: rec.grind });
                  go('brew');
                }}>{t('brewNow')}</button>
                <button className="iconbtn" aria-label={t('editBean')} onClick={() => setEdit(b)}><Icon name="edit" size={20} /></button>
                <button className="btn ghost" onClick={() => actions.saveBean({ ...b, archived: !b.archived })}>{b.archived ? t('restore') : t('markFinished')}</button>
              </div>
            </article>
          );
        })}
      </div>
      {edit && <BeanEditor bean={edit} onClose={() => setEdit(null)} isNew={!beans.some((b) => b.id === edit.id)} />}
    </>
  );
}

export function BeanEditor({ bean, onClose, isNew }: { bean: Bean; onClose: () => void; isNew: boolean }) {
  const { t, tr } = useI18n();
  const beans = useStore((s) => s.beans);
  const custom = useStore((s) => s.recipes);
  const [b, setB] = useState<Bean>(bean);
  const set = (p: Partial<Bean>) => setB((x) => ({ ...x, ...p }));
  // Roaster suggestions come only from what the user has typed before.
  const roasters = [...new Set(beans.map((x) => x.roaster.trim()).filter(Boolean))].sort();
  const origins = [...new Set([...ORIGINS.map((o) => tr(o.name)), ...beans.map((x) => x.origin).filter(Boolean)])];
  const processes = [...new Set([...PROCESSES.map((p) => tr(p.name)), ...beans.map((x) => x.process).filter(Boolean)])];
  const num = (v: string) => (v === '' ? undefined : Math.max(0, +v));

  return (
    <Sheet title={isNew ? t('addBean') : t('editBean')} onClose={onClose}>
      <form className="stack" onSubmit={(e) => { e.preventDefault(); if (!b.name.trim()) return; actions.saveBean({ ...b, name: b.name.trim(), roaster: b.roaster.trim() }); toast(t('saved')); onClose(); }}>
        <div className="field">
          <label htmlFor="bn">{t('beanName')}</label>
          <input id="bn" className="input" required value={b.name} placeholder={t('beanNamePh')} onChange={(e) => set({ name: e.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="br">{t('roaster')}</label>
          <input id="br" className="input" list="roasters" autoComplete="off" value={b.roaster} onChange={(e) => set({ roaster: e.target.value })} />
          <datalist id="roasters">{roasters.map((r) => <option key={r} value={r} />)}</datalist>
        </div>
        <div className="grid2" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <div className="field">
            <label htmlFor="bo">{t('origin')}</label>
            <input id="bo" className="input" list="origins" value={b.origin} onChange={(e) => set({ origin: e.target.value })} />
            <datalist id="origins">{origins.map((r) => <option key={r} value={r} />)}</datalist>
          </div>
          <div className="field">
            <label htmlFor="bp">{t('process')}</label>
            <input id="bp" className="input" list="processes" value={b.process} onChange={(e) => set({ process: e.target.value })} />
            <datalist id="processes">{processes.map((r) => <option key={r} value={r} />)}</datalist>
          </div>
        </div>
        <div className="field">
          <span className="label">{t('roastLevel')}</span>
          <Seg full label={t('roastLevel')} value={b.roastLevel} onChange={(v) => set({ roastLevel: v })} options={[{ v: 'light', l: t('light') }, { v: 'medium', l: t('medium') }, { v: 'dark', l: t('dark') }]} />
        </div>
        <div className="field">
            <label htmlFor="bd">{t('roastDate')}</label>
            <input id="bd" type="date" className="input" value={b.roastDate ?? ''} max={todayISO()} onChange={(e) => set({ roastDate: e.target.value || undefined })} />
          </div>
        <div className="grid2" style={{ gridTemplateColumns: '1fr 1fr', alignItems: 'end' }}>
          <div className="field">
            <label htmlFor="bpr">{t('price')}</label>
            <input id="bpr" className="input num" inputMode="decimal" type="number" min="0" step="0.5" value={b.priceSar ?? ''} onChange={(e) => set({ priceSar: num(e.target.value) })} />
          </div>
          <div className="field">
            <label htmlFor="bw">{t('bagWeight')}</label>
            <input id="bw" className="input num" inputMode="numeric" type="number" min="0" value={b.weightG ?? ''} onChange={(e) => set({ weightG: num(e.target.value) })} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="brec">{t('suggestedRecipe')}</label>
          <select id="brec" className="input" value={b.recipeId ?? ''} onChange={(e) => set({ recipeId: e.target.value || undefined })}>
            <option value="">{t('noRecipe')}</option>
            {allRecipes(custom).map((r) => <option key={r.id} value={r.id}>{tr(r.name)}{r.builtin || r.roaster ? ` · ${r.author}` : ''}</option>)}
          </select>
          {!b.recipeId && <span className="faint" style={{ fontSize: '.875rem' }}>{t('pickFromRoasters')}</span>}
        </div>
        <div className="field">
          <label htmlFor="bnotes">{t('notes')}</label>
          <textarea id="bnotes" className="input" rows={3} value={b.notes} onChange={(e) => set({ notes: e.target.value })} />
        </div>
        <div className="row">
          <button type="submit" className="btn primary" style={{ flex: 1 }}>{t('saveBtn')}</button>
          {!isNew && (
            <button type="button" className="btn danger" onClick={() => { if (confirm(t('confirmDelete'))) { actions.deleteBean(b.id); onClose(); } }}>
              <Icon name="trash" size={18} /> {t('delete')}
            </button>
          )}
        </div>
      </form>
    </Sheet>
  );
}
