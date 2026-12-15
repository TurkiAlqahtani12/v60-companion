import json,sys,os,re,hashlib,html
D=sys.argv[1]
ms=json.load(open(os.path.join(D,'ms_urls.json'))); rh=json.load(open(os.path.join(D,'rh_urls.json')))
def text(h):
    h=re.sub(r'<(script|style|svg|noscript)[^>]*>.*?</\1>',' ',h,flags=re.S|re.I)
    h=re.sub(r'<br\s*/?>|</(p|li|div|h\d|tr|td)>','\n',h,flags=re.I)
    t=html.unescape(re.sub(r'<[^>]+>',' ',h))
    t=re.sub(r'[ \t\u00a0]+',' ',t); t=re.sub(r'\n\s*\n+','\n',t)
    return t
out=[]
for u in ms+rh:
    fn=os.path.join(D,'pages',hashlib.md5(u.encode()).hexdigest()+'.html')
    if not os.path.exists(fn): continue
    h=open(fn,encoding='utf8',errors='ignore').read()
    rec={'url':u,'shop':'ms' if 'modernsupply' in u else 'rh'}
    if rec['shop']=='ms':
        m=re.search(r'"@type": "Product".*?"name": "(.*?)",.*?"category": "(.*?)"',h,re.S)
        if m: rec['name']=json.loads('"'+m.group(1)+'"'); rec['cat']=json.loads('"'+m.group(2)+'"')
        p=re.search(r'"price":\s*"?([\d.]+)',h); rec['price']=float(p.group(1)) if p else None
        t=text(h); a=t.find('وصف المنتج'); b=t.find('تقييم المنتج',a)
        rec['desc']=t[a:b if b>a else a+6000] if a>=0 else ''
        if not rec['desc']:
            m=re.search(r'"@type": "Product".*?"description": "(.*?)",\s*"sku"',h,re.S)
            rec['desc']=json.loads('"'+m.group(1)+'"') if m else ''
    else:
        m=re.search(r'page-title[^>]*>\s*<span[^>]*>(.*?)<',h,re.S) or re.search(r'<title>(.*?)</title>',h,re.S); rec['name']=html.unescape(m.group(1)).strip() if m else ''
        rec['cat']='بيت التحميص'
        p=re.search(r'"price":\s*"?([\d.]+)',h) or re.search(r'product:price:amount" content="([\d.]+)',h); rec['price']=float(p.group(1)) if p else None
        t=text(h); a=t.find(rec['name']) if rec['name'] else 0
        # product info block: from 'التفاصيل' tab to 'اكتب رأيك'
        a=t.find('قصة القهوة')
        if a<0: a=t.find('V60') - 1500 if 'V60' in t else t.find('البطاقة')
        b=t.find('اكتب رأيك',max(a,0))
        rec['desc']=t[max(a,0):b if b>a else a+6000]
    out.append(rec)
json.dump(out,open(os.path.join(D,'products.json'),'w',encoding='utf8'),ensure_ascii=False)
print(len(out))
