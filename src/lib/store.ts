import { useSyncExternalStore } from 'react';
import type { AppData, Bean, Brew, Recipe, Settings, Setup } from './types';

const KEY = 'v60-companion:v1';

const defaultLang = (): 'en' | 'ar' =>
  typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('ar') ? 'ar' : 'en';

export const DEFAULT_SETUP: Setup = {
  recipeId: 'hoffmann-ultimate',
  dose: 20,
  ratio: 16.7,
  grind: 2,
  grindNote: '',
  tempC: 96,
  roast: 'light',
  waterName: '',
  cups: 1,
  kasuya: { balance: 'standard', strength: 3 },
};

export function defaults(): AppData {
  return {
    version: 1,
    settings: { lang: defaultLang(), theme: 'system', hijri: false, muted: false, vibrate: true, cupSize: 250 },
    setup: { ...DEFAULT_SETUP },
    beans: [],
    recipes: [],
    brews: [],
  };
}

function load(): AppData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaults();
    return normalize(JSON.parse(raw));
  } catch {
    return defaults();
  }
}

/** Fill in missing fields so old or imported data never crashes the app. */
export function normalize(x: unknown): AppData {
  const d = defaults();
  if (!x || typeof x !== 'object') return d;
  const o = x as Partial<AppData>;
  return {
    version: 1,
    settings: { ...d.settings, ...(o.settings ?? {}) },
    setup: { ...d.setup, ...(o.setup ?? {}), kasuya: { ...d.setup.kasuya, ...(o.setup?.kasuya ?? {}) } },
    beans: Array.isArray(o.beans) ? o.beans : [],
    recipes: Array.isArray(o.recipes) ? o.recipes.map((r) => ({ ...r, builtin: false })) : [],
    brews: Array.isArray(o.brews) ? o.brews.map((b) => ({ ...b, tags: b.tags ?? [], notes: b.notes ?? '', grindNote: b.grindNote ?? '', waterName: b.waterName ?? '' })) : [],
  };
}

let state: AppData = typeof localStorage !== 'undefined' ? load() : defaults();
const listeners = new Set<() => void>();

function emit() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked: keep working in memory */
  }
  listeners.forEach((l) => l());
}

export function getState() {
  return state;
}
export function setState(fn: (s: AppData) => AppData) {
  state = fn(state);
  emit();
}
export function replaceAll(d: AppData) {
  state = normalize(d);
  emit();
}

export function useStore<T>(sel: (s: AppData) => T): T {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => sel(state),
  );
}

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

// --- actions -------------------------------------------------------------
export const actions = {
  settings(p: Partial<Settings>) {
    setState((s) => ({ ...s, settings: { ...s.settings, ...p } }));
  },
  setup(p: Partial<Setup>) {
    setState((s) => ({ ...s, setup: { ...s.setup, ...p } }));
  },
  saveBean(b: Bean) {
    setState((s) => ({ ...s, beans: s.beans.some((x) => x.id === b.id) ? s.beans.map((x) => (x.id === b.id ? b : x)) : [b, ...s.beans] }));
  },
  deleteBean(id: string) {
    setState((s) => ({ ...s, beans: s.beans.filter((b) => b.id !== id) }));
  },
  saveRecipe(r: Recipe) {
    setState((s) => ({ ...s, recipes: s.recipes.some((x) => x.id === r.id) ? s.recipes.map((x) => (x.id === r.id ? r : x)) : [...s.recipes, r] }));
  },
  deleteRecipe(id: string) {
    setState((s) => ({ ...s, recipes: s.recipes.filter((r) => r.id !== id) }));
  },
  saveBrew(b: Brew) {
    setState((s) => ({ ...s, brews: s.brews.some((x) => x.id === b.id) ? s.brews.map((x) => (x.id === b.id ? b : x)) : [b, ...s.brews] }));
  },
  deleteBrew(id: string) {
    setState((s) => ({ ...s, brews: s.brews.filter((b) => b.id !== id) }));
  },
};

// --- backup --------------------------------------------------------------
export function exportJson(): string {
  return JSON.stringify({ app: 'v60-companion', exportedAt: new Date().toISOString(), data: state }, null, 2);
}

export function parseImport(text: string): AppData {
  const j = JSON.parse(text);
  const data = j && j.app === 'v60-companion' ? j.data : j;
  if (!data || typeof data !== 'object' || !('settings' in data || 'brews' in data || 'beans' in data)) {
    throw new Error('not a V60 Companion backup');
  }
  return normalize(data);
}

/** Merge: keep everything, imported items win on id clashes. */
export function mergeData(a: AppData, b: AppData): AppData {
  const byId = <T extends { id: string }>(x: T[], y: T[]) => {
    const m = new Map(x.map((i) => [i.id, i]));
    y.forEach((i) => m.set(i.id, i));
    return [...m.values()];
  };
  return {
    ...a,
    beans: byId(a.beans, b.beans),
    recipes: byId(a.recipes, b.recipes),
    brews: byId(a.brews, b.brews).sort((p, q) => q.date.localeCompare(p.date)),
  };
}
