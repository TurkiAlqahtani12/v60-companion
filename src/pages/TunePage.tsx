import { useMemo, useState } from 'react';
import { go } from '../App';
import { useWidth } from '../lib/useWidth';
import { Chip } from '../components/ui';
import { GRIND } from '../data/recipes';
import { LEVERS, PROBLEMS } from '../data/tuning';
import { model, round1 } from '../lib/brew';
import { useI18n } from '../lib/i18n';
import { getState } from '../lib/store';

// Chart bounds (extraction yield % on x, strength TDS % on y)
const EY = [14, 26] as const;
const TDS = [0.9, 1.8] as const;
// Ideal box as drawn on the classic brewing control chart.
const BOX = { ey: [18, 22], tds: [1.15, 1.45] } as const;

export default function TunePage({ arg }: { arg: string }) {
  const { t, tr } = useI18n();
  const selected = useMemo(() => new Set(arg ? arg.split(',').filter(Boolean) : []), [arg]);
  const toggle = (id: string) => {
    const n = new Set(selected);
    if (n.has(id)) n.delete(id);
    else n.add(id);
    go('tune' + (n.size ? '/' + [...n].join(',') : ''));
  };

  return (
    <>
      <div className="page-head">
        <h1>{t('tuneTitle')}</h1>
        <p className="muted">{t('tuneIntro')}</p>
      </div>
      <div className="grid2">
        <section className="card stack" aria-labelledby="ww">
          <h2 id="ww">{t('whatsWrong')}</h2>
          <div className="chips">
            {PROBLEMS.map((p) => (
              <Chip key={p.id} on={selected.has(p.id)} onClick={() => toggle(p.id)}>{tr(p.label)}</Chip>
            ))}
          </div>
          {selected.size === 0 && <p className="faint" style={{ margin: 0 }}>{t('oneThing')}</p>}
          {PROBLEMS.filter((p) => selected.has(p.id)).map((p) => (
            <div key={p.id} className="inset" aria-live="polite">
              <h3>{tr(p.label)}</h3>
              <p className="muted" style={{ marginTop: 4 }}>{tr(p.diagnosis)}</p>
              <div className="label" style={{ marginTop: 8 }}>{t('whatChange')}</div>
              {p.fixes.map((f, i) => (
                <div key={i} className="fix">
                  <span className="pill lever">{i + 1}. {tr(LEVERS[f.lever])}</span>
                  <b>{tr(f.change)}</b>
                  <span className="why">{tr(f.why)}</span>
                </div>
              ))}
            </div>
          ))}
          {selected.size > 0 && <p className="faint" style={{ margin: 0 }}>{t('oneThing')}</p>}
        </section>
        <Explorer />
      </div>
    </>
  );
}

function Explorer() {
  const { t, tr } = useI18n();
  const s0 = getState().setup;
  const [grind, setGrind] = useState(s0.grind / (GRIND.length - 1));
  const [temp, setTemp] = useState(s0.tempC);
  const [ratio, setRatio] = useState(Math.min(19, Math.max(13, s0.ratio)));
  const [agit, setAgit] = useState(0.5);
  const m = model(grind, temp, ratio, agit);

  const W = 320, H = 240, P = 34;
  // The chart scales with the screen; size its text in chart units so it renders at 12 px or more.
  const [box, shown] = useWidth<SVGSVGElement>();
  const fs = (px: number) => (shown ? (px * W) / shown : px);
  const x = (ey: number) => P + ((ey - EY[0]) / (EY[1] - EY[0])) * (W - P - 10);
  const y = (tds: number) => H - P - ((tds - TDS[0]) / (TDS[1] - TDS[0])) * (H - P - 10);
  // The chart keeps a left-to-right axis in both languages, as Arabic science texts do.
  const flip = false;

  const verdicts: string[] = [];
  if (m.ey < BOX.ey[0]) verdicts.push(t('verdict_under'));
  if (m.ey > BOX.ey[1]) verdicts.push(t('verdict_over'));
  if (m.tds < BOX.tds[0]) verdicts.push(t('verdict_weak'));
  if (m.tds > BOX.tds[1]) verdicts.push(t('verdict_strong'));
  if (!verdicts.length) verdicts.push(t('verdict_ideal'));
  const ideal = verdicts.length === 1 && verdicts[0] === t('verdict_ideal');
  const gi = Math.round(grind * (GRIND.length - 1));

  return (
    <section className="card stack" aria-labelledby="ex">
      <h2 id="ex">{t('explorerTitle')}</h2>
      <p className="muted" style={{ margin: 0 }}>{t('explorerIntro')}</p>
      <svg ref={box} className="map" direction="ltr" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${t('extraction')} ${round1(m.ey)}%, ${t('strengthAxis')} ${round1(m.tds)}%. ${verdicts.join(' ')}`} style={flip ? { transform: 'scaleX(-1)' } : undefined}>
        {/* quadrants */}
        <rect x={P} y={10} width={W - P - 10} height={H - P - 10} fill="var(--surface-2)" rx="6" />
        <rect x={x(BOX.ey[0])} y={y(BOX.tds[1])} width={x(BOX.ey[1]) - x(BOX.ey[0])} height={y(BOX.tds[0]) - y(BOX.tds[1])} fill="var(--green-soft, rgba(63,106,69,.15))" stroke="var(--green)" strokeWidth="1.5" rx="4" />
        {/* grid ticks */}
        {[16, 18, 20, 22, 24].map((v) => (
          <g key={v}>
            <line x1={x(v)} x2={x(v)} y1={10} y2={H - P} stroke="var(--line)" strokeDasharray="2 4" />
            <text x={x(v)} y={H - P + 6 + fs(12)} fontSize={fs(12)} textAnchor="middle" fill="var(--ink-3)" transform={flip ? `translate(${2 * x(v)},0) scale(-1,1)` : undefined}>{v}%</text>
          </g>
        ))}
        {[1.0, 1.2, 1.4, 1.6].map((v) => (
          <g key={v}>
            <line x1={P} x2={W - 10} y1={y(v)} y2={y(v)} stroke="var(--line)" strokeDasharray="2 4" />
            <text x={P - 4} y={y(v) + 3} fontSize={fs(12)} textAnchor="end" fill="var(--ink-3)" transform={flip ? `translate(${2 * (P - 4)},0) scale(-1,1)` : undefined} style={flip ? { textAnchor: 'start' } : undefined}>{v.toFixed(1)}</text>
          </g>
        ))}
        {/* corner labels; the two side labels sit just above the ideal box so they never cross it */}
        <Lbl fs={fs(12)} x={P + 6} y={14 + fs(12)} flip={flip} anchor="start" fill="var(--ink-3)">{t('strongS')}</Lbl>
        <Lbl fs={fs(12)} x={P + 6} y={H - P - 6} flip={flip} anchor="start" fill="var(--ink-3)">{t('weakS')}</Lbl>
        <Lbl fs={fs(12)} x={P + 6} y={y(BOX.tds[1]) - 8} flip={flip} anchor="start" fill="var(--sour)">{t('under')}</Lbl>
        <Lbl fs={fs(12)} x={W - 14} y={y(BOX.tds[1]) - 8} flip={flip} anchor="end" fill="var(--bitter)">{t('over')}</Lbl>
        {/* the cup */}
        <circle cx={x(m.ey)} cy={y(m.tds)} r="14" fill="var(--accent)" opacity=".18" className="dot-halo" />
        <circle cx={x(m.ey)} cy={y(m.tds)} r="8" fill="var(--accent)" stroke="var(--surface)" strokeWidth="2" style={{ transition: 'cx .3s ease, cy .3s ease' }} />
      </svg>
      <div className="row between faint" dir="ltr" style={{ fontSize: '.8125rem', marginTop: -6 }}>
        <span>← {t('under')} · {t('extraction')} · {t('over')} →</span>
      </div>
      <div className={'inset'} role="status" style={{ borderInlineStart: `4px solid ${ideal ? 'var(--green)' : 'var(--accent)'}` }}>
        <b>{t('yourCup')}</b> <span className="num">{round1(m.ey)}% · TDS {m.tds.toFixed(2)}%</span>
        {verdicts.map((v) => <div key={v}>{v}</div>)}
      </div>
      <Dial label={t('grind')} value={grind} min={0} max={1} step={0.2} onChange={setGrind} ends={[t('coarser'), t('finer')]} show={tr(GRIND[gi].name)} />
      <Dial label={t('temp')} value={temp} min={85} max={100} step={1} onChange={setTemp} ends={['85°C', '100°C']} show={`${temp}°C`} />
      <Dial label={t('ratio')} value={ratio} min={13} max={19} step={0.5} onChange={setRatio} ends={['1:13', '1:19']} show={`1:${ratio}`} />
      <Dial label={t('agitation')} value={agit} min={0} max={1} step={0.25} onChange={setAgit} ends={[t('none'), t('lots')]} show={`${Math.round(agit * 100)}%`} />
      <p className="faint" style={{ margin: 0 }}>{t('modelNote')}</p>
    </section>
  );
}

function Lbl({ x, y, fs, flip, anchor, fill, children }: { x: number; y: number; fs: number; flip: boolean; anchor: 'start' | 'end'; fill: string; children: string }) {
  // When the whole chart is mirrored for RTL, un-mirror each label in place.
  return (
    <text x={x} y={y} fontSize={fs} fontWeight="600" fill={fill} textAnchor={flip ? (anchor === 'start' ? 'end' : 'start') : anchor} transform={flip ? `translate(${2 * x},0) scale(-1,1)` : undefined}>
      {children}
    </text>
  );
}

function Dial({ label, value, min, max, step, onChange, ends, show }: { label: string; value: number; min: number; max: number; step: number; onChange: (n: number) => void; ends: [string, string]; show: string }) {
  const id = 'd-' + label.replace(/\s/g, '');
  return (
    <div className="dial">
      <div className="row between">
        <label htmlFor={id} className="label">{label}</label>
        <span className="num" style={{ fontWeight: 600 }}>{show}</span>
      </div>
      {/* Left-to-right in both languages so the slider moves the same way as the dot on the chart. */}
      <div dir="ltr" className="dial">
        <input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={show} onChange={(e) => onChange(+e.target.value)} />
        <div className="ends"><span>{ends[0]}</span><span>{ends[1]}</span></div>
      </div>
    </div>
  );
}
