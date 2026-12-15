import type { KasuyaOpts, L, Recipe, Step } from '../lib/types';

/** Grind scale used everywhere (index 0..5). */
export const GRIND: { name: L; like: L; size: number; v60: boolean }[] = [
  { name: { en: 'Extra fine', ar: 'ناعمة جدًا' }, like: { en: 'Like powdered sugar (espresso)', ar: 'مثل السكر البودرة (للإسبريسو)' }, size: 2, v60: false },
  { name: { en: 'Fine', ar: 'ناعمة' }, like: { en: 'Like fine table salt', ar: 'مثل ملح الطعام الناعم' }, size: 3.5, v60: false },
  { name: { en: 'Medium-fine', ar: 'متوسطة إلى ناعمة' }, like: { en: 'Like table salt', ar: 'مثل ملح الطعام' }, size: 5, v60: true },
  { name: { en: 'Medium', ar: 'متوسطة' }, like: { en: 'Like beach sand', ar: 'مثل رمل الشاطئ' }, size: 6.5, v60: true },
  { name: { en: 'Medium-coarse', ar: 'متوسطة إلى خشنة' }, like: { en: 'Like coarse sand', ar: 'مثل الرمل الخشن' }, size: 8, v60: true },
  { name: { en: 'Coarse', ar: 'خشنة' }, like: { en: 'Like coarse sea salt', ar: 'مثل ملح البحر الخشن' }, size: 10, v60: true },
];

/** Extra first prep step for iced recipes; {i} is the ice in grams. */
export const PREP_ICE: L = { en: 'Now put {i} g of ice in the empty server and set the V60 back on top. (After the rinse, so the rinse water does not melt it.)', ar: 'الآن ضع {i} غرامًا من الثلج في الإبريق الفارغ وأعد المقطّرة فوقه. (بعد الشطف، كي لا يذيبه ماء الشطف.)' };
/** Replaces the last prep step for iced recipes. */
export const PREP_TARE_ICE: L = { en: 'Put everything on the scale, ice included, and tare it to zero: the targets are hot water only.', ar: 'ضع كل شيء على الميزان، والثلج معه، واضبطه على الصفر: الأهداف للماء الساخن فقط.' };

export const PREP: L[] = [
  { en: 'Fold the paper filter along its seam and seat it in the V60.', ar: 'اثنِ الفلتر الورقي من خط الخياطة وثبّته داخل المقطّرة.' },
  { en: 'Rinse the filter with hot water to remove paper taste and preheat. Pour the rinse water away.', ar: 'اشطف الفلتر بماء ساخن لإزالة طعم الورق وتسخين المقطّرة، ثم تخلّص من ماء الشطف.' },
  { en: 'Add the ground coffee, shake it level and make a small well in the centre.', ar: 'أضف البن المطحون، وسوِّ سطحه بهزّة خفيفة، واصنع حفرة صغيرة في المنتصف.' },
  { en: 'Put everything on the scale and tare it to zero.', ar: 'ضع كل شيء على الميزان واضبطه على الصفر.' },
];

const hoffmannUltimate: Recipe = {
  id: 'hoffmann-ultimate',
  builtin: true,
  name: { en: 'The Ultimate V60', ar: 'تقنية V60 المثالية' },
  author: 'James Hoffmann',
  source: [
    { label: 'Hario USA write-up', url: 'https://www.hario-usa.com/blogs/recipes-and-more-from-friends/james-hoffmann-uitimate-v60-technique' },
    { label: 'Video', url: 'https://www.youtube.com/watch?v=AI4ynXzkSQo' },
  ],
  goodFor: { en: 'Clarity and sweetness, high extraction. A reliable everyday recipe for two cups.', ar: 'صفاء النكهة والحلاوة مع استخلاص عالٍ. وصفة يومية موثوقة لكوبين.' },
  description: {
    en: 'A big bloom, two decisive pours that keep the cone full and hot, then a stir and swirl to flatten the bed for an even drawdown.',
    ar: 'تزهير سخي، ثم صبّتان حاسمتان تُبقيان المقطّرة ممتلئة وساخنة، ثم تقليب وتدوير لتسوية طبقة البن حتى ينزل الماء بالتساوي.',
  },
  dose: 30,
  water: 500,
  tempC: 100,
  tempNote: { en: 'Just off the boil. "The hotter the better", especially for light roasts.', ar: 'بعد الغليان مباشرة. «كلما كان أسخن كان أفضل»، خصوصًا مع التحميص الفاتح.' },
  grind: 2,
  targetTime: 210,
  targetNote: { en: 'Drawdown finished by about 3:30.', ar: 'ينتهي نزول الماء قرابة الدقيقة 3:30.' },
  steps: [
    { at: 0, kind: 'bloom', to: 60, until: 10, text: { en: 'Bloom: pour 2× the coffee weight, then swirl until every ground is wet. Bloom up to 45 s.', ar: 'التزهير: اسكب ضعف وزن البن، ثم دوّر المقطّرة حتى يتشبع كل البن. اتركه حتى 45 ثانية.' } },
    { at: 45, kind: 'pour', to: 300, until: 75, text: { en: 'Pour to 60% of the water within 30 s. Keep the cone full: it keeps the slurry hot.', ar: 'اسكب حتى 60٪ من الماء خلال 30 ثانية. أبقِ المقطّرة ممتلئة لتحافظ على حرارتها.' } },
    { at: 75, kind: 'pour', to: 500, until: 105, text: { en: 'Pour the rest over 30 s, a little slower and gentler than before.', ar: 'اسكب الباقي خلال 30 ثانية، أبطأ وألطف قليلًا من الصبّة السابقة.' } },
    { at: 105, kind: 'stir', text: { en: 'Stir once clockwise and once anticlockwise with a spoon. Let it drain a little, then give a gentle swirl.', ar: 'قلّب بالملعقة مرة مع عقارب الساعة ومرة عكسها. اتركه ينزل قليلًا ثم دوّر المقطّرة بلطف.' } },
    { at: 120, kind: 'drawdown', text: { en: 'Let it draw down. The bed should finish flat.', ar: 'اترك الماء ينزل. يجب أن تنتهي طبقة البن مستوية.' } },
  ],
};

const hoffmannOneCup: Recipe = {
  id: 'hoffmann-1cup',
  builtin: true,
  name: { en: 'A Better 1-Cup V60', ar: 'V60 أفضل لكوب واحد' },
  author: 'James Hoffmann',
  source: [
    { label: 'Video', url: 'https://www.youtube.com/watch?v=1oB1oDrDkHM' },
    { label: 'Step transcription (cupd.app)', url: 'https://cupd.app/brew/hoffmann-v60' },
  ],
  goodFor: { en: 'A single cup that stays sweet: small pours keep the temperature up with a small dose.', ar: 'كوب واحد يبقى حلوًا: الصبّات الصغيرة تحافظ على الحرارة مع جرعة قليلة.' },
  description: {
    en: 'For 15 g of coffee. A bloom, then four equal 50 g pours with short pauses, and a gentle swirl at the end.',
    ar: 'لـ 15 غرامًا من البن: تزهير، ثم أربع صبّات متساوية كل منها 50 غرامًا مع توقفات قصيرة، وتدوير لطيف في النهاية.',
  },
  dose: 15,
  water: 250,
  tempC: 100,
  tempNote: { en: 'Just off the boil.', ar: 'بعد الغليان مباشرة.' },
  grind: 2,
  targetTime: 180,
  targetNote: { en: 'Drawdown finished at about 3:00.', ar: 'ينتهي نزول الماء قرابة الدقيقة 3:00.' },
  steps: [
    { at: 0, kind: 'bloom', to: 50, until: 8, text: { en: 'Bloom with 50 g. After 10–15 s give a gentle swirl.', ar: 'تزهير بـ 50 غرامًا. بعد 10–15 ثانية دوّر المقطّرة بلطف.' } },
    { at: 45, kind: 'pour', to: 100, until: 60, text: { en: 'Pour to 100 g by 1:00.', ar: 'اسكب حتى 100 غرام قبل 1:00.' } },
    { at: 70, kind: 'pour', to: 150, until: 80, text: { en: 'Pour to 150 g by 1:20.', ar: 'اسكب حتى 150 غرامًا قبل 1:20.' } },
    { at: 90, kind: 'pour', to: 200, until: 100, text: { en: 'Pour to 200 g by 1:40.', ar: 'اسكب حتى 200 غرام قبل 1:40.' } },
    { at: 110, kind: 'pour', to: 250, until: 120, text: { en: 'Last pour: to 250 g by 2:00.', ar: 'الصبّة الأخيرة: حتى 250 غرامًا قبل 2:00.' } },
    { at: 120, kind: 'swirl', text: { en: 'Gentle swirl, then let it draw down.', ar: 'دوّر بلطف ثم اترك الماء ينزل.' } },
  ],
};

const kasuya: Recipe = {
  id: 'kasuya-46',
  builtin: true,
  variant: 'kasuya',
  name: { en: '4:6 Method', ar: 'طريقة 4:6' },
  author: 'Tetsu Kasuya',
  source: [{ label: 'Philocoffea (official)', url: 'https://en.philocoffea.com/blogs/blog/coffee-brewing-method' }],
  goodFor: { en: 'Adjustable acidity/sweetness and strength without changing your grind. Forgiving and repeatable.', ar: 'تتحكم في الحمضية والحلاوة وفي قوة الكوب دون تغيير الطحنة. وصفة متسامحة وسهلة التكرار.' },
  description: {
    en: 'Five pours of equal size. The first 40% (two pours) sets the balance: a smaller first pour is sweeter, a larger one is brighter. The last 60% sets strength: more pours, stronger cup. Won the 2016 World Brewers Cup.',
    ar: 'خمس صبّات متساوية. أول 40٪ (صبّتان) تحدد التوازن: صبّة أولى أصغر تعطي حلاوة أكثر، وأكبر تعطي حمضية أوضح. آخر 60٪ تحدد القوة: كلما زاد عدد الصبّات زادت قوة الكوب. فازت ببطولة العالم للتحضير 2016.',
  },
  dose: 20,
  water: 300,
  tempC: 93,
  tempNote: { en: 'Kasuya: about 93 °C for light, 88 °C for medium, 83 °C for dark roasts.', ar: 'كاسويا: نحو 93° للتحميص الفاتح، و88° للمتوسط، و83° للغامق.' },
  grind: 5,
  targetTime: 210,
  targetNote: { en: 'Remove the dripper at 3:30. Pour again only when the previous pour has almost drained.', ar: 'ارفع المقطّرة عند 3:30. لا تصبّ من جديد إلا بعد أن يكاد ماء الصبّة السابقة ينزل كله.' },
  notes: [
    { en: 'For dark roasts, Kasuya suggests starting with two strength pours to keep the cup lighter.', ar: 'مع التحميص الغامق ينصح كاسويا بالبدء بصبّتين للقوة حتى يبقى الكوب أخف.' },
    { en: 'Use soft water: 30–50 mg/L hardness is recommended.', ar: 'استخدم ماءً يسرًا: يُنصح بعُسر بين 30 و50 ملغ/لتر.' },
  ],
  steps: [], // generated by kasuyaSteps()
};

const rao: Recipe = {
  id: 'rao',
  builtin: true,
  name: { en: 'Rao V60', ar: 'V60 على طريقة راو' },
  author: 'Scott Rao',
  source: [
    { label: 'scottrao.com: V60 video', url: 'https://www.scottrao.com/blog/2017/9/14/v60-video' },
    { label: 'scottrao.com: Why spin the slurry?', url: 'https://www.scottrao.com/blog/2019/1/8/why-spin-the-slurry' },
    { label: 'Step write-up (gota.cafe)', url: 'https://gota.cafe/en/recipes/v60-02/scott-rao-v60' },
  ],
  goodFor: { en: 'Even, high extraction with few pours: a clean, sweet, full cup. Best with 20–22 g doses.', ar: 'استخلاص متجانس وعالٍ بعدد قليل من الصبّات: كوب نظيف وحلو وممتلئ. الأفضل مع جرعات 20–22 غرامًا.' },
  description: {
    en: 'Wet every particle in the bloom, then only two main pours to keep the average temperature high, and a final gentle spin ("Rao spin") to flatten the bed and stop channelling.',
    ar: 'بلّل كل حبيبة في التزهير، ثم صبّتان رئيسيتان فقط لتبقى الحرارة عالية، وفي النهاية لفّة لطيفة («لفّة راو») تسوّي طبقة البن وتمنع تكوّن القنوات.',
  },
  dose: 20,
  water: 340,
  tempC: 96,
  tempNote: { en: 'Hot water; about 96 °C.', ar: 'ماء ساخن؛ نحو 96°.' },
  grind: 2,
  targetTime: 210,
  targetNote: { en: 'Finish around 3:00–3:30.', ar: 'الانتهاء قرابة 3:00–3:30.' },
  notes: [
    { en: 'Rao advises against much smaller doses (they need finer grinds and lose heat) and against more than two main pours.', ar: 'ينصح راو بعدم تقليل الجرعة كثيرًا (تحتاج طحنة أنعم وتفقد الحرارة) وبعدم زيادة الصبّات الرئيسية عن اثنتين.' },
  ],
  steps: [
    { at: 0, kind: 'bloom', to: 60, until: 10, text: { en: 'Prewet with about 3× the coffee weight. Stir or spin gently so no grounds stay dry.', ar: 'بلّل بنحو ثلاثة أضعاف وزن البن. قلّب أو دوّر بلطف حتى لا يبقى بن جاف.' } },
    { at: 45, kind: 'pour', to: 250, until: 70, text: { en: 'Main pour to 250 g: steady and centred.', ar: 'الصبّة الرئيسية حتى 250 غرامًا: ثابتة وفي المنتصف.' } },
    { at: 90, kind: 'pour', to: 340, until: 105, text: { en: 'Pour the rest of the water.', ar: 'اسكب بقية الماء.' } },
    { at: 105, kind: 'swirl', text: { en: 'Rao spin: one gentle spin of the brewer to flatten the bed.', ar: 'لفّة راو: لفّة واحدة لطيفة للمقطّرة لتسوية طبقة البن.' } },
    { at: 115, kind: 'drawdown', text: { en: 'Let it draw down.', ar: 'اترك الماء ينزل.' } },
  ],
};

const hario: Recipe = {
  id: 'hario-official',
  builtin: true,
  name: { en: 'Hario Official (Beginner)', ar: 'وصفة هاريو الرسمية (للمبتدئين)' },
  author: 'Hario',
  source: [{ label: 'HARIO recipe card (2024)', url: 'https://indijana.rs/wp-content/uploads/2024/10/202408-HARIO-Recipe-cards.pdf' }],
  goodFor: { en: 'The simplest start: a short bloom and one slow, continuous pour. Great while you learn your grinder.', ar: 'أبسط بداية: تزهير قصير ثم صبّة واحدة بطيئة ومتواصلة. ممتازة وأنت تتعرّف على طاحونتك.' },
  description: {
    en: "Hario's own card for the V60: 18–20 g of coffee, 300 mL at 93 °C, a 30-second bloom and one pour up to 300, then remove the dripper at 2:30.",
    ar: 'بطاقة هاريو الرسمية للمقطّرة: 18–20 غرامًا من البن، و300 مل عند 93°، وتزهير 30 ثانية ثم صبّة واحدة حتى 300، وارفع المقطّرة عند 2:30.',
  },
  dose: 20,
  water: 300,
  tempC: 93,
  grind: 2,
  targetTime: 150,
  targetNote: { en: 'Remove the V60 at 2:30 (total 2–3 minutes).', ar: 'ارفع المقطّرة عند 2:30 (المدة الكلية 2–3 دقائق).' },
  steps: [
    { at: 0, kind: 'bloom', to: 40, until: 8, text: { en: 'Pour 40 g, making sure all the coffee is wet. Let it bloom for 30 s.', ar: 'اسكب 40 غرامًا وتأكد أن كل البن تبلّل. اتركه يزهر 30 ثانية.' } },
    { at: 30, kind: 'pour', to: 300, text: { en: 'Pour slowly in small circles until the scale reads the total.', ar: 'اسكب ببطء في دوائر صغيرة حتى يصل الميزان إلى الكمية الكاملة.' } },
    { at: 150, kind: 'remove', text: { en: 'Remove the V60 now, then give the server a careful swirl.', ar: 'ارفع المقطّرة الآن، ثم دوّر الإبريق بحذر.' } },
  ],
};


const QAVA_HOT = 'https://qavashop.com/ar/academy/post/how-to-brew-the-perfect-v60';
const QAVA_ICED = 'https://qavashop.com/ar/academy/post/cool-brews-at-home-top-iced-v60-recipes-for-coffee-enthusiasts';

const qava: Recipe = {
  id: 'qava-115',
  builtin: true,
  name: { en: 'Qava 1:15', ar: 'وصفة كافا 1:15' },
  author: 'Qava Academy (Saudi Arabia)',
  source: [{ label: 'Qava Academy: How to brew the perfect V60 (Arabic)', url: QAVA_HOT }],
  goodFor: { en: 'A fuller, stronger everyday cup at 1:15 in four pours: the style many Saudi specialty cafés serve.', ar: 'كوب يومي أقوى وأغنى بوزنية 1:15 على أربع صبّات: الأسلوب الذي تقدّمه كثير من المقاهي المختصة في السعودية.' },
  description: {
    en: 'Qava’s hot V60: 22 g at a medium grind, a 44 g bloom for 30 s, then pours to 190, 275 and 330 g with water at 90–96 °C. One cup usually takes about three minutes.',
    ar: 'وصفة كافا للـ V60 الحار: 22 غرامًا بطحنة متوسطة، ترطيب مسبق 44 مل لمدة 30 ثانية، ثم الصبّات حتى 190 و275 و330 مل بماء 90–96°. يستغرق الكوب الواحد عادةً نحو ثلاث دقائق.',
  },
  dose: 22,
  water: 330,
  tempC: 93,
  tempNote: { en: 'Qava: 90–96 °C; 96–100 °C for light roasts, 87–88 °C for dark roasts.', ar: 'كافا: 90–96°؛ و96–100° للتحميص الفاتح، و87–88° للتحميص الغامق.' },
  grind: 3,
  targetTime: 180,
  targetNote: { en: 'About 3:00 for one cup.', ar: 'نحو 3:00 للكوب الواحد.' },
  notes: [
    { en: 'Qava gives the bloom time and the pour targets but not the times of the later pours. The app spaces them about 35 s apart as a guide: pour when the level has dropped.', ar: 'تذكر كافا زمن الترطيب المسبق وأهداف الصبّات دون توقيت الصبّات اللاحقة. يوزّعها التطبيق كل 35 ثانية تقريبًا كدليل: اسكب عندما ينخفض مستوى الماء.' },
  ],
  steps: [
    { at: 0, kind: 'bloom', to: 44, until: 10, text: { en: 'Bloom: pour 44 g slowly and evenly in circles. Wait 30 s.', ar: 'الترطيب المسبق: اسكب 44 غرامًا ببطء وبشكل دائري ومتساوٍ. انتظر 30 ثانية.' } },
    { at: 30, kind: 'pour', to: 190, until: 50, text: { en: 'Second pour, slow circles, up to 190 g.', ar: 'الصبّة الثانية بدوائر بطيئة حتى 190 غرامًا.' } },
    { at: 65, kind: 'pour', to: 275, until: 80, text: { en: 'Third pour up to 275 g, once the level has dropped.', ar: 'الصبّة الثالثة حتى 275 غرامًا بعد أن ينخفض مستوى الماء.' } },
    { at: 100, kind: 'pour', to: 330, until: 115, text: { en: 'Fourth pour up to 330 g.', ar: 'الصبّة الرابعة حتى 330 غرامًا.' } },
    { at: 115, kind: 'drawdown', text: { en: 'Let it draw down. If it is very slow, a gentle stir helps the water through.', ar: 'اترك الماء ينزل. إن كان بطيئًا جدًا فتحريك خفيف يساعد الماء على المرور.' } },
  ],
};

const qavaIced: Recipe = {
  id: 'qava-iced',
  builtin: true,
  name: { en: 'Iced V60 (Japanese-style)', ar: 'V60 بارد (على الطريقة اليابانية)' },
  author: 'Qava Academy (Saudi Arabia)',
  source: [{ label: 'Qava Academy: Iced V60 recipes (Arabic)', url: QAVA_ICED }],
  goodFor: { en: 'Hot days. Brewing hot straight onto ice keeps the aromatics and gives a bright, sweet, ready-to-drink iced coffee in three minutes.', ar: 'الأيام الحارة. الاستخلاص الساخن مباشرة فوق الثلج يحفظ الروائح ويعطي قهوة مثلجة مشرقة وحلوة وجاهزة خلال ثلاث دقائق.' },
  description: {
    en: 'Put the ice in the server and brew onto it: 26 g of coffee, 286 g of hot water and 130 g of ice for a 1:16 final cup (about two-thirds hot water, one-third ice). Grind a step or two finer than for hot V60, like fine salt.',
    ar: 'ضع الثلج في الإبريق واستخلص فوقه: 26 غرامًا من البن و286 غرامًا من الماء الساخن و130 غرامًا من الثلج لكوب نهائي بنسبة 1:16 (نحو ثلثين ماء ساخن وثلث ثلج). اطحن أنعم بدرجة أو درجتين من الـ V60 الحار، كالملح الناعم.',
  },
  dose: 26,
  water: 416,
  ice: 130,
  tempC: 93,
  tempNote: { en: 'Qava: 90–96 °C.', ar: 'كافا: 90–96°.' },
  grind: 2,
  targetTime: 165,
  targetNote: { en: 'Total brew time 2:30–3:00.', ar: 'زمن الاستخلاص الكلي 2:30–3:00.' },
  notes: [
    { en: 'Bloom with twice the coffee weight for 30–45 s, then split the rest of the water into three or four pours and keep the cone half to two-thirds full. Avoid heavy stirring.', ar: 'رطّب مسبقًا بضعف وزن البن لمدة 30–45 ثانية، ثم قسّم بقية الماء على ثلاث أو أربع صبّات وأبقِ القمع ممتلئًا بين النصف والثلثين. تجنّب التحريك الزائد.' },
    { en: 'Watery? Use a little less ice, make ice cubes from coffee, or finish pouring by 2:15 so hot water spends less time on the ice.', ar: 'مائية؟ قلّل الثلج قليلًا، أو اصنع مكعبات ثلج من القهوة، أو أنهِ الصب قبل 2:15 ليقلّ تلامس الماء الساخن مع الثلج.' },
    { en: 'Qava gives a 30–45 s bloom and a 2:15 pour finish; the app splits the rest into three equal pours 35 s apart as a guide.', ar: 'تذكر كافا ترطيبًا مسبقًا 30–45 ثانية وإنهاء الصب قبل 2:15؛ ويقسّم التطبيق الباقي على ثلاث صبّات متساوية كل 35 ثانية كدليل.' },
  ],
  steps: [
    { at: 0, kind: 'bloom', to: 52, until: 10, text: { en: 'Bloom with 52 g (twice the coffee). Swirl gently so every ground is wet. Wait 30–45 s.', ar: 'الترطيب المسبق بـ 52 غرامًا (ضعف وزن البن). دوّر بلطف حتى يتشبع كل البن. انتظر 30–45 ثانية.' } },
    { at: 45, kind: 'pour', to: 130, until: 60, text: { en: 'Pour gently and steadily to 130 g. Keep the cone half to two-thirds full.', ar: 'اسكب برفق وثبات حتى 130 غرامًا. أبقِ القمع ممتلئًا بين النصف والثلثين.' } },
    { at: 80, kind: 'pour', to: 208, until: 95, text: { en: 'Pour to 208 g.', ar: 'اسكب حتى 208 غرامًا.' } },
    { at: 115, kind: 'pour', to: 286, until: 130, text: { en: 'Last pour to 286 g. Finish pouring by 2:15.', ar: 'الصبّة الأخيرة حتى 286 غرامًا. أنهِ الصب قبل 2:15.' } },
    { at: 130, kind: 'drawdown', text: { en: 'Let it drip onto the ice. Then swirl the server to melt the last ice and pour into a chilled glass.', ar: 'اتركها تقطر فوق الثلج. ثم دوّر الإبريق لإذابة ما تبقى من الثلج واسكبها في كوب زجاجي مبرّد.' } },
  ],
};

export const BUILTIN_RECIPES: Recipe[] = [hoffmannUltimate, kasuya, rao, hario, hoffmannOneCup, qava, qavaIced];

/** Generate 4:6 pours for the original 20 g / 300 g recipe. */
export function kasuyaSteps(o: KasuyaOpts, water = 300): Step[] {
  const first = water * 0.4;
  const split = o.balance === 'sweet' ? [5 / 12, 7 / 12] : o.balance === 'bright' ? [7 / 12, 5 / 12] : [0.5, 0.5];
  const p1 = first * split[0];
  const times = o.strength === 3 ? [90, 135, 165] : o.strength === 2 ? [90, 135] : [90];
  const each = (water * 0.6) / o.strength;
  const steps: Step[] = [
    { at: 0, kind: 'bloom', to: p1, until: 10, text: { en: 'Pour 1 (balance). This first pour also blooms the coffee.', ar: 'الصبّة 1 (التوازن). هذه الصبّة هي التزهير أيضًا.' } },
    { at: 45, kind: 'pour', to: first, until: 55, text: { en: 'Pour 2 (balance). Together with pour 1 this is 40% of the water.', ar: 'الصبّة 2 (التوازن). مع الصبّة الأولى تكتمل 40٪ من الماء.' } },
  ];
  times.forEach((t, i) => {
    steps.push({
      at: t,
      kind: 'pour',
      to: first + each * (i + 1),
      until: t + 10,
      text: { en: `Strength pour ${i + 1} of ${o.strength}. Pour when the bed has almost drained.`, ar: `صبّة القوة ${i + 1} من ${o.strength}. اسكب عندما يكاد الماء ينزل كله.` },
    });
  });
  steps.push({ at: 210, kind: 'remove', text: { en: 'Remove the dripper, even if it is still dripping.', ar: 'ارفع المقطّرة حتى لو كانت ما تزال تقطّر.' } });
  return steps;
}

export function recipeSteps(r: Recipe, k?: KasuyaOpts): Step[] {
  if (r.variant === 'kasuya') return kasuyaSteps(k ?? { balance: 'standard', strength: 3 }, r.water);
  return r.steps;
}
