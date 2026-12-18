import { describe, expect, it } from 'vitest';
import { ROASTER_BEANS } from '../../src/data/roasterBeans';
import { hotOf, scaledSteps, waterOf } from '../../src/lib/brew';
import { grindIndex, recipeIdFor, toRecipe } from '../../src/lib/roaster';
import { DEFAULT_SETUP } from '../../src/lib/store';

const all = ROASTER_BEANS.flatMap((b) => b.recipes.map((_, i) => ({ b, i, label: `${b.roaster} · ${b.name} #${i}` })));

describe('roaster catalogue', () => {
  it('has the collected size', () => {
    expect(ROASTER_BEANS.length).toBe(97);
    expect(all.length).toBe(123);
    expect(new Set(ROASTER_BEANS.map((b) => b.roaster)).size).toBe(20);
  });

  it('bean ids and recipe ids are unique', () => {
    expect(new Set(ROASTER_BEANS.map((b) => b.id)).size).toBe(ROASTER_BEANS.length);
    const ids = all.map(({ b, i }) => recipeIdFor(b, i));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('every bean links to its shop page and keeps the roaster’s words', () => {
    for (const { b, i } of all) {
      expect(b.url).toMatch(/^https:\/\/(modernsupply\.com\.sa|roastinghouse\.sa)\//);
      expect(b.recipes[i].text.trim().length).toBeGreaterThan(20);
    }
  });

  it('roaster numbers are plausible for a V60', () => {
    for (const { b, i } of all) {
      const rr = b.recipes[i];
      expect(rr.dose, b.name).toBeGreaterThanOrEqual(10);
      expect(rr.dose, b.name).toBeLessThanOrEqual(40);
      const ratio = (rr.water + (rr.ice ?? 0)) / rr.dose;
      expect(ratio, b.name).toBeGreaterThanOrEqual(10);
      expect(ratio, b.name).toBeLessThanOrEqual(20);
      if (rr.tempC != null) {
        expect(rr.tempC).toBeGreaterThanOrEqual(80);
        expect(rr.tempC).toBeLessThanOrEqual(100);
      }
      if (rr.time) expect(rr.time[0]).toBeLessThanOrEqual(rr.time[1]);
    }
  });
});

describe.each(all)('$label', ({ b, i }) => {
  const rr = b.recipes[i];
  const r = toRecipe(b, i);

  it('keeps the roaster’s dose, water, ice and temperature', () => {
    expect(r.dose).toBe(rr.dose);
    expect(r.water).toBe(rr.water + (rr.ice ?? 0));
    expect(r.ice).toBe(rr.ice);
    if (rr.tempC) expect(r.tempC).toBe(rr.tempC);
    expect(r.roaster).toBe(true);
    expect(r.source![0].url).toBe(b.url);
  });

  it('builds a timer the brew screen can run', () => {
    const s = r.steps;
    expect(s[0].kind).toBe('bloom');
    expect(s[0].at).toBe(0);
    expect(s[s.length - 1].kind).toBe('drawdown');
    for (let k = 1; k < s.length; k++) {
      expect(s[k].at).toBeGreaterThan(s[k - 1].at);
      // a pour ends before the next step begins
      if (s[k - 1].until != null) expect(s[k - 1].until!).toBeLessThanOrEqual(s[k].at);
    }
    for (const st of s) if (st.until != null) expect(st.until).toBeGreaterThan(st.at);
    expect(s[s.length - 1].at).toBeLessThanOrEqual(r.targetTime);
  });

  it('pours go up and end on the hot water', () => {
    const to = r.steps.filter((x) => x.to != null).map((x) => x.to!);
    for (let k = 1; k < to.length; k++) expect(to[k]).toBeGreaterThan(to[k - 1]);
    expect(to[to.length - 1]).toBe(rr.water);
  });

  it('uses the roaster’s own pour times where given', () => {
    for (const p of rr.pours ?? []) {
      if (p.at == null) continue;
      const st = r.steps.find((x) => x.to === p.to);
      if (st && st.kind !== 'bloom') expect(st.at).toBe(p.at);
    }
  });

  it('scales to another dose without losing a gram', () => {
    for (const dose of [12, 15, 18, 25]) {
      const setup = { ...DEFAULT_SETUP, recipeId: r.id, dose, ratio: r.water / r.dose };
      const to = scaledSteps(r, setup).filter((x) => x.to != null).map((x) => x.to!);
      expect(to[to.length - 1]).toBe(hotOf(r, setup));
      expect(hotOf(r, setup)).toBeLessThanOrEqual(waterOf(setup));
    }
  });

  it('says when the app filled something in', () => {
    if (!rr.tempC) expect(r.tempNote).toBeDefined();
    if (!rr.time) expect(r.notes!.some((n) => n.en.includes('No total time'))).toBe(true);
  });
});

describe('grind words', () => {
  it.each([
    ['خشن', false, 5],
    ['متوسط إلى خشن', false, 4],
    ['متوسط', false, 3],
    ['متوسط إلى ناعم', false, 2],
    ['ناعم', false, 2],
    ['ناعم جدا', false, 1],
    [undefined, false, 3],
    [undefined, true, 2],
  ] as const)('%s (iced %s) → %s', (g, iced, idx) => expect(grindIndex(g, iced)).toBe(idx));
});
