import { useState, type KeyboardEvent, type ReactNode } from 'react';
import { useI18n } from '../lib/i18n';
import { useWidth } from '../lib/useWidth';

/*
 * Small hand-drawn charts for the journal. One series each, in the accent colour, so no legend.
 * Marks: columns ≤ 24 px with a 4 px rounded top, 2 px lines, 8 px dots with a 2 px surface ring,
 * hairline gridlines. Text is real 12 px text in ink colours, never the mark colour.
 * Every value is also in the chart's table view; the tooltip (hover, tap, or arrow keys) only adds convenience.
 * Time runs left to right in both languages, like the numbers on it.
 */

export interface Point {
  /** short axis label, or '' for none */
  tick: string;
  /** tooltip heading */
  title: string;
  v: number;
  /** tooltip / table value, formatted */
  text: string;
  /** optional second tooltip line */
  note?: string;
}

/** 0 .. a clean top value, with 3–4 whole-number steps. */
function niceScale(max: number) {
  if (max <= 0) return { top: 1, ticks: [0, 1] };
  const raw = max / 3;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw && (s >= 1 || max < 3)) ?? mag * 10;
  const top = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let v = 0; v <= top + 1e-9; v += step) ticks.push(+v.toFixed(2));
  return { top, ticks };
}

/** Arrow keys move the highlighted point; Escape hides it. */
function useCursor(n: number) {
  const [i, setI] = useState<number | null>(null);
  const onKeyDown = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1, Home: -n, End: n }[e.key];
    if (e.key === 'Escape') return setI(null);
    if (step == null) return;
    e.preventDefault();
    setI((c) => Math.max(0, Math.min(n - 1, (c ?? (step > 0 ? -1 : n)) + step)));
  };
  return { i, setI, onKeyDown };
}

function Tip({ x, y, w, p }: { x: number; y: number; w: number; p: Point }) {
  // keep the box inside the chart
  const left = Math.max(70, Math.min(w - 70, x));
  return (
    <div className="ctip" style={{ left, top: y }} role="status" aria-live="polite">
      <b className="num">{p.text}</b>
      <span>{p.title}</span>
      {p.note && <span className="faint">{p.note}</span>}
    </div>
  );
}

export function ChartCard({ title, sub, rows, cols, children }: { title: string; sub?: ReactNode; rows: Point[]; cols: [string, string]; children: ReactNode }) {
  const { t } = useI18n();
  return (
    <section className="card chart-card">
      <div>
        <h3>{title}</h3>
        {sub && <p className="faint" style={{ margin: '2px 0 0' }}>{sub}</p>}
      </div>
      {children}
      <details>
        <summary className="faint">{t('showTable')}</summary>
        <table className="ctable">
          <thead><tr><th scope="col">{cols[0]}</th><th scope="col">{cols[1]}</th></tr></thead>
          <tbody>
            {rows.map((r, k) => (
              <tr key={k}><th scope="row">{r.title}</th><td className="num">{r.text}{r.note ? <span className="faint"> · {r.note}</span> : null}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}

const H = 168, TOP = 22, BOTTOM = 26, LEFT = 30, RIGHT = 8;

/** Columns along time: brews per week, money per month. The newest column carries its value. */
export function Columns({ data, label }: { data: Point[]; label: string }) {
  const [ref, w] = useWidth<HTMLDivElement>();
  const cur = useCursor(data.length);
  const { top, ticks } = niceScale(Math.max(...data.map((d) => d.v)));
  const plotW = Math.max(0, w - LEFT - RIGHT), plotH = H - TOP - BOTTOM;
  const band = plotW / Math.max(1, data.length);
  // never fill the slot: at most 24 px and 60 % of the band, the rest is air
  const bw = Math.min(24, Math.max(4, band * 0.6));
  const x = (k: number) => LEFT + band * k + band / 2;
  const y = (v: number) => TOP + plotH - (v / top) * plotH;
  const col = (k: number) => {
    const v = data[k].v;
    if (v <= 0) return '';
    const x0 = x(k) - bw / 2, y0 = y(v), h = TOP + plotH - y0, r = Math.min(4, h, bw / 2);
    // square at the baseline, 4 px rounded at the data end
    return `M${x0},${TOP + plotH} V${y0 + r} Q${x0},${y0} ${x0 + r},${y0} H${x0 + bw - r} Q${x0 + bw},${y0} ${x0 + bw},${y0 + r} V${TOP + plotH} Z`;
  };
  const last = data.length - 1;
  return (
    <div ref={ref} className="chart-wrap" onPointerLeave={(e) => e.pointerType === 'mouse' && cur.setI(null)}>
      {w > 0 && (
        <svg width={w} height={H} role="img" aria-label={label} tabIndex={0} onKeyDown={cur.onKeyDown} onBlur={() => cur.setI(null)} direction="ltr">
          {ticks.map((v) => (
            <g key={v}>
              <line x1={LEFT} x2={w - RIGHT} y1={y(v)} y2={y(v)} className="grid" />
              <text x={LEFT - 6} y={y(v) + 4} textAnchor="end" className="axis">{v}</text>
            </g>
          ))}
          {data.map((d, k) => (
            <g key={k}>
              <path d={col(k)} className={'mark' + (cur.i === k ? ' on' : '')} />
              {d.tick && <text x={x(k)} y={H - 8} textAnchor="middle" className="axis">{d.tick}</text>}
              {/* the whole band is the hit target, not just the painted column */}
              <rect x={LEFT + band * k} y={TOP} width={band} height={plotH} fill="transparent" onPointerEnter={() => cur.setI(k)} onPointerDown={() => cur.setI(k)} />
            </g>
          ))}
          {data[last].v > 0 && cur.i == null && <text x={x(last)} y={y(data[last].v) - 6} textAnchor="middle" className="val">{data[last].text}</text>}
        </svg>
      )}
      {cur.i != null && <Tip x={x(cur.i)} y={y(data[cur.i].v) - 10} w={w} p={data[cur.i]} />}
    </div>
  );
}

/** Each brew's rating as a dot, and a 2 px line for the average of the last five. */
export function RatingDots({ data, avgLine, label }: { data: Point[]; avgLine: number[]; label: string }) {
  const [ref, w] = useWidth<HTMLDivElement>();
  const cur = useCursor(data.length);
  const plotW = Math.max(0, w - LEFT - RIGHT - 8), plotH = H - TOP - BOTTOM;
  const x = (k: number) => LEFT + 4 + (data.length === 1 ? plotW / 2 : (k / (data.length - 1)) * plotW);
  const y = (r: number) => TOP + ((5 - r) / 4) * plotH;
  const line = avgLine.map((r, k) => `${k ? 'L' : 'M'}${x(k).toFixed(1)},${y(r).toFixed(1)}`).join(' ');
  const nearest = (px: number) => {
    let best = 0;
    data.forEach((_, k) => { if (Math.abs(x(k) - px) < Math.abs(x(best) - px)) best = k; });
    return best;
  };
  const move = (e: React.PointerEvent<SVGSVGElement>) => cur.setI(nearest(e.clientX - e.currentTarget.getBoundingClientRect().left));
  const last = data.length - 1;
  return (
    <div ref={ref} className="chart-wrap" onPointerLeave={(e) => e.pointerType === 'mouse' && cur.setI(null)}>
      {w > 0 && (
        <svg width={w} height={H} role="img" aria-label={label} tabIndex={0} onKeyDown={cur.onKeyDown} onBlur={() => cur.setI(null)} onPointerMove={move} onPointerDown={move} direction="ltr">
          {[1, 2, 3, 4, 5].map((r) => (
            <g key={r}>
              <line x1={LEFT} x2={w - RIGHT} y1={y(r)} y2={y(r)} className="grid" />
              <text x={LEFT - 6} y={y(r) + 4} textAnchor="end" className="axis">{r}</text>
            </g>
          ))}
          {cur.i != null && <line x1={x(cur.i)} x2={x(cur.i)} y1={TOP} y2={TOP + plotH} className="cross" />}
          <path d={line} className="trend" />
          {data.map((d, k) => <circle key={k} cx={x(k)} cy={y(d.v)} r={cur.i === k ? 6 : 4} className="dot" />)}
          <text x={x(0)} y={H - 8} textAnchor="start" className="axis">{data[0].tick}</text>
          {last > 0 && <text x={x(last)} y={H - 8} textAnchor="end" className="axis">{data[last].tick}</text>}
        </svg>
      )}
      {cur.i != null && <Tip x={x(cur.i)} y={y(data[cur.i].v) - 12} w={w} p={data[cur.i]} />}
    </div>
  );
}

/** Horizontal bars for categories (recipes). Plain HTML, so it mirrors itself in Arabic. */
export function Bars({ data, label }: { data: Point[]; label: string }) {
  const max = Math.max(...data.map((d) => d.v), 1);
  const [on, setOn] = useState<number | null>(null);
  return (
    <ul className="hbars" aria-label={label}>
      {data.map((d, k) => (
        <li key={k} tabIndex={0} onPointerEnter={() => setOn(k)} onPointerLeave={() => setOn(null)} onFocus={() => setOn(k)} onBlur={() => setOn(null)} className={on === k ? 'on' : undefined}
          aria-label={`${d.title}: ${d.text}${d.note ? ', ' + d.note : ''}`}>
          <span className="name" aria-hidden="true" title={d.title}>{d.title}</span>
          <span className="track" aria-hidden="true">
            <span className="bar" style={{ width: `${(d.v / max) * 100}%` }} />
            <span className="num v">{d.text}</span>
          </span>
          {d.note && <span className="faint note" aria-hidden="true">{d.note}</span>}
        </li>
      ))}
    </ul>
  );
}
