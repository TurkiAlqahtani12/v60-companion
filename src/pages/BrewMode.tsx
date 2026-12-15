import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { go } from '../App';
import { Chip, Icon, Rating, toast } from '../components/ui';
import { GRIND, PREP, PREP_ICE, PREP_TARE_ICE } from '../data/recipes';
import { PROBLEMS, suggestProblems } from '../data/tuning';
import { findRecipe, fmtTime, iceOf, round1, scaledSteps, waterOf } from '../lib/brew';
import { buzz, chime, keepAwake, tick, unlockAudio } from '../lib/cues';
import { useI18n } from '../lib/i18n';
import { actions, getState, uid, useStore } from '../lib/store';
import type { Step } from '../lib/types';

type Phase = 'prep' | 'run' | 'done';
export const TASTE_TAGS = ['sweet', 'fruity', 'floral', 'chocolatey', 'nutty', 'juicy', 'clean', 'sour', 'bitter', 'watery', 'harsh', 'flat'] as const;

/** Where the scale should read at time `t`. */
export function expectedScale(steps: Step[], t: number) {
  let prev = 0;
  for (let i = 0; i < steps.length; i++) {
    const s = steps[i];
    if (s.to == null) continue;
    if (t < s.at) return prev;
    const nextAt = steps.slice(i + 1).find((x) => x.at > s.at)?.at ?? s.at + 30;
    const end = s.until ?? Math.min(s.at + 45, nextAt);
    if (t >= end) {
      prev = s.to;
      continue;
    }
    return prev + ((s.to - prev) * (t - s.at)) / Math.max(1, end - s.at);
  }
  return prev;
}

export default function BrewMode() {
  const { t, tr, lang, dir } = useI18n();
  const setup = useStore((s) => s.setup);
  const custom = useStore((s) => s.recipes);
  const settings = useStore((s) => s.settings);
  const r = findRecipe(setup.recipeId, custom);
  const steps = useMemo(() => scaledSteps(r, setup), [r, setup]);
  const water = waterOf(setup);
  const ice = iceOf(r, setup);
  const hot = water - ice; // what the scale reads at the end (it is tared with the ice on it)
  // Iced: ice goes in after the filter rinse (or the rinse water melts it), and the tare includes the ice.
  const iceStep = { en: PREP_ICE.en.replace('{i}', String(ice)), ar: PREP_ICE.ar.replace('{i}', String(ice)) };
  const prepItems = ice ? [PREP[0], PREP[1], iceStep, PREP[2], PREP_TARE_ICE] : PREP;

  const [phase, setPhase] = useState<Phase>('prep');
  const [checked, setChecked] = useState<boolean[]>(() => [...PREP, PREP_ICE].map(() => false));
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [awake, setAwake] = useState(false);
  const startRef = useRef(0); // performance.now() at virtual t=0
  const pausedAt = useRef<number | null>(null);
  const lastCue = useRef('');
  const finalTime = useRef(0);

  const idx = Math.max(0, steps.reduce((a, s, i) => (s.at <= elapsed ? i : a), 0));
  const cur = steps[idx];
  const next = steps[idx + 1];
  const end = r.targetTime;
  const countdown = next ? next.at - elapsed : end - elapsed;
  const scaleNow = Math.round(expectedScale(steps, elapsed));

  // clock
  useEffect(() => {
    if (!running) return;
    let raf = 0;
    const loop = () => {
      setElapsed((performance.now() - startRef.current) / 1000);
      raf = requestAnimationFrame(loop);
    };
    const iv = window.setInterval(() => setElapsed((performance.now() - startRef.current) / 1000), 250); // keeps ticking when rAF is throttled
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(iv);
    };
  }, [running]);

  // cues
  useEffect(() => {
    if (!running) return;
    const muted = getState().settings.muted;
    const vib = getState().settings.vibrate;
    const keyNow = `s${idx}`;
    if (lastCue.current !== keyNow && elapsed - cur.at < 1 && idx > 0) {
      lastCue.current = keyNow;
      if (!muted) chime();
      if (vib) buzz([120]);
    }
    const target = next ? next.at : end;
    const pre = `p${idx}-${next ? 'n' : 'e'}`;
    if (countdown <= 3 && countdown > 2 && lastCue.current !== pre && lastCue.current !== `done`) {
      lastCue.current = pre;
      if (!muted) tick();
      if (vib) buzz(40);
    }
    if (!next && elapsed >= target && lastCue.current !== 'done') {
      lastCue.current = 'done';
      if (!muted) chime();
      if (vib) buzz([120, 80, 120]);
    }
  }, [elapsed, running, idx, cur.at, next, end, countdown]);

  // wake lock
  useEffect(() => {
    if (phase !== 'run') return;
    let alive = true;
    const req = async () => alive && setAwake(await keepAwake(true));
    void req();
    const vis = () => document.visibilityState === 'visible' && void req();
    document.addEventListener('visibilitychange', vis);
    return () => {
      alive = false;
      document.removeEventListener('visibilitychange', vis);
      void keepAwake(false);
    };
  }, [phase]);

  const start = useCallback(() => {
    unlockAudio();
    startRef.current = performance.now();
    pausedAt.current = null;
    lastCue.current = 's0';
    setElapsed(0);
    setPhase('run');
    setRunning(true);
    if (!getState().settings.muted) chime();
    if (getState().settings.vibrate) buzz(120);
  }, []);

  const toggle = useCallback(() => {
    if (phase !== 'run') return;
    if (running) {
      pausedAt.current = performance.now();
      setRunning(false);
    } else {
      if (pausedAt.current != null) startRef.current += performance.now() - pausedAt.current;
      pausedAt.current = null;
      setRunning(true);
    }
  }, [phase, running]);

  const jump = useCallback((sec: number) => {
    const now = performance.now();
    startRef.current = now - sec * 1000;
    if (pausedAt.current != null) pausedAt.current = now;
    lastCue.current = '';
    setElapsed(sec);
  }, []);

  const nextStep = useCallback(() => (next ? jump(next.at) : undefined), [next, jump]);
  const prevStep = useCallback(() => {
    const target = elapsed - cur.at > 2 || idx === 0 ? cur.at : steps[idx - 1].at;
    jump(target);
  }, [elapsed, cur.at, idx, steps, jump]);

  const restart = () => {
    setRunning(false);
    setPhase('prep');
    setElapsed(0);
    lastCue.current = '';
  };

  const finish = () => {
    finalTime.current = Math.round(elapsed);
    setRunning(false);
    setPhase('done');
  };

  // keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input,textarea,select')) return;
      if (e.code === 'Space' && phase === 'run') { e.preventDefault(); toggle(); }
      const fwd = lang === 'ar' ? 'ArrowLeft' : 'ArrowRight';
      const back = lang === 'ar' ? 'ArrowRight' : 'ArrowLeft';
      if (phase === 'run' && e.key === fwd) nextStep();
      if (phase === 'run' && e.key === back) prevStep();
      if (e.key === 'Escape') exit();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  function exit() {
    if (phase === 'run' && elapsed > 5 && !confirm(t('exit') + '?')) return;
    go('brew');
  }

  // After the last pour the bed drains: lower the water level towards the target time.
  const lastPourIdx = steps.reduce((k, s, i) => (s.to != null ? i : k), -1);
  const pourEnd = lastPourIdx < 0 ? 0 : steps[lastPourIdx].until ?? steps[lastPourIdx + 1]?.at ?? steps[lastPourIdx].at;
  const drained = elapsed > pourEnd ? Math.min(1, (elapsed - pourEnd) / Math.max(1, end - pourEnd)) : 0;
  const fill = Math.min(1, scaleNow / hot) * (1 - 0.9 * drained);
  const over = elapsed >= end && !next;

  return (
    <div className="brew" role="region" aria-label={tr(r.name)}>
      <div className="brew-top">
        <button className="iconbtn" onClick={exit} aria-label={t('exit')}><Icon name="close" /></button>
        <span className="title">{tr(r.name)} · <span className="num">{round1(setup.dose)} {t('g')} {dir === 'rtl' ? '←' : '→'} {hot} {t('g')}{ice ? ` + ${t('iceAmt', { n: ice })}` : ''}</span></span>
        <button className="iconbtn" onClick={() => actions.settings({ muted: !settings.muted })} aria-label={settings.muted ? t('unmute') : t('mute')} aria-pressed={!settings.muted}>
          <Icon name={settings.muted ? 'mute' : 'sound'} />
        </button>
      </div>

      {phase === 'prep' && (
        <div className="brew-body" style={{ gridTemplateColumns: '1fr' }}>
          <div className="prep stack">
            <h1 style={{ textAlign: 'center' }}>{t('prepTitle')}</h1>
            <div className="row" style={{ justifyContent: 'center' }}>
              <span className="pill num">{t('heatTo', { t: setup.tempC })}</span>
              <span className="pill">{t('weighOut', { d: round1(setup.dose), g: tr(GRIND[setup.grind].name) })}</span>
            </div>
            <ol>
              {prepItems.map((p, i) => (
                <li key={i}>
                  <label>
                    <input type="checkbox" checked={checked[i]} onChange={() => setChecked((c) => c.map((x, j) => (j === i ? !x : x)))} />
                    <span>{tr(p)}</span>
                  </label>
                </li>
              ))}
            </ol>
            <button className="btn primary big block" onClick={start} autoFocus>
              <Icon name="play" /> {t('start')}
            </button>
            <p className="faint" style={{ textAlign: 'center' }}>{tr(r.targetNote)}</p>
          </div>
        </div>
      )}

      {phase === 'run' && (
        <>
          <div className="brew-body">
            <Cone fill={fill} marks={steps.filter((s) => s.to != null).map((s) => s.to! / hot)} label={`${scaleNow} ${t('g')}`} />
            <div className="brew-info">
              <div className="clock" aria-label={fmtTime(elapsed)}>{fmtTime(elapsed)}</div>
              <span className="kindtag">{t(`kind_${cur.kind}`)} · {t('stepOf', { i: idx + 1, n: steps.length })}</span>
              {cur.to != null ? (
                <div>
                  <div className="faint">{t('pourTo')}</div>
                  <div className="target">{cur.to}<span style={{ fontSize: '.4em', color: 'var(--ink-3)', marginInlineStart: 6 }}>{t('g')}</span></div>
                </div>
              ) : null}
              <p className="instr" aria-live="polite">{tr(cur.text)}</p>
              <div className="nextline">
                {next ? (
                  <>
                    <span>{t('nextIn')}</span>
                    <span className={'countdown' + (countdown <= 5 ? ' soon' : '')}>{fmtTime(Math.ceil(countdown))}</span>
                    <span>· {t(`kind_${next.kind}`)}{next.to != null ? <> <span className="num">{dir === 'rtl' ? '←' : '→'} {next.to} {t('g')}</span></> : null}</span>
                  </>
                ) : over ? (
                  <b style={{ color: 'var(--green)' }}>{t('drawdownDone')}</b>
                ) : (
                  <>
                    <span>{t('finishBy', { t: fmtTime(end) })}</span>
                    <span className={'countdown' + (countdown <= 5 ? ' soon' : '')}>{fmtTime(Math.ceil(countdown))}</span>
                  </>
                )}
              </div>
              <div className="mini-steps" aria-hidden>
                {steps.map((_, i) => <i key={i} className={i < idx ? 'done' : i === idx ? 'now' : ''} />)}
              </div>
            </div>
          </div>
          <div className="progress" aria-hidden><i style={{ width: `${Math.min(100, (elapsed / end) * 100)}%` }} /></div>
          <div className="controls">
            <button className="iconbtn" onClick={prevStep} aria-label={t('prev')}><Icon name="prev" size={28} className="flip-rtl" /></button>
            {next || !over ? (
              <button className="btn primary" onClick={toggle} aria-label={running ? t('pause') : t('resume')}>
                <Icon name={running ? 'pause' : 'play'} size={28} /> {running ? t('pause') : t('resume')}
              </button>
            ) : (
              <button className="btn primary" onClick={finish}><Icon name="check" size={28} /> {t('done')}</button>
            )}
            {next ? (
              <button className="iconbtn" onClick={nextStep} aria-label={t('next')}><Icon name="next" size={28} className="flip-rtl" /></button>
            ) : (
              <button className="iconbtn" onClick={finish} aria-label={t('done')}><Icon name="check" size={28} /></button>
            )}
          </div>
          <div className="row" style={{ justifyContent: 'center', marginTop: 10 }}>
            <button className="btn ghost" onClick={restart}><Icon name="restart" size={18} /> {t('restart')}</button>
            {awake && <span className="faint">· {t('awake')}</span>}
          </div>
        </>
      )}

      {phase === 'done' && <Done seconds={finalTime.current} onAgain={restart} />}
    </div>
  );
}

function Cone({ fill, marks, label }: { fill: number; marks: number[]; label: string }) {
  // V60 cone: top 20..180 at y=20, tip at (100, 200)
  const top = 30, bot = 196, h = bot - top;
  const level = bot - h * Math.sqrt(Math.max(0, fill)); // a cone fills fast at the tip, slow at the top
  return (
    <svg className="cone" viewBox="0 0 200 250" role="img" aria-label={label}>
      <defs>
        <clipPath id="coneClip"><path d="M22 30 H178 L112 190 Q100 204 88 190 Z" /></clipPath>
        <linearGradient id="wg" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="var(--water)" stopOpacity=".75" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity=".9" />
        </linearGradient>
      </defs>
      <g clipPath="url(#coneClip)">
        <rect x="0" y="0" width="200" height="250" fill="var(--surface-2)" />
        <g style={{ transition: 'transform .6s cubic-bezier(.2,.7,.2,1)', transform: `translateY(${level - top}px)` }}>
          <path className="wave" d={`M-20 ${top} q 25 -6 50 0 t 50 0 t 50 0 t 50 0 t 50 0 V 260 H -20 Z`} fill="url(#wg)" />
        </g>
      </g>
      {marks.map((m, i) => {
        const y = bot - h * Math.sqrt(Math.min(1, m));
        return <line key={i} x1="182" x2="194" y1={y} y2={y} stroke="var(--ink-3)" strokeWidth="2" strokeLinecap="round" />;
      })}
      <path d="M22 30 H178 L112 190 Q100 204 88 190 Z" fill="none" stroke="var(--ink-2)" strokeWidth="3" strokeLinejoin="round" />
      <path d="M12 30 H188" stroke="var(--ink-2)" strokeWidth="5" strokeLinecap="round" />
      <rect x="60" y="214" width="80" height="26" rx="8" fill="var(--surface)" stroke="var(--line)" />
      <text x="100" y="232" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--ink)" style={{ fontFamily: 'var(--font-num)', direction: 'ltr' }}>{label}</text>
    </svg>
  );
}

function Done({ seconds, onAgain }: { seconds: number; onAgain: () => void }) {
  const { t, tr } = useI18n();
  const setup = useStore((s) => s.setup);
  const custom = useStore((s) => s.recipes);
  const r = findRecipe(setup.recipeId, custom);
  const [rating, setRating] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [saved, setSaved] = useState(false);
  const problems = saved ? suggestProblems(rating, tags) : [];

  const save = () => {
    actions.saveBrew({
      id: uid(),
      date: new Date().toISOString(),
      recipeId: r.id,
      recipeName: tr(r.name),
      beanId: setup.beanId,
      dose: setup.dose,
      water: waterOf(setup),
      ratio: setup.ratio,
      grind: setup.grind,
      grindNote: setup.grindNote,
      tempC: setup.tempC,
      roast: setup.roast,
      waterName: setup.waterName,
      totalTime: seconds,
      rating: rating || undefined,
      tags,
      notes,
      kasuya: r.variant === 'kasuya' ? setup.kasuya : undefined,
      ice: iceOf(r, setup) || undefined,
    });
    setSaved(true);
    toast(t('saved'));
  };

  return (
    <div className="brew-body" style={{ gridTemplateColumns: '1fr' }}>
      <div className="prep stack">
        <div style={{ textAlign: 'center' }}>
          <h1>{t('doneTitle')}</h1>
          <p className="muted">{t('totalTime')}: <b className="num">{fmtTime(seconds)}</b> · {t('target')}: <span className="num">{fmtTime(r.targetTime)}</span></p>
        </div>
        {!saved ? (
          <div className="card stack">
            <h2>{t('rateTitle')}</h2>
            <Rating value={rating} onChange={setRating} />
            <div>
              <div className="label" style={{ marginBottom: 8 }}>{t('tasteTags')}</div>
              <div className="chips">
                {TASTE_TAGS.map((k) => (
                  <Chip key={k} on={tags.includes(k)} onClick={() => setTags((x) => (x.includes(k) ? x.filter((y) => y !== k) : [...x, k]))}>{t(`tag_${k}`)}</Chip>
                ))}
              </div>
            </div>
            <div className="field">
              <label htmlFor="bn">{t('notes')}</label>
              <textarea id="bn" className="input" value={notes} placeholder={t('notesPh')} onChange={(e) => setNotes(e.target.value)} />
            </div>
            <div className="row">
              <button className="btn primary big" style={{ flex: 1 }} onClick={save}><Icon name="check" /> {t('save')}</button>
              <button className="btn" onClick={() => go('brew')}>{t('discard')}</button>
            </div>
          </div>
        ) : (
          <div className="stack">
            {problems.length > 0 && (
              <div className="card stack">
                <h2>{t('improveTitle')}</h2>
                {problems.map((id) => {
                  const p = PROBLEMS.find((x) => x.id === id)!;
                  return (
                    <div key={id}>
                      <h3>{tr(p.label)}</h3>
                      <p className="muted" style={{ fontSize: '.95rem' }}>{tr(p.diagnosis)}</p>
                      <p style={{ margin: 0 }}><b>→ {tr(p.fixes[0].change)}</b> <span className="muted">{tr(p.fixes[0].why)}</span></p>
                    </div>
                  );
                })}
                <a className="btn" href={`#/tune/${problems.join(',')}`}>{t('tuneTitle')} →</a>
              </div>
            )}
            <div className="row">
              <button className="btn primary" style={{ flex: 1 }} onClick={() => go('journal')}>{t('navJournal')}</button>
              <button className="btn" onClick={onAgain}><Icon name="restart" size={18} /> {t('restart')}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
