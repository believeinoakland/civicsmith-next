import json,glob,re
n=[]
for f in glob.glob('/tmp/claude-0/s/952222146101/scratchpad/nj/*.json'):
    try: n+=json.load(open(f))
    except Exception as e: print('bad',f,e)
names={l.split()[2]:re.search('`(.*?)`',l).group(1) for l in open('/tmp/claude-0/s/952222146101/scratchpad/notices.txt') if l.startswith('tier')}
from collections import Counter
print(Counter(x['kind'] for x in n))
fl={x['id']:x for x in n if x['kind']=='flaw'}
t=open('docs/engineering/slices/port/faults-now.md').read()
lines=t.split('\n')
doc=set(re.findall(r'`(n[a-z0-9]{8})`',t))
print('flaws',len(fl)); print('--- open, no row')
for i,x in sorted(fl.items(),key=lambda k:k[1]['at']):
    if i not in doc: print(i,names.get(x['package'],x['package']),x['subject'],x['at'],x['state'],x['taken_by'],'|',x['detail'][:900].replace('\n',' '));print()
print('--- in doc, not open flaws')
for i in sorted(doc-set(fl)):
    for k,l in enumerate(lines,1):
        if i in l and l.startswith('|') : print(i,k,'MENDED' if '**Mended' in l or '**None' in l else 'HOLDS', l[:90])
