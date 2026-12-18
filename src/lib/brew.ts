import { BUILTIN_RECIPES, recipeSteps } from '../data/recipes';
import { ROASTS } from '../data/origins';
import type { L, Recipe, Roast, Setup, Step } from './types';

export function allRecipes(custom: Recipe[]): Recipe[] {
  return [...BUILTIN_RECIPES, ...custom];
}

export function findRecipe(id: string, custom: Recipe[]): Recipe {
  return allRecipes(custom).find((r) => r.id === id) ?? BUILTIN_RECIPES[0];
}

export const round1 = (n: number) => Math.round(n * 10) / 10;
export const waterOf = (s: Pick<Setup, 'dose' | 'ratio'>) => Math.round(s.dose * s.ratio);

/** Grams of ice for an iced recipe, scaled to the user's total; 0 for hot recipes. */
export const iceOf = (r: Recipe, s: Pick<Setup, 'dose' | 'ratio'>) => (r.ice ? Math.round((waterOf(s) * r.ice) / r.water) : 0);
/** Hot water actually poured (the scale reading at the end), excluding ice. */
export const hotOf = (r: Recipe, s: Pick<Setup, 'dose' | 'ratio'>) => waterOf(s) - iceOf(r, s);

/** Steps with pour targets scaled to the user's water. */
export function scaledSteps(r: Recipe, s: Setup): Step[] {
  const steps = recipeSteps(r, s.kasuya);
  const k = waterOf(s) / r.water;
  if (Math.abs(k - 1) < 0.001) return steps;
  // The final target is exactly the hot water: rounding hot and ice separately must not leave a gram over or short.
  const origHot = r.water - (r.ice ?? 0);
  const hot = hotOf(r, s);
  const scale = (n: number) => (Math.round(n) === origHot ? hot : Math.round(n * k));
  // Step texts quote the original grams ("pour to 250 g"); scale those numbers with the targets.
  const targets = new Set(steps.filter((st) => st.to != null).map((st) => Math.round(st.to!)));
  const fix = (txt: string) =>
    txt.replace(/(\d+)(\s?)(g\b|غرام)/g, (m, n: string, sp: string, u: string) => (targets.has(+n) ? `${scale(+n)}${sp}${u}` : m));
  return steps.map((st) => ({
    ...st,
    to: st.to != null ? scale(st.to) : undefined,
    text: { en: fix(st.text.en), ar: fix(st.text.ar) },
  }));
}

/** Seconds at which the brew is over (drawdown target). */
export function endTime(r: Recipe) {
  return r.targetTime;
}

export interface Reco {
  tempC: number;
  ratio: number;
  grind: number;
  why: L[];
}

/** Recommended starting values for roast level + recipe. */
export function recommend(r: Recipe, roast: Roast): Reco {
  const info = ROASTS.find((x) => x.id === roast)!;
  const why: L[] = [];
  let tempC: number;
  if (r.variant === 'kasuya') {
    tempC = roast === 'light' ? 93 : roast === 'medium' ? 88 : 83;
    why.push({ en: `Kasuya pairs ${tempC} °C with a ${roast} roast: darker roasts dissolve more easily, so they need less heat.`, ar: `يقترح كاسويا ${tempC}° مع التحميص ${roast === 'light' ? 'الفاتح' : roast === 'medium' ? 'المتوسط' : 'الغامق'}؛ فالتحميص الأغمق يذوب بسهولة أكبر ويحتاج حرارة أقل.` });
  } else if (roast === 'light') {
    tempC = Math.max(r.tempC, 96);
    why.push({ en: 'Light roasts are dense and hard to extract: the hottest water gets the sweetness out.', ar: 'التحميص الفاتح كثيف وصعب الاستخلاص: الماء الأسخن يُخرج الحلاوة.' });
  } else if (roast === 'medium') {
    tempC = Math.min(Math.max(r.tempC - 4, 90), 94);
    why.push({ en: 'Medium roasts extract more readily; a few degrees cooler keeps them sweet, not roasty.', ar: 'التحميص المتوسط يُستخلص بسهولة أكبر؛ بضع درجات أقل تُبقيه حلوًا لا محروقًا.' });
  } else {
    tempC = 88;
    why.push({ en: 'Dark roasts release bitter compounds quickly: cooler water (83–90 °C) tames them.', ar: 'التحميص الغامق يطلق المركبات المرة بسرعة: الماء الأبرد (83–90°) يهذّبها.' });
  }
  const base = r.water / r.dose;
  let ratio = base;
  if (roast === 'dark' && base < 16.5) {
    ratio = 16.5;
    why.push({ en: 'A slightly longer ratio softens a dark roast’s heavy body.', ar: 'نسبة أطول قليلًا تخفف القوام الثقيل للتحميص الغامق.' });
  } else {
    why.push({ en: `Keeps the recipe's own ratio (1:${round1(base)}), which its timings are built around.`, ar: `نحافظ على نسبة الوصفة نفسها (1:${round1(base)}) لأن توقيتها مبني عليها.` });
  }
  const grind = Math.min(5, Math.max(2, r.grind + (r.variant === 'kasuya' ? 0 : info.grindShift)));
  if (grind !== r.grind) {
    why.push(
      grind < r.grind
        ? { en: 'One step finer than the recipe helps extract a light roast.', ar: 'درجة أنعم من الوصفة تساعد على استخلاص التحميص الفاتح.' }
        : { en: 'One step coarser than the recipe avoids bitterness and slow drawdowns.', ar: 'درجة أخشن من الوصفة تتفادى المرارة وبطء النزول.' },
    );
  }
  return { tempC: Math.round(tempC), ratio: round1(ratio), grind, why };
}

/** Days since roast and freshness bucket. */
export function restState(roastDate: string | undefined, roast: Roast, now = new Date()) {
  if (!roastDate) return null;
  const d = Math.floor((+now - +new Date(roastDate + 'T00:00:00')) / 86400000);
  const restDays = roast === 'light' ? 7 : roast === 'medium' ? 5 : 3;
  const peakEnd = roast === 'dark' ? 21 : 30;
  const state = d < restDays ? 'resting' : d <= peakEnd ? 'peak' : d <= 45 ? 'fading' : 'old';
  return { days: Math.max(0, d), state: state as 'resting' | 'peak' | 'fading' | 'old' };
}

/** Toy extraction model for the explorer: returns EY % and TDS %. */
export function model(grind: number, temp: number, ratio: number, agitation: number) {
  // grind 0 (coarse) .. 1 (fine)
  const ey = 19 + (grind - 0.5) * 7 + (temp - 93) * 0.32 + (ratio - 16) * 0.45 + (agitation - 0.5) * 2.4;
  const dose = 20;
  const water = dose * ratio;
  const beverage = water - dose * 2; // retained water ≈ 2 g per gram of coffee
  const tds = ((ey / 100) * dose) / beverage * 100;
  return { ey: Math.max(12, Math.min(28, ey)), tds: Math.max(0.7, Math.min(2.1, tds)) };
}

export function fmtTime(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function parseTime(v: string): number {
  const m = v.trim().match(/^(\d+):(\d{1,2})$/);
  if (m) return +m[1] * 60 + +m[2];
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}
