import type { L } from '../lib/types';

export type Lever = 'grind' | 'temp' | 'ratio' | 'pour' | 'agitation' | 'time';

export const LEVERS: Record<Lever, L> = {
  grind: { en: 'Grind', ar: 'الطحنة' },
  temp: { en: 'Temperature', ar: 'الحرارة' },
  ratio: { en: 'Ratio', ar: 'النسبة' },
  pour: { en: 'Pouring', ar: 'الصبّ' },
  agitation: { en: 'Agitation', ar: 'الحركة' },
  time: { en: 'Brew time', ar: 'زمن التحضير' },
};

export interface Fix { lever: Lever; change: L; why: L }
export interface Problem {
  id: string;
  label: L;
  diagnosis: L;
  fixes: Fix[];
}

export const PROBLEMS: Problem[] = [
  {
    id: 'sour',
    label: { en: 'Too sour', ar: 'حامض جدًا' },
    diagnosis: {
      en: 'Under-extracted. Acids dissolve first and sugars later; you stopped before enough sweetness came out. Sour, sharp, salty and short in the mouth, like an unripe fruit.',
      ar: 'استخلاص ناقص. الأحماض تذوب أولًا ثم السكريات؛ توقفت قبل أن تخرج الحلاوة الكافية. الطعم حامض وحاد ومالح وقصير، كفاكهة لم تنضج.',
    },
    fixes: [
      { lever: 'grind', change: { en: 'Grind finer (one or two steps).', ar: 'نعّم الطحنة (درجة أو درجتين).' }, why: { en: 'Smaller particles have more surface and slow the flow, so water extracts more.', ar: 'الحبيبات الأصغر لها مساحة سطح أكبر وتبطئ الماء، فيستخلص أكثر.' } },
      { lever: 'temp', change: { en: 'Use hotter water (up to boiling for light roasts).', ar: 'استخدم ماءً أسخن (حتى الغليان مع التحميص الفاتح).' }, why: { en: 'Hotter water dissolves sugars and heavier compounds faster.', ar: 'الماء الأسخن يذيب السكريات والمركبات الأثقل أسرع.' } },
      { lever: 'agitation', change: { en: 'Swirl after the bloom and after the last pour.', ar: 'دوّر المقطّرة بعد التزهير وبعد آخر صبّة.' }, why: { en: 'It wets dry pockets and evens out the bed, so all the coffee extracts.', ar: 'يبلّل الجيوب الجافة ويسوّي الطبقة، فيُستخلص كل البن.' } },
      { lever: 'ratio', change: { en: 'Try a slightly longer ratio (e.g. 1:15 → 1:16).', ar: 'جرّب نسبة أطول قليلًا (مثلًا 1:15 ← 1:16).' }, why: { en: 'More water per gram of coffee extracts a bit more.', ar: 'ماء أكثر لكل غرام من البن يستخلص أكثر قليلًا.' } },
    ],
  },
  {
    id: 'bitter',
    label: { en: 'Too bitter', ar: 'مرّ جدًا' },
    diagnosis: {
      en: 'Over-extracted, or a dark roast with too much heat. Late, heavy compounds take over: harsh, lingering bitterness.',
      ar: 'استخلاص زائد، أو تحميص غامق مع حرارة عالية. المركبات الثقيلة المتأخرة تطغى: مرارة قاسية تبقى في الفم.',
    },
    fixes: [
      { lever: 'grind', change: { en: 'Grind coarser.', ar: 'خشّن الطحنة.' }, why: { en: 'Less surface and faster flow mean less extraction.', ar: 'مساحة سطح أقل ونزول أسرع يعنيان استخلاصًا أقل.' } },
      { lever: 'temp', change: { en: 'Drop the temperature 2–4 °C (more for dark roasts).', ar: 'اخفض الحرارة 2–4° (أكثر مع التحميص الغامق).' }, why: { en: 'Cooler water pulls fewer bitter compounds.', ar: 'الماء الأبرد يسحب مركبات مرة أقل.' } },
      { lever: 'time', change: { en: 'Aim for a shorter total time.', ar: 'استهدف زمنًا كليًا أقصر.' }, why: { en: 'Less contact time, less extraction.', ar: 'تلامس أقل يعني استخلاصًا أقل.' } },
      { lever: 'agitation', change: { en: 'Stir and swirl less.', ar: 'قلّل التقليب والتدوير.' }, why: { en: 'Agitation speeds extraction and can push fines into the paper.', ar: 'الحركة تسرّع الاستخلاص وقد تدفع الناعم إلى الفلتر.' } },
    ],
  },
  {
    id: 'weak',
    label: { en: 'Weak / watery', ar: 'خفيف / مائي' },
    diagnosis: {
      en: 'Strength is about how much coffee is dissolved in the cup. Weak means too much water for the coffee, or too little extraction.',
      ar: 'القوة هي كمية القهوة الذائبة في الكوب. الخفة تعني ماءً كثيرًا بالنسبة للبن، أو استخلاصًا قليلًا.',
    },
    fixes: [
      { lever: 'ratio', change: { en: 'Use more coffee: a shorter ratio (1:17 → 1:15).', ar: 'استخدم بنًا أكثر: نسبة أقصر (1:17 ← 1:15).' }, why: { en: 'The most direct lever for strength.', ar: 'أقوى أداة مباشرة للتحكم في القوة.' } },
      { lever: 'grind', change: { en: 'Grind a little finer.', ar: 'نعّم الطحنة قليلًا.' }, why: { en: 'More extraction also means more dissolved coffee.', ar: 'استخلاص أكثر يعني قهوة ذائبة أكثر أيضًا.' } },
      { lever: 'pour', change: { en: 'In 4:6, split the last 60% into more pours.', ar: 'في طريقة 4:6 قسّم آخر 60٪ على صبّات أكثر.' }, why: { en: 'Kasuya: more pours give a stronger cup.', ar: 'كاسويا: صبّات أكثر تعطي كوبًا أقوى.' } },
      { lever: 'ratio', change: { en: 'Iced V60: use a little less ice, or ice cubes made from coffee, and finish pouring by 2:15.', ar: 'الـ V60 البارد: قلّل الثلج قليلًا أو استخدم مكعبات ثلج من القهوة، وأنهِ الصب قبل 2:15.' }, why: { en: 'Qava: the ice is part of the water, and the less time hot water spends on it, the less it melts.', ar: 'كافا: الثلج جزء من الماء، وكلما قلّ تلامس الماء الساخن معه قلّ ذوبانه.' } },
    ],
  },
  {
    id: 'strong',
    label: { en: 'Too strong / heavy', ar: 'قوي / ثقيل جدًا' },
    diagnosis: {
      en: 'Too much dissolved coffee for your taste. It can be perfectly extracted and still too intense.',
      ar: 'قهوة ذائبة أكثر مما تحب. قد يكون الاستخلاص ممتازًا ويبقى الكوب قويًا أكثر من اللازم.',
    },
    fixes: [
      { lever: 'ratio', change: { en: 'Use a longer ratio (1:15 → 1:16.5), or add a little hot water to the cup.', ar: 'استخدم نسبة أطول (1:15 ← 1:16.5)، أو أضف قليلًا من الماء الساخن للكوب.' }, why: { en: 'Dilution changes strength without changing extraction balance.', ar: 'التخفيف يغيّر القوة دون أن يغيّر توازن الاستخلاص.' } },
      { lever: 'pour', change: { en: 'In 4:6, use fewer strength pours.', ar: 'في طريقة 4:6 استخدم صبّات قوة أقل.' }, why: { en: 'Kasuya: fewer pours give a lighter cup.', ar: 'كاسويا: صبّات أقل تعطي كوبًا أخف.' } },
    ],
  },
  {
    id: 'astringent',
    label: { en: 'Astringent / dry', ar: 'قابض / يجفف الفم' },
    diagnosis: {
      en: 'A drying, chalky feeling on the tongue and gums, like strong black tea. Usually uneven extraction: some coffee over-extracted (channels, fines), some under.',
      ar: 'إحساس بالجفاف أو الطباشيرية على اللسان واللثة، كالشاي الأسود الثقيل. غالبًا استخلاص غير متجانس: جزء زائد (قنوات وناعم) وجزء ناقص.',
    },
    fixes: [
      { lever: 'grind', change: { en: 'Grind a little coarser and check your grinder makes few fines.', ar: 'خشّن الطحنة قليلًا وتأكد أن طاحونتك لا تنتج ناعمًا كثيرًا.' }, why: { en: 'Fines over-extract and clog the paper.', ar: 'الناعم يُستخلص أكثر من اللازم ويسدّ الفلتر.' } },
      { lever: 'pour', change: { en: 'Pour gently in the centre; avoid blasting the paper walls.', ar: 'اسكب بلطف في المنتصف؛ تجنّب ضرب جدران الفلتر بقوة.' }, why: { en: 'Water running down the walls bypasses the coffee and forms channels.', ar: 'الماء المنساب على الجدران يتجاوز البن ويصنع قنوات.' } },
      { lever: 'agitation', change: { en: 'Finish with one gentle swirl so the bed ends flat.', ar: 'اختم بتدوير لطيف واحد لتنتهي الطبقة مستوية.' }, why: { en: 'A flat bed extracts evenly.', ar: 'الطبقة المستوية تُستخلص بالتساوي.' } },
      { lever: 'temp', change: { en: 'With dark roasts, drop the temperature.', ar: 'مع التحميص الغامق اخفض الحرارة.' }, why: { en: 'Dark roasts release harsh compounds easily.', ar: 'التحميص الغامق يُطلق مركبات قاسية بسهولة.' } },
    ],
  },
  {
    id: 'flat',
    label: { en: 'Flat / hollow', ar: 'باهت / مجوّف' },
    diagnosis: {
      en: 'Little sweetness or aroma, a "hole" in the middle of the taste. Often stale coffee, too-pure water, or low brewing temperature.',
      ar: 'حلاوة ورائحة قليلة، كأن في منتصف الطعم «فراغًا». غالبًا بن قديم، أو ماء نقي جدًا، أو حرارة منخفضة.',
    },
    fixes: [
      { lever: 'temp', change: { en: 'Brew hotter and keep the cone full during pours.', ar: 'حضّر بحرارة أعلى وأبقِ المقطّرة ممتلئة أثناء الصبّ.' }, why: { en: 'Heat brings out sweetness and aromatics.', ar: 'الحرارة تُخرج الحلاوة والعطريات.' } },
      { lever: 'grind', change: { en: 'Grind a little finer.', ar: 'نعّم الطحنة قليلًا.' }, why: { en: 'Hollow is often mild under-extraction.', ar: 'الإحساس بالفراغ غالبًا استخلاص ناقص خفيف.' } },
      { lever: 'time', change: { en: 'Check the roast date and your water (see Water).', ar: 'تحقّق من تاريخ التحميص ومن الماء (انظر قسم الماء).' }, why: { en: 'Beans fade after about 6 weeks; water with almost no minerals extracts poorly.', ar: 'البن يفقد نكهته بعد نحو 6 أسابيع؛ والماء شبه الخالي من المعادن يستخلص بشكل ضعيف.' } },
    ],
  },
  {
    id: 'fast',
    label: { en: 'Drawdown too fast', ar: 'النزول سريع جدًا' },
    diagnosis: {
      en: 'Water passes too quickly to extract enough; usually tastes sour or thin.',
      ar: 'يمر الماء بسرعة لا تكفي للاستخلاص؛ غالبًا يكون الطعم حامضًا أو خفيفًا.',
    },
    fixes: [
      { lever: 'grind', change: { en: 'Grind finer.', ar: 'نعّم الطحنة.' }, why: { en: 'Finer particles pack tighter and slow the flow.', ar: 'الحبيبات الأنعم تتراص أكثر وتبطئ النزول.' } },
      { lever: 'pour', change: { en: 'Pour more slowly and lower to the bed.', ar: 'اسكب أبطأ وأقرب إلى سطح البن.' }, why: { en: 'Gentle pours keep the bed intact.', ar: 'الصبّ اللطيف يحافظ على تماسك الطبقة.' } },
    ],
  },
  {
    id: 'slow',
    label: { en: 'Drawdown too slow', ar: 'النزول بطيء جدًا' },
    diagnosis: {
      en: 'The bed clogs: too fine, too many fines, or heavy agitation pushed fines into the paper. Usually tastes bitter or dry.',
      ar: 'طبقة البن مسدودة: طحنة ناعمة جدًا، أو ناعم كثير، أو حركة قوية دفعت الناعم إلى الفلتر. غالبًا يكون الطعم مرًا أو قابضًا.',
    },
    fixes: [
      { lever: 'grind', change: { en: 'Grind coarser.', ar: 'خشّن الطحنة.' }, why: { en: 'Bigger gaps let water through.', ar: 'الفراغات الأكبر تسمح للماء بالمرور.' } },
      { lever: 'agitation', change: { en: 'Swirl gently instead of stirring hard.', ar: 'دوّر بلطف بدلًا من التقليب القوي.' }, why: { en: 'Hard stirring sends fines to the bottom where they clog the paper.', ar: 'التقليب القوي يُنزل الناعم إلى القاع فيسدّ الفلتر.' } },
      { lever: 'temp', change: { en: 'Hotter water flows a little faster.', ar: 'الماء الأسخن ينزل أسرع قليلًا.' }, why: { en: 'Hoffmann: "the higher the temperature, the faster the drawdown".', ar: 'هوفمان: «كلما ارتفعت الحرارة كان النزول أسرع».' } },
      { lever: 'grind', change: { en: 'Brewing more than one cup? Grind coarser for the bigger dose.', ar: 'تحضّر أكثر من كوب؟ خشّن الطحنة مع الكمية الأكبر.' }, why: { en: 'Qava: a deeper bed of coffee takes longer to drain.', ar: 'كافا: طبقة البن الأعمق تحتاج وقتًا أطول لينزل الماء.' } },
      { lever: 'grind', change: { en: 'A muddy layer on top? Check the grinder: clean it, or sieve out chaff and fines.', ar: 'طبقة طينية في القمع؟ افحص المطحنة: نظّفها، أو انخل القشور والناعم.' }, why: { en: 'Qava: an uneven grind or chaff clogs the paper and stalls the brew.', ar: 'كافا: الطحنة غير المتجانسة أو القشور تسدّ الفلتر وتبطئ الاستخلاص.' } },
    ],
  },
  {
    id: 'cold',
    label: { en: 'Not hot enough', ar: 'القهوة ليست ساخنة' },
    diagnosis: {
      en: 'Cold equipment steals the heat. Water poured at 94 °C into a cold dripper, server and cup can end up around 65–70 °C.',
      ar: 'الأدوات الباردة تسرق الحرارة. الماء المصبوب عند 94° في مقطّرة وإبريق وكوب باردة قد ينتهي عند 65–70° تقريبًا.',
    },
    fixes: [
      { lever: 'temp', change: { en: 'Preheat the dripper, server and cup with hot water before you brew.', ar: 'سخّن المقطّرة والإبريق والكوب بماء ساخن قبل التحضير.' }, why: { en: 'Qava: warm equipment keeps the brew near the temperature you poured.', ar: 'كافا: الأدوات الدافئة تُبقي القهوة قريبة من حرارة الصب.' } },
      { lever: 'temp', change: { en: 'Use the filter-rinse water to warm the server, then pour it away.', ar: 'استخدم ماء شطف الفلتر لتسخين الإبريق، ثم تخلّص منه.' }, why: { en: 'You already make this water; it costs nothing extra.', ar: 'هذا الماء تسخّنه أصلًا، فلا كلفة إضافية.' } },
    ],
  },
];

/** Map a post-brew rating + tags to likely problems. */
export function suggestProblems(rating: number, tags: string[]): string[] {
  const out = new Set<string>();
  if (tags.includes('sour')) out.add('sour');
  if (tags.includes('bitter')) out.add('bitter');
  if (tags.includes('watery')) out.add('weak');
  if (tags.includes('harsh')) out.add('astringent');
  if (tags.includes('flat')) out.add('flat');
  if (out.size === 0 && rating <= 3) out.add('flat');
  return [...out];
}
