import { useState } from 'react';
import { go } from '../App';
import { Icon, Sheet, SourceLinks, Stepper } from '../components/ui';
import { BUILTIN_RECIPES, GRIND, kasuyaSteps } from '../data/recipes';
import { fmtTime, parseTime, round1 } from '../lib/brew';
import { useI18n } from '../lib/i18n';
import { actions, uid, useStore } from '../lib/store';
import type { Recipe, Step, StepKind } from '../lib/types';
import { selectRecipe } from './BrewPage';

export default function RecipesPage({ arg }: { arg: string }) {
  const { t } = useI18n();
  const custom = useStore((s) => s.recipes);
  const [editing, setEditing] = useState<Recipe | null>(null);

  const blank = (): Recipe => ({
    id: 'c-' + uid(), builtin: false, name: { en: '', ar: '' }, author: '', goodFor: { en: '', ar: '' }, description: { en: '', ar: '' },
    dose: 20, water: 320, tempC: 94, grind: 2, targetTime: 210,
    steps: [
      { at: 0, kind: 'bloom', to: 50, until: 10, text: { en: '', ar: '' } },
      { at: 45, kind: 'pour', to: 320, until: 90, text: { en: '', ar: '' } },
      { at: 100, kind: 'drawdown', text: { en: '', ar: '' } },
    ],
  });

  const copyOf = (r: Recipe): Recipe => ({
    ...r,
    id: 'c-' + uid(),
    builtin: false,
    variant: undefined,
    name: { en: r.name.en + ' (copy)', ar: r.name.ar + ' (نسخة)' },
    steps: (r.variant === 'kasuya' ? kasuyaSteps({ balance: 'standard', strength: 3 }) : r.steps).map((s) => ({ ...s, to: s.to != null ? Math.round(s.to) : undefined })),
  });

  return (
    <>
      <div className="page-head">
        <h1>{t('recipesTitle')}</h1>
        <p className="muted">{t('recipesIntro')}</p>
      </div>
      <a href="#/library/roasters" className="card roaster-link">
        <span>
          <b>{t('roasterRecipes')}</b>
          <span className="faint">{t('roasterRecipesSub')}</span>
        </span>
        <span className="arrow" aria-hidden="true">→</span>
      </a>
      <div className="grid3">
        {BUILTIN_RECIPES.map((r) => <RecipeCard key={r.id} r={r} open={arg === r.id} onCopy={() => setEditing(copyOf(r))} />)}
      </div>
      <section className="section">
        <div className="row between">
          <h2>{t('myRecipes')}</h2>
          <button className="btn" onClick={() => setEditing(blank())}><Icon name="plus" size={18} /> {t('newRecipe')}</button>
        </div>
        <div className="grid3" style={{ marginTop: 12 }}>
          {custom.map((r) => (
            <RecipeCard key={r.id} r={r} onCopy={() => setEditing(copyOf(r))} onEdit={() => setEditing(r)} onDelete={() => confirm(t('confirmDelete')) && actions.deleteRecipe(r.id)} />
          ))}
        </div>
      </section>
      {editing && <Editor initial={editing} onClose={() => setEditing(null)} />}
    </>
  );
}

function RecipeCard({ r, onCopy, onEdit, onDelete, open }: { r: Recipe; onCopy: () => void; onEdit?: () => void; onDelete?: () => void; open?: boolean }) {
  const { t, tr } = useI18n();
  const steps = r.variant === 'kasuya' ? kasuyaSteps({ balance: 'standard', strength: 3 }) : r.steps;
  return (
    <article className="card stack" style={{ gap: 10 }} id={r.id}>
      <div>
        <span className="eyebrow">{r.builtin || r.roaster ? r.author : t('custom')}</span>
        <h2 style={{ marginTop: 2 }}>{tr(r.name) || '—'}</h2>
      </div>
      <div className="row" style={{ gap: 6 }}>
        <span className="pill num">{r.dose} {t('g')} : {r.water - (r.ice ?? 0)} {t('g')}</span>
        {r.ice ? <span className="pill water num">+ {t('iceAmt', { n: r.ice })}</span> : null}
        <span className="pill num">1:{round1(r.water / r.dose)}</span>
        <span className="pill num">{r.tempC}°C</span>
        <span className="pill">{tr(GRIND[r.grind].name)}</span>
        <span className="pill water num">{fmtTime(r.targetTime)}</span>
      </div>
      {tr(r.goodFor) && <p style={{ margin: 0 }}><b>{t('goodFor')}:</b> {tr(r.goodFor)}</p>}
      {tr(r.description) && <p className="muted" style={{ margin: 0 }}>{tr(r.description)}</p>}
      <details open={open}>
        <summary style={{ cursor: 'pointer', fontWeight: 600, minHeight: 32 }}>{t('steps')}</summary>
        <ol className="steplist" style={{ marginTop: 6 }}>
          {steps.map((s, i) => (
            <li key={i} style={{ gridTemplateColumns: '48px 1fr auto' }}>
              <span className="tm num">{fmtTime(s.at)}</span>
              <span style={{ fontSize: '.9375rem' }}>{tr(s.text) || t(`kind_${s.kind}`)}</span>
              <span className="g num">{s.to != null ? `${Math.round(s.to)} ${t('g')}` : ''}</span>
            </li>
          ))}
        </ol>
        {r.notes?.map((n, i) => <p key={i} className="faint" style={{ marginTop: 8 }}>• {tr(n)}</p>)}
        {r.tempNote && <p className="faint">• {tr(r.tempNote)}</p>}
      </details>
      <SourceLinks src={r.source} />
      <div className="row" style={{ marginTop: 'auto' }}>
        <button className="btn primary" onClick={() => { selectRecipe(r); go('brew'); }}>{t('useThis')}</button>
        <button className="btn ghost" onClick={onCopy}>{t('duplicate')}</button>
        {onEdit && <button className="iconbtn" onClick={onEdit} aria-label={t('edit')}><Icon name="edit" size={20} /></button>}
        {onDelete && <button className="iconbtn" onClick={onDelete} aria-label={t('delete')}><Icon name="trash" size={20} /></button>}
      </div>
    </article>
  );
}

const KINDS: StepKind[] = ['bloom', 'pour', 'swirl', 'stir', 'wait', 'drawdown', 'remove'];

function Editor({ initial, onClose }: { initial: Recipe; onClose: () => void }) {
  const { t, lang } = useI18n();
  const [r, setR] = useState<Recipe>(initial);
  const set = (p: Partial<Recipe>) => setR((x) => ({ ...x, ...p }));
  const setStep = (i: number, p: Partial<Step>) => setR((x) => ({ ...x, steps: x.steps.map((s, j) => (j === i ? { ...s, ...p } : s)) }));
  const name = r.name[lang] || r.name.en || r.name.ar;
  const valid = name.trim().length > 0 && r.steps.length > 0;

  const save = () => {
    const nm = { en: r.name.en || name, ar: r.name.ar || name };
    const steps = [...r.steps].sort((a, b) => a.at - b.at).map((s) => ({ ...s, text: { en: s.text.en || s.text.ar, ar: s.text.ar || s.text.en } }));
    const maxTo = Math.max(0, ...steps.map((s) => s.to ?? 0));
    actions.saveRecipe({ ...r, name: nm, steps, water: maxTo ? maxTo + (r.ice ?? 0) : r.water, goodFor: { en: r.goodFor.en || r.goodFor.ar, ar: r.goodFor.ar || r.goodFor.en } });
    onClose();
  };

  return (
    <Sheet title={name || t('newRecipe')} onClose={onClose}>
      <div className="stack">
        <div className="field">
          <label htmlFor="rn">{t('name')}</label>
          <input id="rn" className="input" value={name} onChange={(e) => set({ name: { ...r.name, [lang]: e.target.value } })} />
        </div>
        <div className="field">
          <label htmlFor="rg">{t('goodFor')}</label>
          <input id="rg" className="input" value={r.goodFor[lang]} onChange={(e) => set({ goodFor: { ...r.goodFor, [lang]: e.target.value } })} />
        </div>
        <div className="trio">
          <div><div className="lab">{t('dose')}</div><Stepper label={t('dose')} value={r.dose} step={0.5} min={5} max={100} digits={1} unit={t('g')} onChange={(n) => set({ dose: n })} /></div>
          <div><div className="lab">{t('temp')}</div><Stepper label={t('temp')} value={r.tempC} min={70} max={100} unit="°C" onChange={(n) => set({ tempC: n })} /></div>
          <div className="field"><div className="lab">{t('target')}</div><input className="input num" style={{ textAlign: 'center', minHeight: 56 }} defaultValue={fmtTime(r.targetTime)} aria-label={t('target')} onBlur={(e) => set({ targetTime: parseTime(e.target.value) })} /></div>
        </div>
        <div className="field">
          <label htmlFor="rgr">{t('grind')}</label>
          <select id="rgr" className="input" value={r.grind} onChange={(e) => set({ grind: +e.target.value })}>
            {GRIND.map((g, i) => <option key={i} value={i}>{g.name[lang]} · {g.like[lang]}</option>)}
          </select>
        </div>
        <div>
          <div className="label" style={{ marginBottom: 6 }}>{t('steps')}</div>
          <div className="stack" style={{ gap: 10 }}>
            {r.steps.map((s, i) => (
              <div key={i} className="inset step-edit">
                <div className="field" style={{ gridArea: 'at' }}><label className="faint" htmlFor={`sa${i}`}>{t('at')}</label><input id={`sa${i}`} className="input num" defaultValue={fmtTime(s.at)} onBlur={(e) => setStep(i, { at: parseTime(e.target.value) })} /></div>
                <div className="field" style={{ gridArea: 'kind' }}><label className="faint" htmlFor={`sk${i}`}>{t('kind')}</label>
                  <select id={`sk${i}`} className="input" value={s.kind} onChange={(e) => setStep(i, { kind: e.target.value as StepKind })}>
                    {KINDS.map((k) => <option key={k} value={k}>{t(`kind_${k}`)}</option>)}
                  </select>
                </div>
                <button className="iconbtn" style={{ gridArea: 'del' }} aria-label={t('remove')} onClick={() => setR((x) => ({ ...x, steps: x.steps.filter((_, j) => j !== i) }))}><Icon name="trash" size={18} /></button>
                <div className="field" style={{ gridArea: 'to' }}><label className="faint" htmlFor={`st${i}`}>{t('to')}</label><input id={`st${i}`} className="input num" inputMode="numeric" value={s.to ?? ''} onChange={(e) => setStep(i, { to: e.target.value === '' ? undefined : +e.target.value })} /></div>
                <div className="field" style={{ gridArea: 'txt' }}><label className="faint" htmlFor={`sx${i}`}>{t('instruction')}</label><input id={`sx${i}`} className="input" value={s.text[lang]} onChange={(e) => setStep(i, { text: { ...s.text, [lang]: e.target.value } })} /></div>
              </div>
            ))}
            <button className="btn" onClick={() => setR((x) => ({ ...x, steps: [...x.steps, { at: (x.steps.at(-1)?.at ?? 0) + 30, kind: 'pour', to: undefined, text: { en: '', ar: '' } }] }))}>
              <Icon name="plus" size={18} /> {t('addStep')}
            </button>
          </div>
        </div>
        <div className="row">
          <button className="btn primary" style={{ flex: 1 }} disabled={!valid} onClick={save}>{t('saveBtn')}</button>
          <button className="btn" onClick={onClose}>{t('cancel')}</button>
        </div>
      </div>
    </Sheet>
  );
}
