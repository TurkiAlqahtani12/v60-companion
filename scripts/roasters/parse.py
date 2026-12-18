"""Parse roaster V60 recipes out of product descriptions. Conservative: a field is kept only when matched."""
import json, re, sys, os, hashlib, html

D = sys.argv[1]
P = json.load(open(os.path.join(D, 'products.json'), encoding='utf8'))

AR_DIG = str.maketrans('٠١٢٣٤٥٦٧٨٩٫', '0123456789.')
G = r'(?:جم|جرام|غرام|قرام|غم|غ|g|gr|grams?)'
ML = r'(?:مل|ml|مللي|جرام|غرام|جم|g)'

ESP = re.compile(r'(إسبري?سو|اسبري?سو|إسبرسو|اسبرسو|espresso)', re.I)
FILT = re.compile(r'(الحار[ةه]|V60|في ?60|تقطير|التقطير|المقطرة|مقطرة|الترشيح|ترشيح|فلتر|filter|pour ?over|البارد|بارد|ايس|آيس|iced|مثلج)', re.I)
ICED = re.compile(r'(بارد|ايس|آيس|iced|\bice\b|مثلج|ثلج)', re.I)
HEAD = re.compile(r'(وصف[ةه]|الوصف[ةه]|recipe|طريقة التحضير|للتحضير)', re.I)

def blocks(desc):
    """Split into recipe blocks: a block starts at a line that names a method and a recipe."""
    lines = [l.strip() for l in desc.translate(AR_DIG).split('\n') if l.strip()]
    out, cur = [], None
    for l in lines:
        short = len(l) < 90
        nodig = not re.search(r'\d{2}', l.replace('V60', ''))
        generic = len(l) < 45 and nodig and re.search(r'^(ال)?وصف[ةه]', l) and not re.search(r'كيف|مافن', l)
        is_head = generic or (ESP.search(l) or FILT.search(l)) and (HEAD.search(l) or short and (l.endswith(':') or l.endswith(': ') or (len(l) < 40 and nodig) or re.search(r'^(V60|التقطير|الإسبريسو|إسبريسو|اسبريسو)', l)))
        if is_head and not re.search(r'^(التحضير|التصنيف|مناسب|يناسب|تناسب|مثالية)', l):
            kind = 'esp' if ESP.search(l) and not re.search(r'V60|تقطير|ترشيح|مقطرة', l) else ('iced' if ICED.search(l) else 'hot')
            cur = {'kind': kind, 'lines': [l]}
            out.append(cur)
        elif cur:
            cur['lines'].append(l)
    return out

def num(s):
    try: return float(s)
    except: return None

def field(txt, keys, unit):
    for k in keys:
        m = re.search(k + r'[^\d\n]{0,25}?(\d+(?:\.\d+)?)\s*' + unit, txt, re.I)
        if m: return num(m.group(1))
    return None

def parse_block(b):
    txt = ' / '.join(b['lines'])
    t = txt
    r = {}
    dose = field(t, [r'(?:كمية|وزن)\s*(?:القهوة|البن)', r'الجرعة', r'dose', r'القهوة\s*:', r'البن\s*:', r'الوزن\s*:'], G)
    if dose is None:
        m = re.search(r'(\d+(?:\.\d+)?)\s*' + G + r'\s*(?:من\s*)?(?:قهوة|بن|القهوة|البن)', t)
        dose = num(m.group(1)) if m else None
    water = field(t, [r'(?:كمية|وزن)\s*الماء', r'الماء\s*(?:الساخن)?\s*:', r'water', r'ماء\s*:'], r'(?:مل|ml|جرام|غرام|جم|g)')
    if water is None:
        m = re.search(r'(\d{3})\s*(?:مل|ml)\s*(?:من\s*)?(?:ال)?ماء', t) or re.search(r'(?:لـ|ل|مع|و)\s*(\d{3})\s*(?:مل|ml|جم|جرام|غرام)', t)
        water = num(m.group(1)) if m else None
    m = re.search(r'(\d{2,3})\s*' + G + r'\s*(?:من\s*)?(?:ال)?ثلج', t)
    ice = num(m.group(1)) if m else field(t, [r'(?:كمية|وزن)\s*الثلج', r'الثلج\s*:', r'الثلج', r'ثلج', r'ice'], r'(?:جم|جرام|غرام|g|مل)')
    m = re.search(r'(\d{2,3})\s*(?:مل|ml)\s*(?:من\s*)?(?:ال)?ماء\s*(?:ال)?ساخن', t)
    if m and b['kind'] == 'iced': water = num(m.group(1))
    temp = None
    m = re.search(r'(?:حرار[ةه]|temp)[^\d]{0,30}?(\d{2}(?:\.\d)?)(?:\s*[-–]\s*(\d{2}))?', t, re.I) or re.search(r'(\d{2})\s*(?:°|درجة|ْ|مئوية)', t)
    if m:
        a = num(m.group(1)); bb = num(m.group(2)) if m.lastindex and m.lastindex >= 2 and m.group(2) else None
        temp = round((a + bb) / 2) if bb else a
        if not (78 <= temp <= 100): temp = None
    ratio = None
    m = re.search(r'1\s*[:/]\s*(\d{2}(?:\.\d)?)', t) or re.search(r'(?:الريشو|الريشيو|النسبة|ratio)\s*:?\s*(\d{2}(?:\.\d)?)', t, re.I)
    if m: ratio = num(m.group(1))
    times = [(int(a) * 60 + int(c)) for a, c in re.findall(r'(\d):(\d\d)', t)]
    time = None
    m = re.search(r'(?:الوقت|وقت|(?<!ل)مدة|زمن|الاستخلاص|الإستخلاص|time|ينتهي)[^\d]{0,30}?(\d):(\d\d)(?:[^\d]{1,12}(\d):(\d\d))?', t, re.I)
    if m:
        a = int(m.group(1)) * 60 + int(m.group(2))
        bb = int(m.group(3)) * 60 + int(m.group(4)) if m.group(3) else a
        time = sorted([a, bb])
    grind = None
    m = re.search(r'(?:طحن[ةه]|الطحن(?![ةه]))\s*:?\s*([^/\d،,.:]{2,30})', t)
    if m:
        grind = re.sub(r'\s*(لـ|ل|V|v|مع.*)$', '', m.group(1).strip()).strip()
        if not re.search(r'ناعم|خشن|متوسط', grind): grind = None
    # complete dose/water from ratio
    if dose and not water and ratio and not ice: water = round(dose * ratio)
    if water and not dose and ratio: dose = round(water / ratio, 1)
    return {'kind': b['kind'], 'dose': dose, 'water': water, 'ice': ice, 'tempC': temp, 'ratio': ratio, 'time': time, 'grind': grind, 'text': txt, 'times': times}

def pours_of(rec):
    """Pour amounts from the steps; only kept when they reconcile with the water."""
    t = rec['text']; w = rec['water']
    if not w: return None
    seg = steps_seg(t)
    m = re.search(r'(ثلاث|أربع|اربع|خمس)\s*صبات\s*(?:متساوية\s*)?(\d+(?:\.\d+)?)', seg)
    if m:
        n = {'ثلاث': 3, 'أربع': 4, 'اربع': 4, 'خمس': 5}[m.group(1)]; each = num(m.group(2))
        b0 = re.search(r'(?:الترطيب|ترطيب)[^\d]{0,12}(\d{2,3})', t)
        if b0 and abs(num(b0.group(1)) + n * each - w) <= 6:
            acc = [num(b0.group(1))]
            for _ in range(n): acc.append(acc[-1] + each)
            acc[-1] = w
            return [{'to': round(v)} for v in acc]
    seg = re.sub(r'\d+\s*(?:-\s*\d+\s*)?(?:ثانية|ثواني|ثوان|ثوانٍ|ثانيه|ث(?!\w)|sec|s\b|")', ' ', seg)
    seg = re.sub(r'\d:\d\d', ' ', seg)
    seg = re.sub(r'\d+\s*(?:-\s*\d+\s*)?(?:يوم|يوما|أيام|ايام|درجة|°|مئوية)', ' ', seg)
    vals = [num(x) for x in re.findall(r'(\d{2,3}(?:\.\d)?)\s*(?:مل|ml|جم|جرام|غرام|g)?', seg)]
    vals = [v for v in vals if v and 15 <= v <= w + 1 and v != rec.get('tempC') and v != rec.get('dose') and v != rec.get('ice')]
    # drop trailing water total restatement duplicates
    if not vals: return None
    best = None
    inc = all(b > a for a, b in zip(vals, vals[1:]))
    for i in range(len(vals), 1, -1):
        pre = vals[:i]
        if all(b > a for a, b in zip(pre, pre[1:])) and abs(pre[-1] - w) <= 2:
            best = pre; break
    if not best:
        # incremental amounts: find a prefix summing to the water
        s = 0; acc = []
        for v in vals:
            s += v; acc.append(round(s, 1))
            if abs(s - w) <= 2: best = acc; break
        if best and len(best) < 2: best = None
        if not best and inc and len(vals) >= 2 and vals[-1] < w:
            best = vals + [w]
    if not best or len(best) < 3: return None
    best[-1] = w
    return [{'to': round(v)} for v in best]

def steps_seg(t):
    for k in (r'الخطوات', r'طريقة التحضير', r'التحضير\s*:', r'(?:الصب[ةه]|الصبات|الصب|صب[ةه]?|صبات|تصب|الترطيب|ترطيب|bloom)(?!\w)'):
        m = re.search(k, t)
        if m: return t[m.start():]
    return t

def pour_times(rec, pours):
    """Times written next to each pour ('الصبة الأولى 40 مل الوقت: 0:30') are when that pour is done,
    so the next pour starts then. Returns start times, or None when they don't line up."""
    seg = steps_seg(rec['text'])
    if re.search(r'كل نصف دقيقة|كل 30 ثانية', seg):
        return [30 * k for k in range(len(pours))]
    at = [int(a) * 60 + int(c) if c else int(s) for a, c, s in re.findall(r'عند\s*(?:(\d):(\d\d)|(\d{1,3})\s*ثاني)', seg)]
    if at and all(y > x for x, y in zip(at, at[1:])):
        if len(at) == len(pours) - 1: return [0] + at
        if len(at) == len(pours): return [0] + at[:-1]
    ts = [int(a) * 60 + int(c) for a, c in re.findall(r'(\d):(\d\d)', seg)]
    m = re.search(r'(\d):(\d\d)\s*[-–]\s*(\d):(\d\d)\s*$', seg.strip(' /.'))
    if m and len(ts) >= 2: ts = ts[:-1]
    if rec['time'] and ts and ts[-1] in rec['time'] and len(ts) == len(pours) + 1: ts = ts[:-1]
    if pours and len(ts) == len(pours) and ts[0] > 0 and all(b > a for a, b in zip(ts, ts[1:])):
        # times mark when each pour is done; the next pour starts then
        return [0] + ts[:-1]
    return None

JUNK = re.compile(r'^(جديد|أضف إلى السلة|أضف إلى قائمة الامنيات|أضف للمقارنة|معلومات اكثر|-->|اكتب رأيك|الاسبريسو|الإسبريسو)')
KEY = re.compile(r'(الريشو|كمية|درجة|حرار|الوزن|الجرعة|\d+\s*(?:جم|جرام|غرام|قرام|g|مل|ml)\b|الصب|1\s*:\s*1\d)')

def tidy(lines):
    """Roaster's words only: drop the bean story before the first recipe line and shop chrome after it."""
    head, rest = lines[0], lines[1:]
    if not KEY.search(head):
        i = next((k for k, l in enumerate(rest) if KEY.search(l) and len(l) < 160), None)
        if i is not None: rest = rest[i:]
    out = []
    for l in rest:
        if JUNK.search(l): break
        out.append(l)
    return [head] + out

def P_(*v):
    return [{'to': x[0], 'at': x[1]} if isinstance(x, tuple) else {'to': x} for x in v]

def mmss(t):
    m = re.search(r'(\d):(\d\d)\s*[-–]\s*(\d):(\d\d)', t)
    return [int(m[1]) * 60 + int(m[2]), int(m[3]) * 60 + int(m[4])] if m else None

def special(bl):
    """Layouts the general parser cannot read: tables, '|' rows, and free text checked by hand."""
    out = []
    for i, b in enumerate(bl):
        t = ' / '.join(b['lines']); r = None
        iced = b['kind'] == 'iced'
        # Roasting House one-line rows
        m = re.search(r'\|\s*(\d{2})°(?:-(\d{2})°)?\s*\|\s*جرام (\d+)\s*\|\s*(\d+)\s*مل(?: ماء\s*-\s*(\d+)\s*ج ثلج)?\s*\|[^|]*\|([^|]*)\|\s*([\d:\-]+)', t)
        if m:
            r = {'dose': float(m[3]), 'water': int(m[4]), 'tempC': round((int(m[1]) + int(m[2] or m[1])) / 2), 'time': mmss(m[7]),
                 'pours': P_(*[int(x) for x in re.findall(r'(\d+)\s*مل', m[6])]), 'text': t[:m.end()] + ' دقايق'}
            if m[5]: r['ice'] = int(m[5])
        # Slope tables: a facts table, then a cumulative pour table
        elif re.match(r'التقطير (?:الحار|البارد) /', t) and 'كمية البن / ' in t:
            nx = ' / '.join(bl[i + 1]['lines']) if i + 1 < len(bl) else ''
            ps = [int(x) for x in re.findall(r'/ (\d+)g /', nx)] if nx.startswith('صب') else []
            if ps:
                r = {'dose': float(re.search(r'كمية البن / (\d+)', t)[1]), 'water': ps[-1], 'tempC': int(re.search(r'حرار[ةه][^\d]{0,12}(\d{2})', t)[1]),
                     'time': mmss(t), 'pours': P_(*ps), 'text': t + ' / ' + nx}
                r['pours'][1]['at'] = 30  # 'الترطيب 30 ثانية'
                m = re.search(r'كمية الثلج / (\d+)', t)
                if m: r['ice'] = int(m[1])
        elif 'نسبة القهوة إلى الماء: 20 جرام بن | 300 مل ماء' in t and '185' in t:
            r = {'dose': 20.0, 'water': 300, 'tempC': 89, 'time': [165, 165], 'grind': 'متوسطة', 'pours': P_(40, 120, 185, 245, 300), 'text': t}
        elif t.startswith('وصفة لتحضير المشروب الحار بالفلتر') and 'الوزن 18 غرام / كمية الماء 290 مل' in t:
            r = {'dose': 18.0, 'water': 290, 'tempC': 92, 'time': mmss(t), 'text': t}
        elif t.startswith('V60 ساخن') and 'حتى 260 جم ماء' in t:
            r = {'dose': 20.0, 'water': 260, 'tempC': 93, 'time': [180, 240], 'grind': 'متوسطة', 'pours': P_(40, (260, 30)), 'text': t}
        elif t.startswith('V60 بارد') and 'حتى 160 جم ماء' in t:
            r = {'dose': 25.0, 'water': 160, 'ice': 180, 'tempC': 93, 'time': [150, 180], 'pours': P_(40, (160, 30)), 'text': t}
        if r: out.append(r)
    return out

# Read by hand from the roaster's text where the wording defeats the rules.
def correct(rec):
    t = rec['text']
    if 'صبة واحدة 60 مل، صبتين 100مل' in t: rec['pours'] = P_(40, 100, 200, 300)
    if 'صب 120 مل من الماء بالتساوي لمدة 50 ثانية' in t: rec['pours'] = P_(60, 120, 240, 300)
    if 'استخلاص من 2:30 إلى 3:00. الصب: 30 مل' in t: rec['time'] = [150, 180]
    if 'الصبة الرابعة: إلى 270 مل الوقت: 2:30 -2:50 الوصفة المقترحة الاسبريسو' in t:
        rec['pours'] = P_(40, (120, 30), (200, 60), (270, 110)); rec['time'] = [150, 170]
    for end in (' الوصفة المقترحة الاسبريسو', ' / وصفة لتحضير الاسبربسو', ' / وصفة كيمكس', ' / قهوة إثيوبية من المرتفعات', ' / تجربة ممتعة من محمصة', ' / وصفات xBloom'):
        rec['text'] = rec['text'].split(end)[0]
    return rec

def name_parts(p):
    name = p.get('name', '')
    parts = [x.strip() for x in name.split('|')]
    if p['shop'] == 'rh':
        return 'بيت التحميص', name
    roaster = parts[0] if len(parts) > 1 else ''
    cat = p.get('cat', '')
    m = re.search(r'محمص[ةه]\s+([^>]+)', cat)
    if m: roaster = m.group(1).strip()
    bean = parts[1] if len(parts) > 2 else (parts[1] if len(parts) == 2 else name)
    bean = re.sub(r'^\s*(محمصة|محمصه)\s+\S+\s*', '', bean)
    return roaster, bean.strip()

def meta(p):
    d = p.get('desc', '').translate(AR_DIG)
    o = re.search(r'(?:البلد|الدولة|المصدر|المنشأ)\s*:\s*([^/\n]{2,25})', d)
    pr = re.search(r'المعالجة\s*:\s*([^/\n]{2,30})', d)
    w = re.search(r'(\d+)\s*(?:جرام|جم|غ)\b', p.get('name', '').translate(AR_DIG))
    kg = re.search(r'1\s*(?:كيلو|كجم)', p.get('name', ''))
    return (o.group(1).strip() if o else None), (pr.group(1).strip() if pr else None), (1000 if kg else int(w.group(1)) if w else None)

seen = set()
out = []; review = open(os.path.join(D, 'review.txt'), 'w', encoding='utf8')
for p in P:
    bl = []
    for b in blocks(p.get('desc', '')):
        if b['kind'] == 'esp': continue
        q = parse_block(b)
        # a sub-heading such as 'طريقة التقطير الموصى بها:' continues the recipe above it
        if bl and not q['dose'] and not q['water']: bl[-1]['lines'] += b['lines']
        else: bl.append(b)
    recs = special([b for b in blocks(p.get('desc', '')) if b['kind'] != 'esp'])
    done = {bool(x.get('ice')) for x in recs}
    for b in bl:
        b['lines'] = tidy(b['lines'])
        r = parse_block(b)
        if not (r['dose'] and r['water']): continue
        if not (8 <= r['dose'] <= 40 and 120 <= r['water'] <= 700): continue
        if r['kind'] != 'iced': r['ice'] = None
        if r['ice'] and not (40 <= r['ice'] <= 300): r['ice'] = None
        if r['kind'] == 'iced' and not r['ice']: continue
        ps = pours_of(r)
        if ps:
            tt = pour_times(r, ps)
            if tt:
                for k, x in enumerate(tt):
                    if k > 0: ps[k]['at'] = x
        rec = {'dose': r['dose'], 'water': round(r['water']), 'text': r['text']}
        for k in ('ice', 'tempC', 'grind'):
            if r[k]: rec[k] = round(r[k]) if isinstance(r[k], float) else r[k]
        if not r['time'] or r['time'][1] < 60:
            ms = re.findall(r'(\d):(\d\d)\s*[-–]\s*(\d):(\d\d)', steps_seg(r['text']))
            r['time'] = [int(ms[-1][0]) * 60 + int(ms[-1][1]), int(ms[-1][2]) * 60 + int(ms[-1][3])] if ms else None
        if r['time'] and 60 <= r['time'][1] <= 330: rec['time'] = r['time']
        if ps: rec['pours'] = ps
        if any(abs(x['water'] - rec['water']) < 1 and bool(x.get('ice')) == bool(rec.get('ice')) for x in recs): continue
        if bool(rec.get('ice')) in done: continue
        recs.append(correct(rec))
    if not recs: continue
    roaster, bean = name_parts(p)
    roaster, bean = html.unescape(roaster), html.unescape(bean)
    key = (roaster, re.sub(r'[\s\-|]|\d+\s*(?:جرام|جم|غ)', '', bean))
    if key in seen or p['shop'] == 'ms' and roaster == 'بيت التحميص' and 'سانتا ماريا' in bean: continue  # the roaster's own page is used
    seen.add(key)
    origin, process, wt = meta(p)
    rid = hashlib.md5(p['url'].encode()).hexdigest()[:8]
    item = {'id': rid, 'roaster': roaster, 'name': bean, 'url': p['url'], 'shop': p['shop'], 'recipes': sorted(recs, key=lambda x: bool(x.get('ice')))}
    if origin: item['origin'] = origin
    if process: item['process'] = process
    if wt: item['weightG'] = wt
    if p.get('price'): item['priceSar'] = p['price']
    out.append(item)
    review.write('=== %s | %s\n' % (roaster, bean))
    for r in item['recipes']:
        review.write('  %s\n  << %s\n' % ({k: v for k, v in r.items() if k != 'text'}, r['text'][:400]))
json.dump(out, open(os.path.join(D, 'roaster_beans.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
print('beans', len(out), 'roasters', len({x['roaster'] for x in out}))
