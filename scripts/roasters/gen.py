import json,sys,os,datetime
D,OUT=sys.argv[1],sys.argv[2]
B=json.load(open(os.path.join(D,'roaster_beans.json'),encoding='utf8'))
B.sort(key=lambda b:(b['roaster'],b['name']))
for b in B:
    for r in b['recipes']:
        r['dose']=round(r['dose'],1) if r['dose']%1 else int(r['dose'])
        r['text']=r['text'].replace(' / ','\n').strip()
src='''// Generated from the roasters' own product pages on modernsupply.com.sa and roastinghouse.sa.
// Do not edit by hand: re-run the collector (see SOURCES.md, section 7).
import type { RoasterBean } from '../lib/roaster';

export const COLLECTED = '%s';

export const ROASTER_BEANS: RoasterBean[] = %s;
''' % (datetime.date.today().isoformat(), json.dumps(B,ensure_ascii=False,indent=1))
open(OUT,'w',encoding='utf8').write(src)
print(len(B),'beans',len({b['roaster'] for b in B}),'roasters',os.path.getsize(OUT),'bytes')
