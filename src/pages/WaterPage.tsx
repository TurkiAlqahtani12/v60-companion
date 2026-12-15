import { useState } from 'react';
import { SourceLinks } from '../components/ui';
import { BRANDS, SCA, STUDY, STUDY_REF, alkalinityCaCO3, hardnessCaCO3 } from '../data/water';
import { useI18n } from '../lib/i18n';

export default function WaterPage() {
  const { t, tr } = useI18n();
  const blocks: [string, string][] = [
    [t('w_tds'), t('w_tdsBody')],
    [t('w_hard'), t('w_hardBody')],
    [t('w_alk'), t('w_alkBody')],
    [t('w_sodium'), t('w_sodiumBody')],
  ];
  return (
    <>
      <div className="page-head">
        <h1>{t('waterTitle')}</h1>
        <p className="muted">{t('waterIntro')}</p>
      </div>
      <div className="grid2">
        {blocks.map(([h, b]) => (
          <article key={h} className="card" style={{ marginTop: 0 }}>
            <h3>{h}</h3>
            <p className="muted" style={{ margin: 0 }}>{b}</p>
          </article>
        ))}
      </div>
      <div style={{ marginTop: 10 }}>
        <SourceLinks src={[{ label: 'SCA water standard (summary, Perfect Daily Grind)', url: 'https://perfectdailygrind.com/2022/04/perfecting-water-for-brewing-coffee/' }]} />
      </div>

      <section className="section">
        <h2>{t('brandsTitle')}</h2>
        <p className="inset" role="note" style={{ margin: '0 0 14px' }}>{t('labelsChange')}</p>
        <div className="grid2">
          {BRANDS.map((b) => {
            const hard = hardnessCaCO3(b.ca, b.mg);
            const alk = b.hco3 != null ? alkalinityCaCO3(b.hco3) : undefined;
            return (
              <article key={b.id} className="card stack" style={{ marginTop: 0 }}>
                <div>
                  <h3>{tr(b.name)}</h3>
                  <div className="faint">{tr(b.source)}</div>
                </div>
                <div className="label">{t('labelValues')}</div>
                <div className="params" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(72px, 1fr))' }}>
                  {b.tds != null && <div><b>{b.tds}</b><span>TDS</span></div>}
                  {b.ca != null && <div><b>{b.ca}</b><span>Ca</span></div>}
                  {b.mg != null && <div><b>{b.mg}</b><span>Mg</span></div>}
                  {b.na != null && <div><b>{b.na}</b><span>Na</span></div>}
                  {b.hco3 != null && <div><b>{b.hco3}</b><span>HCO₃</span></div>}
                  {b.ph != null && <div><b>{b.ph}</b><span>pH</span></div>}
                </div>
                <div className="row faint" style={{ fontSize: '.875rem', gap: 14 }}>
                  <span>{t('hardness')}: <b className="num">≈{Math.round(hard)}</b></span>
                  {alk != null && <span>{t('alkalinity')}: <b className="num">≈{Math.round(alk)}</b></span>}
                </div>
                <p style={{ margin: 0 }}>{tr(b.verdict)}</p>
                <SourceLinks src={b.ref} />
              </article>
            );
          })}
        </div>
        <div className="card" style={{ marginTop: 14 }}>
          <p className="muted" style={{ margin: 0 }}>{tr(STUDY)}</p>
          <div style={{ marginTop: 8 }}><SourceLinks src={[STUDY_REF]} /></div>
        </div>
      </section>

      <section className="section">
        <h2>{t('calcTitle')}</h2>
        <Calculator />
      </section>
    </>
  );
}

type Vals = { tds: string; ca: string; mg: string; hco3: string; na: string };

function Calculator() {
  const { t } = useI18n();
  const [v, setV] = useState<Vals>({ tds: '', ca: '', mg: '', hco3: '', na: '' });
  const n = (s: string) => (s === '' ? undefined : Number(s));
  const tds = n(v.tds), ca = n(v.ca), mg = n(v.mg), hco3 = n(v.hco3), na = n(v.na);
  const hard = ca != null || mg != null ? hardnessCaCO3(ca ?? 0, mg ?? 0) : undefined;
  const alk = hco3 != null ? alkalinityCaCO3(hco3) : undefined;

  type Row = { k: string; val?: number; lo: number; hi: number; target: string };
  const rows: Row[] = [
    { k: 'TDS', val: tds, lo: SCA.tds[0], hi: SCA.tds[1], target: `${SCA.tdsTarget} (${SCA.tds[0]}–${SCA.tds[1]})` },
    { k: t('hardness'), val: hard, lo: SCA.hardness[0], hi: SCA.hardness[1], target: `${SCA.hardnessTarget} (${SCA.hardness[0]}–${SCA.hardness[1]})` },
    { k: t('alkalinity'), val: alk, lo: 0, hi: 75, target: `≈${SCA.alk}` },
    { k: 'Na', val: na, lo: 0, hi: 30, target: `≈${SCA.na}` },
  ];
  const status = (r: Row) => (r.val == null ? null : r.val < r.lo ? 'low' : r.val > r.hi ? 'high' : 'ok');

  const tips: string[] = [];
  if (hard != null && hard < SCA.hardness[0]) tips.push(t('tip_soft'));
  if (tds != null && tds < SCA.tds[0] && hard == null) tips.push(t('tip_soft'));
  if (hard != null && hard > SCA.hardness[1]) tips.push(t('tip_hard'));
  if (alk != null && alk > 75) tips.push(t('tip_alk'));
  const any = [tds, ca, mg, hco3, na].some((x) => x != null);
  if (any && !tips.length) tips.push(t('tip_good'));

  const field = (k: keyof Vals, label: string) => (
    <div className="field" key={k}>
      <label htmlFor={'w-' + k}>{label}</label>
      <input id={'w-' + k} className="input num" type="number" inputMode="decimal" min="0" value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} />
    </div>
  );

  return (
    <div className="grid2">
      <div className="card stack" style={{ marginTop: 0 }}>
        <p className="muted" style={{ margin: 0 }}>{t('calcIntro')}</p>
        <div className="grid2" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))' }}>
          {field('tds', 'TDS (mg/L)')}
          {field('ca', 'Calcium Ca')}
          {field('mg', 'Magnesium Mg')}
          {field('hco3', 'HCO₃')}
          {field('na', 'Sodium Na')}
        </div>
      </div>
      <div className="card stack" style={{ marginTop: 0 }} aria-live="polite">
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr className="faint" style={{ textAlign: 'start', fontSize: '.8125rem' }}>
              <th style={{ textAlign: 'start', padding: '4px 0' }}></th>
              <th style={{ textAlign: 'start' }}>mg/L</th>
              <th style={{ textAlign: 'start' }}>SCA</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const st = status(r);
              return (
                <tr key={r.k} style={{ borderTop: '1px solid var(--line)' }}>
                  <td style={{ padding: '10px 0', fontWeight: 600 }}>{r.k}</td>
                  <td className="num">{r.val != null ? Math.round(r.val) : '—'}</td>
                  <td className="num faint">{r.target}</td>
                  <td style={{ textAlign: 'end' }}>
                    {st && <span className={'pill ' + (st === 'ok' ? 'good' : 'warn')}>{st === 'ok' ? t('inRange') : st === 'low' ? t('low') : t('high')}</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {tips.map((x) => <p key={x} className="inset" style={{ margin: 0 }}>{x}</p>)}
      </div>
    </div>
  );
}
