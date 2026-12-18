import { describe, expect, it } from 'vitest';
import { defaults, exportJson, mergeData, normalize, parseImport } from '../../src/lib/store';
import type { AppData, Brew } from '../../src/lib/types';

const brew = (id: string, date: string, extra: Partial<Brew> = {}): Brew => ({
  id, date, recipeId: 'hoffmann-ultimate', recipeName: 'x', dose: 20, water: 334, ratio: 16.7, grind: 2,
  grindNote: '', tempC: 96, roast: 'light', waterName: '', tags: [], notes: '', ...extra,
});

describe('normalize', () => {
  it('turns garbage into defaults', () => {
    for (const x of [null, undefined, 42, 'text', []]) expect(normalize(x).setup).toEqual(defaults().setup);
  });

  it('fills fields that older versions did not save', () => {
    const old = { settings: { lang: 'ar' }, brews: [{ id: 'a', date: '2026-01-01' }], setup: { dose: 18 } };
    const d = normalize(old);
    expect(d.settings.lang).toBe('ar');
    expect(d.settings.cupSize).toBe(250);
    expect(d.setup.dose).toBe(18);
    expect(d.setup.kasuya).toEqual({ balance: 'standard', strength: 3 });
    expect(d.brews[0].tags).toEqual([]);
    expect(d.brews[0].notes).toBe('');
  });

  it('never lets an import mark a recipe as built in', () => {
    const d = normalize({ recipes: [{ id: 'r1', builtin: true }] });
    expect(d.recipes[0].builtin).toBe(false);
  });
});

describe('backup', () => {
  it('a backup imports back to the same data', () => {
    const d = parseImport(exportJson());
    expect(d).toEqual(normalize(JSON.parse(exportJson()).data));
  });

  it('accepts a bare data object too', () => {
    const d = parseImport(JSON.stringify({ brews: [brew('a', '2026-01-01T07:00:00Z')] }));
    expect(d.brews).toHaveLength(1);
  });

  it.each(['{}', '[]', '{"hello":1}', '{"app":"v60-companion","data":null}'])('refuses %s', (txt) => {
    expect(() => parseImport(txt)).toThrow();
  });

  it('refuses text that is not JSON', () => expect(() => parseImport('not json')).toThrow());
});

describe('merge', () => {
  it('keeps everything, imported wins on the same id, newest brew first', () => {
    const a: AppData = { ...defaults(), brews: [brew('1', '2026-01-01T07:00:00Z', { notes: 'old' }), brew('2', '2026-01-03T07:00:00Z')] };
    const b: AppData = { ...defaults(), brews: [brew('1', '2026-01-01T07:00:00Z', { notes: 'new' }), brew('3', '2026-01-02T07:00:00Z')] };
    const m = mergeData(a, b);
    expect(m.brews.map((x) => x.id)).toEqual(['2', '3', '1']);
    expect(m.brews.find((x) => x.id === '1')!.notes).toBe('new');
    // the user's own settings are not overwritten by a merge
    expect(m.settings).toBe(a.settings);
  });
});
