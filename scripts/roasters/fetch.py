import json,sys,os,re,hashlib,time,urllib.request,concurrent.futures as cf
D=sys.argv[1]
ms=json.load(open(os.path.join(D,'ms_urls.json')))
rh=set()
for f in ['rh_coffee-new.html','rh_p2.html','rh_p3.html']:
    rh|=set(re.findall(r'https://roastinghouse\.sa/[a-z0-9-]+\.html',open(os.path.join(D,f),encoding='utf8',errors='ignore').read()))
rh|={'https://roastinghouse.sa/'+x+'.html' for x in ['costa-rica-sant-maria-washed','guatemala-buena-vista','colombia-select-decaf-coffee','ethiopia-kedida','colombia-agustino','java-estate-blawan']}
skip=('coffee-new','coffee-tools','gift-card','matcha','course','capsule','essence','honey-','buzz-brew','bundles')
rh=sorted(u for u in rh if not any(s in u for s in skip))
urls=ms+rh
json.dump(rh,open(os.path.join(D,'rh_urls.json'),'w'))
def get(u):
    fn=os.path.join(D,'pages',hashlib.md5(u.encode()).hexdigest()+'.html')
    if os.path.exists(fn) and os.path.getsize(fn)>5000: return 0
    for a in range(3):
        try:
            req=urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64)','Accept-Language':'ar'})
            b=urllib.request.urlopen(req,timeout=40).read()
            open(fn,'wb').write(b); time.sleep(0.3); return 1
        except Exception as e:
            time.sleep(2)
    return -1
with cf.ThreadPoolExecutor(4) as ex: res=list(ex.map(get,urls))
print(len(urls),'ok',res.count(1)+res.count(0),'fail',res.count(-1))
