import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { GRIND } from '../data/recipes';
import { useI18n } from '../lib/i18n';

const P: Record<string, ReactNode> = {
  brew: <><path d="M5 6h14l-5.2 8.2a1 1 0 0 1-.85.47h-1.9a1 1 0 0 1-.85-.47L5 6Z" /><path d="M9 18h6M12 14.7V18M8 3.5c0 .8.6 1.1.6 1.8M12 2.5c0 .8.6 1.1.6 1.8M16 3.5c0 .8.6 1.1.6 1.8" /></>,
  book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15Z" /><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5" /></>,
  taste: <><circle cx="12" cy="12" r="8.5" /><path d="M8.5 14.5c1 1.2 2.1 1.8 3.5 1.8s2.5-.6 3.5-1.8M9 9.5h.01M15 9.5h.01" /></>,
  library: <><path d="M12 3c4 2.5 5.5 6 5.5 9.5S15.5 19 12 21c-3.5-2-5.5-5-5.5-8.5S8 5.5 12 3Z" /><path d="M12 3c-1 4 1.5 7-0.5 11-1 2-1 4.5.5 7" /></>,
  journal: <><rect x="4" y="3" width="16" height="18" rx="2.5" /><path d="M8 8h8M8 12h8M8 16h5" /></>,
  water: <path d="M12 3.5c3.5 4.2 6 7.4 6 10.5a6 6 0 0 1-12 0c0-3.1 2.5-6.3 6-10.5Z" />,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" /></>,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  play: <path d="M8 5.5v13l10.5-6.5L8 5.5Z" fill="currentColor" />,
  pause: <><rect x="7" y="5" width="3.5" height="14" rx="1" fill="currentColor" /><rect x="13.5" y="5" width="3.5" height="14" rx="1" fill="currentColor" /></>,
  restart: <><path d="M4 12a8 8 0 1 0 2.4-5.7" /><path d="M4 4v4h4" /></>,
  next: <path d="M9 5l7 7-7 7" />,
  prev: <path d="M15 5l-7 7 7 7" />,
  sound: <><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Z" /><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" /></>,
  mute: <><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Z" /><path d="M16 9.5l5 5M21 9.5l-5 5" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  bean: <><ellipse cx="12" cy="12" rx="6.5" ry="9" transform="rotate(35 12 12)" /><path d="M8.3 17.4c2.4-1.7 2.2-4 3.6-5.6s3.4-2.2 3.8-5.2" /></>,
  link: <><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></>,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  moon: <path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z" />,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" /></>,
  download: <><path d="M12 4v11M7 10l5 5 5-5" /><path d="M5 20h14" /></>,
  upload: <><path d="M12 15V4M7 9l5-5 5 5" /><path d="M5 20h14" /></>,
  edit: <path d="M4 20h4L19 9l-4-4L4 16v4ZM13.5 6.5l4 4" />,
  trash: <><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></>,
};

export function Icon({ name, size = 22, label, className, flip }: { name: keyof typeof P | string; size?: number; label?: string; className?: string; flip?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={label ? undefined : true}
      role={label ? 'img' : undefined}
      aria-label={label}
      className={(className ?? '') + (flip ? ' flip-rtl' : '')}
    >
      {P[name]}
    </svg>
  );
}

export function Seg<T extends string | number>({ value, options, onChange, label, full }: { value: T; options: { v: T; l: string }[]; onChange: (v: T) => void; label: string; full?: boolean }) {
  return (
    <div className={'seg' + (full ? ' full' : '')} role="group" aria-label={label}>
      {options.map((o) => (
        <button key={String(o.v)} type="button" aria-pressed={o.v === value} onClick={() => onChange(o.v)}>
          {o.l}
        </button>
      ))}
    </div>
  );
}

export function Stepper({ value, onChange, step = 1, min = 0, max = 9999, label, unit, digits = 0, prefix }: { value: number; onChange: (n: number) => void; step?: number; min?: number; max?: number; label: string; unit?: string; digits?: number; prefix?: string }) {
  const [text, setText] = useState(String(value));
  const focused = useRef(false);
  useEffect(() => {
    if (!focused.current) setText(fmt(value));
  }, [value]);
  function fmt(n: number) {
    return digits ? String(Math.round(n * 10 ** digits) / 10 ** digits) : String(Math.round(n));
  }
  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  const id = useId();
  return (
    <div>
      <div className="stepper">
        <button type="button" aria-label={`− ${label}`} onClick={() => onChange(clamp(+(value - step).toFixed(2)))}>−</button>
        <div className="row" style={{ justifyContent: 'center', gap: 2, flexWrap: 'nowrap' }}>
          {prefix && <span className="num" style={{ fontSize: '1.1rem', color: 'var(--ink-3)' }}>{prefix}</span>}
          <input
            id={id}
            aria-label={label}
            style={prefix ? { width: '3.2em' } : undefined}
            inputMode="decimal"
            value={text}
            onFocus={() => (focused.current = true)}
            onChange={(e) => {
              setText(e.target.value);
              const n = parseFloat(e.target.value.replace(',', '.'));
              if (Number.isFinite(n) && n >= min && n <= max) onChange(n);
            }}
            onBlur={() => {
              focused.current = false;
              setText(fmt(value));
            }}
          />
        </div>
        <button type="button" aria-label={`+ ${label}`} onClick={() => onChange(clamp(+(value + step).toFixed(2)))}>+</button>
      </div>
      {unit && <div className="unit">{unit}</div>}
    </div>
  );
}

export function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" className="chip" aria-pressed={on} onClick={onClick}>
      {children}
    </button>
  );
}

/**
 * Arrow keys move the choice in a radio group, as screen-reader users expect; only the chosen one is in the Tab order.
 * Left/right follow the reading direction.
 */
function radioKeys(value: number, count: number, onChange: (n: number) => void, first = 0) {
  return (e: ReactKeyboardEvent<HTMLElement>) => {
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    const step = ({ ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1, ArrowDown: 1, ArrowUp: -1 } as Record<string, number>)[e.key];
    let n: number | undefined;
    if (step) n = Math.min(first + count - 1, Math.max(first, value + step));
    if (e.key === 'Home') n = first;
    if (e.key === 'End') n = first + count - 1;
    if (n == null) return;
    e.preventDefault();
    onChange(n);
    e.currentTarget.querySelectorAll<HTMLElement>('[role=radio]')[n - first]?.focus();
  };
}

export function GrindScale({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const { t, tr } = useI18n();
  return (
    <div>
      <div className="grindscale" role="radiogroup" aria-label={t('grind')} onKeyDown={radioKeys(value, GRIND.length, onChange)}>
        {GRIND.map((g, i) => (
          <button key={i} type="button" role="radio" aria-checked={i === value} tabIndex={i === value ? 0 : -1} aria-label={`${tr(g.name)}: ${tr(g.like)}`} onClick={() => onChange(i)} title={tr(g.like)}>
            <Grains size={g.size} />
            <span>{tr(g.name)}</span>
          </button>
        ))}
      </div>
      <p className="faint" style={{ marginTop: 8 }}>
        <b style={{ color: 'var(--ink)' }}>{tr(GRIND[value].name)}</b> · {tr(GRIND[value].like)}
      </p>
    </div>
  );
}

function Grains({ size }: { size: number }) {
  const n = Math.max(2, Math.round(26 / size));
  return (
    <span className="grains" aria-hidden>
      {Array.from({ length: Math.min(n * 2, 14) }).map((_, i) => (
        <i key={i} style={{ width: size * (0.75 + ((i * 37) % 5) / 10), height: size * (0.7 + ((i * 53) % 4) / 10) }} />
      ))}
    </span>
  );
}

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const { t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  // Keep the latest onClose without re-running the focus effect when a parent re-renders.
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return close.current();
      // Keep Tab inside the sheet: the page behind it is inert while it is open.
      if (e.key !== 'Tab' || !ref.current) return;
      const items = [...ref.current.querySelectorAll<HTMLElement>('button, a[href], input, select, textarea, summary, [tabindex]:not([tabindex="-1"])')].filter((el) => !el.hasAttribute('disabled') && el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      const inside = ref.current.contains(document.activeElement);
      if (e.shiftKey && (document.activeElement === first || !inside)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (document.activeElement === last || !inside)) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      prev?.focus?.();
    };
  }, []);
  // Portal to <body> so a sheet opened from inside a card is never covered by later cards.
  return createPortal(
    <div className="scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={ref}>
        <div className="sheet-head">
          <h2>{title}</h2>
          <button className="iconbtn" onClick={onClose} aria-label={t('close')}>
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}

export function Rating({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const { t } = useI18n();
  return (
    <div className="beans" role="radiogroup" aria-label={t('rating')} onKeyDown={radioKeys(value || 1, 5, onChange, 1)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" role="radio" aria-checked={value === n} tabIndex={n === (value || 1) ? 0 : -1} data-on={n <= value || undefined} aria-label={t('stars', { n })} onClick={() => onChange(n)}>
          <Icon name="bean" size={26} />
        </button>
      ))}
    </div>
  );
}

export function Stars({ n }: { n?: number }) {
  const { t } = useI18n();
  if (!n) return <span className="faint">{t('unrated')}</span>;
  return (
    <span className="stars-inline" aria-label={t('stars', { n })} title={t('stars', { n })}>
      {'●'.repeat(n)}
      <span style={{ color: 'var(--line)' }}>{'●'.repeat(5 - n)}</span>
    </span>
  );
}

let toastTimer: number | undefined;
export function toast(msg: string) {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.className = 'toast';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.style.display = 'block';
  el.style.animation = 'none';
  void el.offsetWidth;
  el.style.animation = '';
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el && (el.style.display = 'none'), 2600);
}

export function SourceLinks({ src }: { src?: { label: string; url: string }[] }) {
  const { t } = useI18n();
  if (!src?.length) return null;
  return (
    <p className="faint srclinks" style={{ margin: 0 }}>
      {t('sources')}:{' '}
      {src.map((s, i) => (
        <span key={s.url}>
          {i > 0 && ' · '}
          <a href={s.url} target="_blank" rel="noreferrer">
            {s.label}
          </a>
        </span>
      ))}
    </p>
  );
}
