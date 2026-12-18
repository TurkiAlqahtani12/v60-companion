import { describe, expect, it } from 'vitest';
import { BUILTIN_RECIPES, kasuyaSteps } from '../../src/data/recipes';
import { fmtTime, hotOf, iceOf, model, parseTime, recommend, restState, scaledSteps, waterOf } from '../../src/lib/brew';
import { DEFAULT_SETUP } from '../../src/lib/store';
import type { KasuyaOpts, Recipe, Roast, Setup } from '../../src/lib/types';

const setupFor = (r: Recipe, dose: number, ratio = r.water / r.dose): Setup => ({ ...DEFAULT_SETUP, recipeId: r.id, dose, ratio });
const pours = (steps: { to?: number }[]) => steps.filter((s) => s.to != null).map((s) => s.to!);

describe('calculator', () => {
  it('water is dose × ratio, rounded to a gram', () => {
    expect(waterOf({ dose: 20, ratio: 16.7 })).toBe(334);
    expect(waterOf({ dose: 15, ratio: 16 })).toBe(240);
    expect(waterOf({ dose: 22, ratio: 15 })).toBe(330);
  });

  it('hot recipes use no ice', () => {
    const r = BUILTIN_RECIPES.find((x) => !x.ice)!;
    expect(iceOf(r, { dose: 20, ratio: 16 })).toBe(0);
    expect(hotOf(r, { dose: 20, ratio: 16 })).toBe(320);
  });

  it('iced recipes split the total into hot water and ice in the recipe’s proportion', () => {
    const r = BUILTIN_RECIPES.find((x) => x.id === 'qava-iced')!;
    const s = setupFor(r, r.dose);
    expect(iceOf(r, s)).toBe(130);
    expect(hotOf(r, s)).toBe(286);
    expect(iceOf(r, s) + hotOf(r, s)).toBe(waterOf(s));
  });
});

describe('scaled steps for every built-in recipe', () => {
  for (const r of BUILTIN_RECIPES) {
    describe(r.name.en, () => {
      for (const dose of [10, 12.5, 15, 18, 20, 22, 25, 30, 40]) {
        it(`at ${dose} g`, () => {
          const s = setupFor(r, dose);
          const steps = scaledSteps(r, s);
          // times never go backwards and every pour finishes when it says
          for (let i = 1; i < steps.length; i++) expect(steps[i].at).toBeGreaterThanOrEqual(steps[i - 1].at);
          for (const st of steps) if (st.until != null) expect(st.until).toBeGreaterThan(st.at);
          // pour targets only go up and the last one lands on the water to pour
          const p = pours(steps);
          for (let i = 1; i < p.length; i++) expect(p[i]).toBeGreaterThan(p[i - 1]);
          expect(p[p.length - 1]).toBe(hotOf(r, s));
        });
      }
    });
  }

  it('rewrites the grams quoted in step text when the amount changes', () => {
    const r = BUILTIN_RECIPES.find((x) => x.id === 'hoffmann-1cup')!;
    const steps = scaledSteps(r, setupFor(r, 30)); // double
    expect(steps[1].text.en).toBe('Pour to 200 g by 1:00.');
    expect(steps[1].text.ar).toContain('200 غرام');
    expect(steps[4].text.en).toContain('500 g');
    // times in the text are not grams and must stay put
    expect(steps[4].text.en).toContain('2:00');
  });

  it('leaves the recipe alone at its own amounts', () => {
    for (const r of BUILTIN_RECIPES.filter((x) => !x.variant)) {
      expect(scaledSteps(r, setupFor(r, r.dose))).toEqual(r.steps);
    }
  });
});

describe('Kasuya 4:6', () => {
  const opts: KasuyaOpts[] = [];
  for (const balance of ['sweet', 'standard', 'bright'] as const) for (const strength of [1, 2, 3] as const) opts.push({ balance, strength });

  it.each(opts)('$balance, strength $strength: 40% then 60%, ending on the water', (o) => {
    const steps = kasuyaSteps(o, 300);
    const p = pours(steps);
    expect(p).toHaveLength(2 + o.strength);
    expect(p[1]).toBeCloseTo(120);
    expect(p[p.length - 1]).toBeCloseTo(300);
    expect(steps[steps.length - 1].kind).toBe('remove');
  });

  it('sweet puts less in the first pour than bright', () => {
    expect(kasuyaSteps({ balance: 'sweet', strength: 3 })[0].to!).toBeLessThan(kasuyaSteps({ balance: 'bright', strength: 3 })[0].to!);
  });
});

describe('recommend', () => {
  const roasts: Roast[] = ['light', 'medium', 'dark'];
  for (const r of BUILTIN_RECIPES) {
    it.each(roasts)(`${r.id} with a %s roast stays in range`, (roast) => {
      const reco = recommend(r, roast);
      expect(reco.tempC).toBeGreaterThanOrEqual(83);
      expect(reco.tempC).toBeLessThanOrEqual(100);
      expect(reco.grind).toBeGreaterThanOrEqual(2);
      expect(reco.grind).toBeLessThanOrEqual(5);
      expect(reco.why.length).toBeGreaterThan(0);
    });
  }

  it('darker roasts get cooler water', () => {
    const r = BUILTIN_RECIPES[0];
    expect(recommend(r, 'light').tempC).toBeGreaterThan(recommend(r, 'medium').tempC);
    expect(recommend(r, 'medium').tempC).toBeGreaterThan(recommend(r, 'dark').tempC);
  });
});

describe('rest and freshness', () => {
  const now = new Date('2026-12-18T12:00:00');
  it('no roast date, no state', () => expect(restState(undefined, 'light', now)).toBeNull());
  it.each([
    ['2026-12-15', 'light', 'resting'],
    ['2026-12-08', 'light', 'peak'],
    ['2026-11-10', 'light', 'fading'],
    ['2026-10-01', 'light', 'old'],
    ['2026-12-14', 'dark', 'peak'],
    ['2026-11-20', 'dark', 'fading'],
  ] as const)('roasted %s, %s → %s', (date, roast, state) => {
    expect(restState(date, roast, now)!.state).toBe(state);
  });
  it('a future roast date counts as day 0', () => expect(restState('2026-12-25', 'light', now)!.days).toBe(0));
});

describe('time format', () => {
  it.each([[0, '0:00'], [5, '0:05'], [65, '1:05'], [210, '3:30'], [-3, '0:00'], [59.9, '0:59']])('%s s → %s', (s, txt) => expect(fmtTime(s)).toBe(txt));
  it.each([['3:30', 210], ['0:45', 45], ['90', 90], [' 2:05 ', 125], ['abc', 0]])('"%s" → %s s', (txt, s) => expect(parseTime(txt)).toBe(s));
});

describe('extraction explorer model', () => {
  it('stays within its clamps', () => {
    for (const g of [0, 0.5, 1]) for (const t of [80, 93, 100]) for (const r of [12, 16, 20]) for (const a of [0, 1]) {
      const m = model(g, t, r, a);
      expect(m.ey).toBeGreaterThanOrEqual(12);
      expect(m.ey).toBeLessThanOrEqual(28);
      expect(m.tds).toBeGreaterThanOrEqual(0.7);
      expect(m.tds).toBeLessThanOrEqual(2.1);
    }
  });
  it('finer grind extracts more', () => expect(model(1, 93, 16, 0.5).ey).toBeGreaterThan(model(0, 93, 16, 0.5).ey));
});
