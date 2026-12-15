import type { L } from '../lib/types';

export interface WaterBrand {
  id: string;
  name: L;
  source: L;
  tds?: number;
  ph?: number;
  ca?: number;
  mg?: number;
  na?: number;
  hco3?: number;
  ref: { label: string; url: string }[];
  verdict: L;
}

export const SCA = { tds: [75, 250], tdsTarget: 150, hardness: [17, 85], hardnessTarget: 68, alk: 40, ph: [6.5, 7.5], na: 10 } as const;

export const BRANDS: WaterBrand[] = [
  {
    id: 'berain',
    name: { en: 'Berain', ar: 'بيرين' },
    source: { en: 'Groundwater, Saudi Arabia', ar: 'مياه جوفية، السعودية' },
    tds: 145, ph: 8, ca: 22, mg: 3, na: 17, hco3: 50,
    ref: [{ label: 'PickAqua label data', url: 'https://pickaqua.com/water/5619-berain/' }],
    verdict: {
      en: 'Close to the SCA middle on TDS, with useful calcium and moderate bicarbonate (≈41 mg/L as CaCO₃, right at the SCA alkalinity target). A good everyday pour-over water on paper; magnesium is low, so cups can be a little less vivid.',
      ar: 'قريبة من منتصف نطاق SCA في الأملاح الذائبة، فيها كالسيوم مفيد وبيكربونات معتدلة (≈41 ملغ/لتر ككربونات كالسيوم، عند هدف القلوية تمامًا). على الورق ماء جيد للقهوة المقطّرة اليومية؛ المغنيسيوم منخفض فقد يكون الكوب أقل حيوية قليلًا.',
    },
  },
  {
    id: 'nova',
    name: { en: 'Nova', ar: 'نوفا' },
    source: { en: 'Deep wells, Al-Saad area (Health Water Bottling Co.)', ar: 'آبار عميقة، منطقة السعد (شركة مياه الصحة)' },
    tds: 120, ph: 7.4, ca: 10, mg: 4.5, na: 17,
    ref: [
      { label: 'Label summary (OfficeSupply)', url: 'https://officesupply.sa/en/nova-water-guide-officesupply/' },
      { label: '54-brand study', url: 'https://www.scribd.com/document/983095073/v5-210-218' },
    ],
    verdict: {
      en: 'Soft, low-mineral water inside the SCA TDS range but at the lower end of hardness. Light roasts taste clean and bright; if cups feel thin, try a brand with more calcium/magnesium or blend.',
      ar: 'ماء يسر قليل المعادن، داخل نطاق SCA للأملاح الذائبة لكن في الطرف الأدنى للعُسر. التحميص الفاتح يكون نظيفًا ومشرقًا؛ وإن شعرت بأن الكوب خفيف فجرّب علامة فيها كالسيوم ومغنيسيوم أكثر أو امزج نوعين.',
    },
  },
];

export const STUDY: L = {
  en: 'A 2020 lab study of 20 Saudi brands (including Aquafina, Berain, Hana, Nova, Safa and Tania) found most labels give TDS between 100 and 135 mg/L, but measured values ranged from 47 to 173 mg/L, and many minerals differed from the label. Most Saudi bottled waters are treated groundwater or desalinated water with minerals added back, so they are soft to moderately hard. That is a good starting point for pour-over, but read your own label.',
  ar: 'وجدت دراسة مخبرية عام 2020 على 20 علامة سعودية (منها أكوافينا وبيرين وهنا ونوفا وصفا وتانيا) أن معظم الملصقات تذكر أملاحًا ذائبة بين 100 و135 ملغ/لتر، لكن القيم المقيسة تراوحت بين 47 و173 ملغ/لتر، واختلفت معادن كثيرة عن الملصق. معظم المياه المعبأة في السعودية مياه جوفية معالجة أو محلّاة أُعيدت إليها المعادن، فهي يسرة إلى متوسطة العُسر. وهذه بداية جيدة للقهوة المقطّرة، لكن اقرأ ملصق عبوتك.',
};

export const STUDY_REF = { label: 'Dablool et al. 2020, AJEST', url: 'https://academicjournals.org/journal/AJEST/article-full-text-pdf/643279564406' };

export function hardnessCaCO3(ca = 0, mg = 0) { return ca * 2.497 + mg * 4.118; }
export function alkalinityCaCO3(hco3 = 0) { return hco3 * 0.82; }
