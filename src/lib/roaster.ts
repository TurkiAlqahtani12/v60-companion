import type { L, Recipe, Step } from './types';

/** A V60 recipe as a roaster printed it on a product page. Numbers are the roaster's; nothing is filled in. */
export interface RoasterRecipe {
  /** grams of coffee */
  dose: number;
  /** grams (= mL) of hot water poured */
  water: number;
  /** grams of ice in the server, for iced recipes */
  ice?: number;
  tempC?: number;
  /** total brew time in seconds, [from, to] (equal when the roaster gives one time) */
  time?: [number, number];
  /** cumulative hot-water targets in grams, with the roaster's time when one is given */
  pours?: { to: number; at?: number }[];
  /** grind as the roaster wrote it (Arabic) */
  grind?: string;
  /** the roaster's own recipe text, verbatim (Arabic) */
  text: string;
}

export interface RoasterBean {
  id: string;
  /** roaster name as written by the shop (Arabic) */
  roaster: string;
  roasterEn?: string;
  /** product name without the roaster prefix and the bag weight */
  name: string;
  url: string;
  shop: 'ms' | 'rh';
  origin?: string;
  process?: string;
  weightG?: number;
  priceSar?: number;
  recipes: RoasterRecipe[];
}

export const SHOP_NAME: Record<RoasterBean['shop'], L> = {
  ms: { en: 'Modern Supply', ar: 'الإمداد العصري' },
  rh: { en: 'Roasting House', ar: 'بيت التحميص' },
};

export const roasterLabel = (b: Pick<RoasterBean, 'roaster' | 'roasterEn'>, lang: 'en' | 'ar') =>
  lang === 'en' && b.roasterEn ? b.roasterEn : b.roaster;

/** Map the roaster's grind words onto the app's grind scale (index into GRIND). */
export function grindIndex(g: string | undefined, iced: boolean): number {
  if (!g) return iced ? 2 : 3;
  if (/خشن/.test(g)) return /متوسط/.test(g) ? 4 : 5;
  if (/ناعم/.test(g)) return /متوسط/.test(g) ? 2 : /جدا|جدًا/.test(g) ? 1 : 2;
  if (/متوسط/.test(g)) return 3;
  return iced ? 2 : 3;
}

export const recipeIdFor = (b: RoasterBean, i: number) => `rb-${b.id}-${i}`;

/**
 * Turn a roaster's recipe into an app recipe the timer can run.
 * Where the roaster gives pour amounts but no times, the app spaces the pours and says so;
 * where it gives no pours at all, the app uses a plain bloom + two pours and says so.
 */
export function toRecipe(b: RoasterBean, i: number): Recipe {
  const rr = b.recipes[i];
  const iced = !!rr.ice;
  const total = rr.water + (rr.ice ?? 0);
  const notes: L[] = [];
  const steps: Step[] = [];
  const end = rr.time ? Math.round((rr.time[0] + rr.time[1]) / 2) : iced ? 150 : 180;

  let pours = rr.pours?.filter((p) => p.to > 0 && p.to <= rr.water) ?? [];
  if (pours.length && pours[pours.length - 1].to !== rr.water) pours = [...pours, { to: rr.water }];
  if (pours.length >= 2) {
    const timed = pours.every((p, k) => k === 0 || p.at != null);
    if (!timed) notes.push({ en: 'The roaster gives the pour amounts but not every pour time. The app spaces the rest to fit the total time: pour when the level has dropped.', ar: 'تذكر المحمصة كميات الصب دون جميع أوقاتها. التطبيق يوزع الباقي على الوقت الكلي: اسكب عندما ينخفض مستوى الماء.' });
    // even spacing that leaves about 30 s to drain after the last pour
    const even = Math.round((end - 30) / (pours.length - 1));
    const gap = Math.min(35, even);
    const starts: number[] = [];
    pours.forEach((p, k) => starts.push(k === 0 ? 0 : p.at ?? (k === 1 ? Math.min(40, even) : starts[k - 1] + gap)));
    pours.forEach((p, k) => {
      const at = starts[k];
      // about 6 g/s, finishing before the next pour starts
      const pourFor = Math.max(k === 0 ? 10 : 15, Math.round((p.to - (pours[k - 1]?.to ?? 0)) / 6));
      steps.push({
        at,
        kind: k === 0 ? 'bloom' : 'pour',
        to: p.to,
        until: Math.min(at + pourFor, (starts[k + 1] ?? Infinity) - 3),
        text: k === 0
          ? { en: `Bloom: pour ${p.to} g and let it sit.`, ar: `الترطيب: اسكب ${p.to} غرامًا واتركه.` }
          : { en: `Pour to ${p.to} g.`, ar: `اسكب حتى ${p.to} غرامًا.` },
      });
    });
  } else {
    notes.push({ en: 'The roaster gives dose, water and temperature but not how much to pour each time. The app uses a simple bloom and two pours.', ar: 'تذكر المحمصة الكمية والماء والحرارة دون كمية كل صبة. التطبيق يستخدم ترطيبًا وصبّتين بسيطتين.' });
    const bloom = Math.round(rr.dose * 2);
    const mid = Math.round(bloom + (rr.water - bloom) / 2);
    steps.push(
      { at: 0, kind: 'bloom', to: bloom, until: 10, text: { en: `Bloom: pour ${bloom} g (twice the coffee) and let it sit.`, ar: `الترطيب: اسكب ${bloom} غرامًا (ضعف البن) واتركه.` } },
      { at: 40, kind: 'pour', to: mid, until: 55, text: { en: `Pour to ${mid} g.`, ar: `اسكب حتى ${mid} غرامًا.` } },
      { at: 75, kind: 'pour', to: rr.water, until: 90, text: { en: `Pour to ${rr.water} g.`, ar: `اسكب حتى ${rr.water} غرامًا.` } },
    );
  }
  const last = steps[steps.length - 1];
  steps.push({
    at: Math.min(Math.max(end - 30, (last.until ?? last.at) + 5), Math.max(end - 5, (last.until ?? last.at) + 1)),
    kind: 'drawdown',
    text: iced
      ? { en: 'Let it drip onto the ice, then swirl the server.', ar: 'اتركها تقطر على الثلج، ثم دوّر الإبريق.' }
      : { en: 'Let it drain, then swirl the server and serve.', ar: 'اتركها تنزل، ثم دوّر الإبريق وقدّم.' },
  });
  if (!rr.time) notes.push({ en: 'No total time given by the roaster; the app uses about 3 minutes.', ar: 'لم تذكر المحمصة الوقت الكلي؛ التطبيق يستخدم نحو 3 دقائق.' });

  const who = b.roasterEn ? `${b.roaster} (${b.roasterEn})` : b.roaster;
  return {
    id: recipeIdFor(b, i),
    builtin: false,
    roaster: true,
    // Hot and iced versions share the bean's name; cards mark the iced one.
    name: { en: b.name, ar: b.name },
    author: who,
    source: [{ label: `${who} · ${SHOP_NAME[b.shop].ar}`, url: b.url }],
    goodFor: { en: 'The roaster’s own recipe for this bean.', ar: 'وصفة المحمصة نفسها لهذا المحصول.' },
    description: { en: rr.text, ar: rr.text },
    dose: rr.dose,
    water: total,
    ice: rr.ice,
    tempC: rr.tempC ?? 92,
    tempNote: rr.tempC ? undefined : { en: 'No temperature given; 92 °C is a middle value.', ar: 'لم تُذكر الحرارة؛ 92° قيمة متوسطة.' },
    grind: grindIndex(rr.grind, iced),
    steps,
    targetTime: end,
    targetNote: rr.time && rr.time[0] !== rr.time[1] ? { en: `Roaster: ${fmt(rr.time[0])}–${fmt(rr.time[1])}`, ar: `المحمصة: \u2066${fmt(rr.time[0])}–${fmt(rr.time[1])}\u2069` } : undefined,
    notes,
  };
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
