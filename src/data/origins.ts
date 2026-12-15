import type { L } from '../lib/types';

export interface StartParams { ratio: number; temp: [number, number]; grind: number; note: L }

export interface Origin {
  id: string;
  name: L;
  regions: L;
  altitude: string; // metres
  varieties: string;
  processes: L;
  profile: L;
  notes: L[]; // flavour tags
  v60: L;
  start: StartParams;
  hue: string;
  featured?: boolean;
  history?: L;
}

export const ORIGINS: Origin[] = [
  {
    id: 'saudi', featured: true, hue: '#3F6A45',
    name: { en: 'Saudi Arabia: Jazan (Khawlani)', ar: 'السعودية: جازان (البن الخولاني)' },
    regions: { en: 'Jazan mountains: Faifa, Bani Malik (Al-Dayer) and neighbouring terraces', ar: 'جبال جازان: فيفاء وبني مالك (الداير) والمدرجات المجاورة' },
    altitude: '1,000–1,900',
    varieties: 'Khawlani (Coffea arabica heritage)',
    processes: { en: 'Natural (sun-dried in the cherry), hulled traditionally with a stone mill', ar: 'مجففة (تُجفف بثمرتها تحت الشمس)، وتُقشَّر تقليديًا بالرحى الحجرية' },
    profile: {
      en: 'Rustic sweetness and depth: dried fruit (raisin, date), cocoa, honey and warm spice, with gentle acidity and a round body.',
      ar: 'حلاوة أصيلة وعمق: فواكه مجففة (زبيب، تمر)، كاكاو، عسل وتوابل دافئة، مع حمضية لطيفة وقوام دائري.',
    },
    notes: [{ en: 'Dried fruit', ar: 'فواكه مجففة' }, { en: 'Cocoa', ar: 'كاكاو' }, { en: 'Honey', ar: 'عسل' }, { en: 'Spice', ar: 'توابل' }],
    history: {
      en: 'Khawlani tribes have grown coffee on the terraced mountains of Jazan for more than 300 years. Seedlings grow in shade for three to four months before they go out to the terraces, and the trees fruit after two to three years. Cherries are hand-picked from about September and dried in the sun, then hulled on a flat stone with a cylindrical stone. In 2022 UNESCO inscribed the knowledge and practices of cultivating Khawlani coffee on its list of the Intangible Cultural Heritage of Humanity. Traditionally the beans are roasted lightly and boiled with cardamom for Saudi coffee; specialty roasters now also roast them for filter.',
      ar: 'تزرع قبائل خولان البن في مدرجات جبال جازان منذ أكثر من 300 عام. تنمو الشتلات في الظل ثلاثة إلى أربعة أشهر قبل نقلها إلى المدرجات، وتثمر الأشجار بعد سنتين إلى ثلاث. تُقطف الثمار يدويًا ابتداءً من سبتمبر تقريبًا وتُجفف تحت الشمس، ثم تُقشَّر على حجر مسطح بحجر أسطواني. وفي عام 2022 أدرجت اليونسكو المعارف والممارسات المرتبطة بزراعة البن الخولاني في قائمة التراث الثقافي غير المادي للبشرية. تقليديًا يُحمَّص البن تحميصًا خفيفًا ويُغلى مع الهيل لتحضير القهوة السعودية، واليوم تحمّصه المحامص المختصة للقهوة المقطّرة أيضًا.',
    },
    v60: {
      en: 'Naturals carry more fines and sugars, so drawdown can run slow. Start medium, keep agitation gentle and go a little coarser if it stalls. A 1:15–1:16 ratio brings out its body and sweetness.',
      ar: 'البن المجفف فيه ناعم وسكريات أكثر، فقد يبطؤ نزول الماء. ابدأ بطحنة متوسطة وحركة لطيفة، وخشّن قليلًا إن توقف النزول. نسبة 1:15–1:16 تُبرز قوامه وحلاوته.',
    },
    start: { ratio: 15.5, temp: [92, 94], grind: 3, note: { en: 'Starting point for a light–medium roast.', ar: 'نقطة بداية لتحميص فاتح إلى متوسط.' } },
  },
  {
    id: 'ethiopia', hue: '#7A3B57',
    name: { en: 'Ethiopia', ar: 'إثيوبيا' },
    regions: { en: 'Yirgacheffe, Sidama, Guji, Limu, Jimma', ar: 'يرقاتشيفي، سيداما، قوجي، ليمو، جيما' },
    altitude: '1,500–2,300', varieties: 'Ethiopian landraces ("heirloom"), JARC selections (74110, 74112…)',
    processes: { en: 'Washed and natural', ar: 'مغسولة ومجففة' },
    profile: {
      en: "The birthplace of arabica. Washed lots are floral and tea-like (jasmine, bergamot, lemon); naturals are bursting with berries (blueberry, strawberry) and can taste winey.",
      ar: 'موطن الأرابيكا. المغسولة زهرية وخفيفة كالشاي (ياسمين، برغموت، ليمون)، والمجففة غنية بالتوت (توت أزرق، فراولة) وقد يكون طعمها نبيذيًا.',
    },
    notes: [{ en: 'Jasmine', ar: 'ياسمين' }, { en: 'Bergamot', ar: 'برغموت' }, { en: 'Blueberry', ar: 'توت أزرق' }, { en: 'Lemon', ar: 'ليمون' }],
    v60: {
      en: 'The V60 was made for these: very hot water, a light roast and a clean, fast-flowing bed show off the florals. Keep the ratio around 1:16.',
      ar: 'المقطّرة كأنها صُممت لها: ماء ساخن جدًا وتحميص فاتح وطبقة بن ينزل منها الماء بسلاسة تُبرز الطابع الزهري. حافظ على نسبة قرابة 1:16.',
    },
    start: { ratio: 16, temp: [94, 96], grind: 2, note: { en: 'Light roast, washed or natural.', ar: 'تحميص فاتح، مغسولة أو مجففة.' } },
  },
  {
    id: 'kenya', hue: '#8A2E2E',
    name: { en: 'Kenya', ar: 'كينيا' },
    regions: { en: 'Nyeri, Kirinyaga, Murang’a, Kiambu', ar: 'نييري، كيرينياغا، مورانغا، كيامبو' },
    altitude: '1,400–2,100', varieties: 'SL28, SL34, Ruiru 11, Batian',
    processes: { en: 'Mostly washed, often with a double fermentation', ar: 'مغسولة غالبًا، وكثيرًا بتخمير مزدوج' },
    profile: {
      en: 'Intense, juicy and savoury-sweet: blackcurrant, grapefruit, tomato, with sparkling acidity and a syrupy body.',
      ar: 'قوية وعصيرية مع حلاوة مالحة: كشمش أسود، جريب فروت، طماطم، مع حمضية متلألئة وقوام شرابي.',
    },
    notes: [{ en: 'Blackcurrant', ar: 'كشمش أسود' }, { en: 'Grapefruit', ar: 'جريب فروت' }, { en: 'Tomato', ar: 'طماطم' }],
    v60: {
      en: 'Hot water and a medium-fine grind give sweetness to balance the big acidity. If it tastes sharp, grind a touch finer before you drop the temperature.',
      ar: 'الماء الساخن والطحنة المتوسطة إلى الناعمة يمنحان حلاوة توازن الحمضية العالية. إن كان الطعم حادًا فنعّم الطحنة قليلًا قبل أن تخفض الحرارة.',
    },
    start: { ratio: 16, temp: [94, 96], grind: 2, note: { en: 'Light roast.', ar: 'تحميص فاتح.' } },
  },
  {
    id: 'colombia', hue: '#9C4A22',
    name: { en: 'Colombia', ar: 'كولومبيا' },
    regions: { en: 'Huila, Nariño, Cauca, Antioquia, Tolima', ar: 'هويلا، نارينيو، كاوكا، أنتيوكيا، توليما' },
    altitude: '1,200–2,100', varieties: 'Caturra, Castillo, Colombia, Typica, Pink Bourbon',
    processes: { en: 'Mostly washed; more and more experimental lots', ar: 'مغسولة غالبًا، مع محاصيل تجريبية متزايدة' },
    profile: {
      en: 'Sweet and balanced: caramel, red apple, red fruit and cocoa, with medium acidity. Harvests come almost all year (main and "mitaca" crops).',
      ar: 'حلوة ومتوازنة: كراميل، تفاح أحمر، فواكه حمراء وكاكاو، مع حمضية متوسطة. الحصاد على مدار السنة تقريبًا (المحصول الرئيسي ومحصول «ميتاكا»).',
    },
    notes: [{ en: 'Caramel', ar: 'كراميل' }, { en: 'Red apple', ar: 'تفاح أحمر' }, { en: 'Cocoa', ar: 'كاكاو' }],
    v60: {
      en: 'Very forgiving and a great coffee to learn on. Start at 1:16 and use it to dial in your grinder.',
      ar: 'متسامحة جدًا وممتازة للتعلّم. ابدأ بنسبة 1:16 واستخدمها لضبط طاحونتك.',
    },
    start: { ratio: 16, temp: [93, 95], grind: 2, note: { en: 'Light–medium roast.', ar: 'تحميص فاتح إلى متوسط.' } },
  },
  {
    id: 'brazil', hue: '#6B4A2E',
    name: { en: 'Brazil', ar: 'البرازيل' },
    regions: { en: 'Minas Gerais (Sul de Minas, Cerrado, Mantiqueira), São Paulo (Mogiana), Bahia', ar: 'ميناس جيرايس (سول دي ميناس، سيرادو، مانتيكيرا)، ساو باولو (موجيانا)، باهيا' },
    altitude: '800–1,400', varieties: 'Yellow/Red Bourbon, Mundo Novo, Catuaí, Catucaí',
    processes: { en: 'Natural and pulped natural', ar: 'مجففة ونصف مغسولة (Pulped natural)' },
    profile: {
      en: 'Comforting and low in acidity: nuts, milk chocolate, brown sugar, with a heavy body.',
      ar: 'مريحة وقليلة الحمضية: مكسرات، شوكولاتة بالحليب، سكر بني، مع قوام ثقيل.',
    },
    notes: [{ en: 'Hazelnut', ar: 'بندق' }, { en: 'Milk chocolate', ar: 'شوكولاتة بالحليب' }, { en: 'Brown sugar', ar: 'سكر بني' }],
    v60: {
      en: 'Usually roasted a bit darker. Drop the temperature a few degrees and go slightly coarser to avoid bitterness; 1:15 keeps the body.',
      ar: 'تُحمّص عادةً أغمق قليلًا. اخفض الحرارة بضع درجات وخشّن الطحنة قليلًا لتفادي المرارة، ونسبة 1:15 تحافظ على القوام.',
    },
    start: { ratio: 15, temp: [90, 93], grind: 3, note: { en: 'Medium roast.', ar: 'تحميص متوسط.' } },
  },
  {
    id: 'guatemala', hue: '#5A4A7A',
    name: { en: 'Guatemala', ar: 'غواتيمالا' },
    regions: { en: 'Huehuetenango, Antigua, Acatenango, Atitlán', ar: 'ويويتينانغو، أنتيغوا، أكاتينانغو، أتيتلان' },
    altitude: '1,300–2,100', varieties: 'Bourbon, Caturra, Catuaí, Pache',
    processes: { en: 'Mostly washed', ar: 'مغسولة غالبًا' },
    profile: {
      en: 'Chocolate and caramel sweetness with bright apple or stone fruit; Huehuetenango can be quite fruity and lively.',
      ar: 'حلاوة الشوكولاتة والكراميل مع تفاح أو فواكه ذات نواة؛ وقهوة ويويتينانغو قد تكون فاكهية وحيوية.',
    },
    notes: [{ en: 'Dark chocolate', ar: 'شوكولاتة داكنة' }, { en: 'Apple', ar: 'تفاح' }, { en: 'Toffee', ar: 'توفي' }],
    v60: { en: 'Balanced and easy. 1:16 at 93–95 °C is a reliable start.', ar: 'متوازنة وسهلة. نسبة 1:16 عند 93–95° بداية موثوقة.' },
    start: { ratio: 16, temp: [93, 95], grind: 2, note: { en: 'Light–medium roast.', ar: 'تحميص فاتح إلى متوسط.' } },
  },
  {
    id: 'costarica', hue: '#B07A1E',
    name: { en: 'Costa Rica', ar: 'كوستاريكا' },
    regions: { en: 'Tarrazú, West Valley, Central Valley, Brunca', ar: 'تارازو، الوادي الغربي، الوادي الأوسط، برونكا' },
    altitude: '1,200–1,900', varieties: 'Caturra, Catuaí, Villa Sarchi',
    processes: { en: 'Washed and famous honey processes from micro-mills', ar: 'مغسولة، ومشهورة بمعالجات العسل في المطاحن الصغيرة' },
    profile: {
      en: 'Clean and sweet: honey, citrus, stone fruit, with a silky body. Honey lots add more sweetness and fruit.',
      ar: 'نظيفة وحلوة: عسل، حمضيات، فواكه ذات نواة، مع قوام حريري. المعالجة العسلية تزيد الحلاوة والفاكهية.',
    },
    notes: [{ en: 'Honey', ar: 'عسل' }, { en: 'Orange', ar: 'برتقال' }, { en: 'Peach', ar: 'خوخ' }],
    v60: { en: 'Shows clarity well. Standard 1:16; honey processes may like a slightly coarser grind.', ar: 'تُظهر الصفاء بوضوح. نسبة 1:16 قياسية، والمعالجة العسلية قد تحب طحنة أخشن قليلًا.' },
    start: { ratio: 16, temp: [93, 95], grind: 2, note: { en: 'Light roast.', ar: 'تحميص فاتح.' } },
  },
  {
    id: 'panama', hue: '#2F6F86',
    name: { en: 'Panama', ar: 'بنما' },
    regions: { en: 'Boquete, Volcán (Chiriquí)', ar: 'بوكيتي، فولكان (تشيريكي)' },
    altitude: '1,200–2,000', varieties: 'Geisha (Gesha), Caturra, Catuaí, Typica',
    processes: { en: 'Washed, natural, increasingly anaerobic', ar: 'مغسولة، مجففة، ولاهوائية بشكل متزايد' },
    profile: {
      en: 'Home of the famous Geisha: intensely floral (jasmine), bergamot, peach and tropical fruit with a delicate, tea-like body.',
      ar: 'موطن سلالة الجيشا الشهيرة: زهرية بقوة (ياسمين)، برغموت، خوخ وفواكه استوائية مع قوام رقيق كالشاي.',
    },
    notes: [{ en: 'Jasmine', ar: 'ياسمين' }, { en: 'Bergamot', ar: 'برغموت' }, { en: 'Tropical fruit', ar: 'فواكه استوائية' }],
    v60: { en: 'Treat it gently: 1:16–1:17, hot water, little agitation. Too fine and the florals turn bitter.', ar: 'تعامل معها بلطف: نسبة 1:16–1:17، ماء ساخن، وحركة قليلة. الطحنة الناعمة جدًا تحوّل الطابع الزهري إلى مرارة.' },
    start: { ratio: 16.5, temp: [94, 96], grind: 2, note: { en: 'Light roast (especially Geisha).', ar: 'تحميص فاتح (خصوصًا الجيشا).' } },
  },
  {
    id: 'yemen', hue: '#7A5A2E',
    name: { en: 'Yemen', ar: 'اليمن' },
    regions: { en: 'Haraz, Bani Matar, Hayma, Sa’dah', ar: 'حراز، بني مطر، الحيمة، صعدة' },
    altitude: '1,500–2,500', varieties: 'Yemenia landraces: Udaini, Tufahi, Dawairi, Jaadi',
    processes: { en: 'Natural, often dried on rooftops and terraces', ar: 'مجففة، وكثيرًا ما تُجفف على الأسطح والمدرجات' },
    profile: {
      en: 'Old-world complexity: dried fruit, raisin, cocoa, warm spice and a winey edge, with a heavy body. The trade through the port of Mocha gave the world the name.',
      ar: 'تعقيد عريق: فواكه مجففة، زبيب، كاكاو، توابل دافئة ولمسة نبيذية مع قوام ثقيل. ومن تجارة ميناء المخا عرف العالم اسم «موكا».',
    },
    notes: [{ en: 'Raisin', ar: 'زبيب' }, { en: 'Cocoa', ar: 'كاكاو' }, { en: 'Spice', ar: 'توابل' }],
    v60: { en: 'Uneven bean sizes mean more fines: medium grind, gentle pours, 92–94 °C, 1:15–1:16.', ar: 'تفاوت أحجام الحبوب يعني ناعمًا أكثر: طحنة متوسطة، صبّات لطيفة، 92–94°، ونسبة 1:15–1:16.' },
    start: { ratio: 15.5, temp: [92, 94], grind: 3, note: { en: 'Light–medium roast.', ar: 'تحميص فاتح إلى متوسط.' } },
  },
  {
    id: 'rwanda', hue: '#A0522D',
    name: { en: 'Rwanda', ar: 'رواندا' },
    regions: { en: 'Nyamasheke, Rutsiro, Huye, Gakenke', ar: 'نياماشيكي، روتسيرو، هوي، غاكينكي' },
    altitude: '1,500–2,000', varieties: 'Red Bourbon',
    processes: { en: 'Washed (and some naturals and honeys)', ar: 'مغسولة (وبعض المجففة والعسلية)' },
    profile: {
      en: 'Bright and elegant: red currant, citrus, black tea, with floral hints. (Rarely, a "potato" defect from insect damage can slip through: that is not your brewing.)',
      ar: 'مشرقة وأنيقة: كشمش أحمر، حمضيات، شاي أسود ولمسات زهرية. (نادرًا ما يتسلل عيب «طعم البطاطس» بسبب الحشرات، وليس ذلك خطأ في تحضيرك.)',
    },
    notes: [{ en: 'Red currant', ar: 'كشمش أحمر' }, { en: 'Black tea', ar: 'شاي أسود' }, { en: 'Orange', ar: 'برتقال' }],
    v60: { en: 'Light roast, hot water, 1:16. Bourbon sweetness rewards a full extraction.', ar: 'تحميص فاتح، ماء ساخن، ونسبة 1:16. حلاوة البوربون تكافئ الاستخلاص الكامل.' },
    start: { ratio: 16, temp: [94, 96], grind: 2, note: { en: 'Light roast.', ar: 'تحميص فاتح.' } },
  },
  {
    id: 'indonesia', hue: '#4A5A3A',
    name: { en: 'Indonesia (Sumatra)', ar: 'إندونيسيا (سومطرة)' },
    regions: { en: 'Aceh (Gayo), North Sumatra (Lintong), also Java and Sulawesi', ar: 'آتشيه (غايو)، شمال سومطرة (لينتونغ)، وأيضًا جاوة وسولاويزي' },
    altitude: '900–1,600', varieties: 'Typica-derived, Ateng, Tim Tim, S795',
    processes: { en: 'Wet-hulled (giling basah)', ar: 'تقشير رطب (جيلينغ باساه)' },
    profile: {
      en: 'Earthy and deep: cedar, herbs, dark chocolate, tobacco, with very low acidity and a heavy, syrupy body.',
      ar: 'ترابية وعميقة: خشب الأرز، أعشاب، شوكولاتة داكنة، تبغ، مع حمضية منخفضة جدًا وقوام ثقيل كالشراب.',
    },
    notes: [{ en: 'Cedar', ar: 'خشب الأرز' }, { en: 'Herbal', ar: 'عشبي' }, { en: 'Dark chocolate', ar: 'شوكولاتة داكنة' }],
    v60: { en: 'Usually medium-dark. Go cooler (88–92 °C) and coarser, 1:15–1:16, to keep it sweet instead of ashy.', ar: 'تُحمّص عادةً متوسطة إلى غامقة. اخفض الحرارة (88–92°) وخشّن الطحنة، بنسبة 1:15–1:16، لتبقى حلوة لا رمادية الطعم.' },
    start: { ratio: 15.5, temp: [88, 92], grind: 4, note: { en: 'Medium–dark roast.', ar: 'تحميص متوسط إلى غامق.' } },
  },
];

export interface Process { id: string; name: L; how: L; taste: L; brew: L; start: StartParams }

export const PROCESSES: Process[] = [
  {
    id: 'washed', name: { en: 'Washed', ar: 'مغسولة' },
    how: { en: 'The fruit is removed, the sticky mucilage is fermented off in water, then the beans are washed and dried.', ar: 'تُنزع الثمرة، وتُزال الطبقة اللزجة بالتخمير في الماء، ثم تُغسل الحبوب وتُجفف.' },
    taste: { en: 'Clean, transparent, higher perceived acidity; tastes of the variety and place.', ar: 'نظيفة وشفافة، حمضية أوضح؛ يظهر فيها طعم السلالة والمنطقة.' },
    brew: { en: 'Usually flows freely. Hot water and a medium-fine grind give clarity and sweetness.', ar: 'ينزل فيها الماء بسهولة عادةً. الماء الساخن والطحنة المتوسطة إلى الناعمة يعطيان صفاءً وحلاوة.' },
    start: { ratio: 16, temp: [93, 96], grind: 2, note: { en: 'Light roast.', ar: 'تحميص فاتح.' } },
  },
  {
    id: 'natural', name: { en: 'Natural (dry)', ar: 'مجففة (طبيعية)' },
    how: { en: 'Whole cherries dry in the sun for weeks before the dried fruit is hulled off. This is the oldest method, used in Yemen and Jazan.', ar: 'تجفف الثمار كاملة تحت الشمس لأسابيع ثم تُقشّر. أقدم طريقة، وهي المتبعة في اليمن وجازان.' },
    taste: { en: 'Fruity, jammy and sweet, heavier body; sometimes winey or boozy.', ar: 'فاكهية مثل المربى وحلوة، بقوام أثقل؛ وأحيانًا نبيذية.' },
    brew: { en: 'More fines and solubles: drawdowns can be slow. Go a touch coarser and gentler; slightly lower temperature if it turns harsh.', ar: 'ناعم ومواد ذائبة أكثر: قد يبطؤ نزول الماء. خشّن قليلًا وقلّل الحركة، واخفض الحرارة قليلًا إن صار الطعم قاسيًا.' },
    start: { ratio: 16, temp: [92, 94], grind: 3, note: { en: 'Light roast.', ar: 'تحميص فاتح.' } },
  },
  {
    id: 'honey', name: { en: 'Honey (pulped natural)', ar: 'معالجة عسلية' },
    how: { en: 'The skin is removed but some sticky mucilage ("honey") stays on while the beans dry. Yellow, red and black honey leave progressively more on.', ar: 'تُنزع القشرة ويُترك جزء من الطبقة اللزجة («العسل») على الحبوب أثناء التجفيف. الأصفر ثم الأحمر ثم الأسود يترك كمية أكبر.' },
    taste: { en: 'Between washed and natural: sweet, rounded, softer acidity, some fruit.', ar: 'بين المغسولة والمجففة: حلوة ودائرية، حمضية ألطف وبعض الفاكهية.' },
    brew: { en: 'Standard parameters work well. Black honeys behave more like naturals.', ar: 'الإعدادات القياسية تناسبها. المعالجة العسلية السوداء تتصرف أقرب إلى المجففة.' },
    start: { ratio: 16, temp: [93, 95], grind: 2, note: { en: 'Light roast.', ar: 'تحميص فاتح.' } },
  },
  {
    id: 'anaerobic', name: { en: 'Anaerobic / experimental', ar: 'لاهوائية / تجريبية' },
    how: { en: 'Cherries or beans ferment in sealed, oxygen-free tanks, sometimes with added cultures, before drying.', ar: 'تتخمر الثمار أو الحبوب في خزانات محكمة بلا أكسجين، وأحيانًا بإضافة مزارع تخمير، قبل التجفيف.' },
    taste: { en: 'Intense and unusual: tropical fruit, cinnamon, liqueur, yoghurt-like notes. Loved or hated.', ar: 'نكهات قوية وغير معتادة: فواكه استوائية، قرفة، طابع الليكير، ونكهات تشبه الزبادي. إما تحبها أو لا.' },
    brew: { en: 'Very soluble and loud. Try a longer ratio (1:16–1:17), slightly cooler water and less agitation to keep it clean.', ar: 'سهلة الذوبان وقوية النكهة. جرّب نسبة أطول (1:16–1:17)، وماءً أبرد قليلًا، وحركة أقل لتبقى نظيفة.' },
    start: { ratio: 16.5, temp: [90, 93], grind: 3, note: { en: 'Light roast.', ar: 'تحميص فاتح.' } },
  },
];

export interface RoastInfo { id: 'light' | 'medium' | 'dark'; name: L; looks: L; taste: L; brew: L; temp: [number, number]; ratio: [number, number]; grindShift: number }

export const ROASTS: RoastInfo[] = [
  {
    id: 'light', name: { en: 'Light roast', ar: 'تحميص فاتح' },
    looks: { en: 'Light brown, dry surface, dense beans.', ar: 'بني فاتح، سطح جاف، حبوب كثيفة.' },
    taste: { en: 'Acidity, florals and fruit; origin character comes first.', ar: 'حمضية وطابع زهري وفاكهي؛ شخصية المنشأ في المقدمة.' },
    brew: { en: 'Hardest to extract: use the hottest water (94–100 °C), a finer grind and a 1:15–1:16 ratio. Rest the beans 1–2 weeks after roasting.', ar: 'الأصعب في الاستخلاص: استخدم أسخن ماء (94–100°)، وطحنة أنعم، ونسبة 1:15–1:16. أرِح البن أسبوعًا إلى أسبوعين بعد التحميص.' },
    temp: [94, 100], ratio: [15, 16], grindShift: -1,
  },
  {
    id: 'medium', name: { en: 'Medium roast', ar: 'تحميص متوسط' },
    looks: { en: 'Even brown, little or no oil.', ar: 'بني متجانس، بلا زيت أو بقليل منه.' },
    taste: { en: 'Balanced: caramel, chocolate, softer fruit.', ar: 'متوازن: كراميل، شوكولاتة، فاكهية ألطف.' },
    brew: { en: 'Middle ground: 90–94 °C, medium grind, 1:16.', ar: 'الوسط: 90–94°، طحنة متوسطة، ونسبة 1:16.' },
    temp: [90, 94], ratio: [16, 16], grindShift: 0,
  },
  {
    id: 'dark', name: { en: 'Dark roast', ar: 'تحميص غامق' },
    looks: { en: 'Dark brown to black, oily surface.', ar: 'بني داكن إلى أسود، سطح زيتي.' },
    taste: { en: 'Bitter-sweet, roasty, heavy body, little acidity.', ar: 'حلو مرّ، طعم التحميص، قوام ثقيل، وحمضية قليلة.' },
    brew: { en: 'Extracts very easily: cooler water (83–90 °C), coarser grind and a longer 1:16–1:17 ratio avoid harsh bitterness.', ar: 'يُستخلص بسهولة كبيرة: ماء أبرد (83–90°)، وطحنة أخشن، ونسبة أطول 1:16–1:17 لتفادي المرارة القاسية.' },
    temp: [83, 90], ratio: [16, 17], grindShift: 1,
  },
];
