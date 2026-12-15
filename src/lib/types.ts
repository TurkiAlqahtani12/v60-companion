export type Lang = 'en' | 'ar';
/** Bilingual string. */
export type L = { en: string; ar: string };
export type Roast = 'light' | 'medium' | 'dark';
export type Theme = 'system' | 'light' | 'dark';

export type StepKind = 'bloom' | 'pour' | 'swirl' | 'stir' | 'wait' | 'drawdown' | 'remove';

export interface Step {
  /** seconds from timer start */
  at: number;
  kind: StepKind;
  /** cumulative water target on the scale, in grams, for the recipe's original water amount */
  to?: number;
  /** seconds: when this pour should be finished */
  until?: number;
  text: L;
}

export interface Recipe {
  id: string;
  builtin: boolean;
  name: L;
  author: string;
  source?: { label: string; url: string }[];
  goodFor: L;
  description: L;
  dose: number;
  water: number;
  tempC: number;
  tempNote?: L;
  /** index into GRIND scale */
  grind: number;
  steps: Step[];
  /** seconds: expected end of drawdown */
  targetTime: number;
  targetNote?: L;
  notes?: L[];
  /** special recipes with generated steps */
  variant?: 'kasuya';
  /** Iced (Japanese-style) recipes: grams of ice in the server. `water` is then the total (hot water + ice). */
  ice?: number;
  /** Copied from a roaster's product page (Library → Roasters). */
  roaster?: boolean;
}

export interface KasuyaOpts {
  balance: 'sweet' | 'standard' | 'bright';
  strength: 1 | 2 | 3;
}

export interface Setup {
  recipeId: string;
  dose: number;
  ratio: number;
  grind: number;
  grindNote: string;
  tempC: number;
  roast: Roast;
  beanId?: string;
  waterName: string;
  cups: number;
  kasuya: KasuyaOpts;
}

export interface Bean {
  id: string;
  name: string;
  roaster: string;
  origin: string;
  process: string;
  roastLevel: Roast;
  roastDate?: string; // yyyy-mm-dd
  priceSar?: number;
  weightG?: number;
  notes: string;
  /** The recipe to brew this bean with, e.g. the roaster's own. */
  recipeId?: string;
  createdAt: string;
  archived?: boolean;
}

export interface Brew {
  id: string;
  date: string; // ISO
  recipeId: string;
  recipeName: string;
  beanId?: string;
  dose: number;
  water: number;
  ratio: number;
  grind: number;
  grindNote: string;
  tempC: number;
  roast: Roast;
  waterName: string;
  totalTime?: number;
  rating?: number;
  tags: string[];
  notes: string;
  kasuya?: KasuyaOpts;
  /** grams of ice, for iced brews (included in `water`) */
  ice?: number;
}

export interface Settings {
  lang: Lang;
  theme: Theme;
  hijri: boolean;
  muted: boolean;
  vibrate: boolean;
  cupSize: number;
}

export interface AppData {
  version: 1;
  settings: Settings;
  setup: Setup;
  beans: Bean[];
  recipes: Recipe[]; // custom only
  brews: Brew[];
}
