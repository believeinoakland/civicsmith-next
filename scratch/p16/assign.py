import json,collections
S='/tmp/claude-0/s/952222146101/scratchpad/'
m=json.load(open(S+'m.json'))['items'];a=json.load(open(S+'assign.json'))
P={n:'v' for n in a['up']};P.update({n:'t' for n in a['tools']})
assert set(P)<=set(i['name'] for i in m)
secs=[];
for i in m:
    if i['sec'] not in secs:secs.append(i['sec'])
tot=collections.Counter()
f=lambda x:f'{x:,}' if x else ''
R='| Section of today | Bytes | `file-safety` | `safe-views` | `file-tools` |\n|---|---|---|---|---|\n'
for s in secs:
    c=collections.Counter()
    for i in m:
        if i['sec']==s:c[P.get(i['name'],'s')]+=i['bytes']
    tot+=c;R+=f"| {s} | {sum(c.values()):,} | {f(c['s'])} | {f(c['v'])} | {f(c['t'])} |\n"
R+=f"| **all** | {sum(tot.values()):,} | {tot['s']:,} | {tot['v']:,} | {tot['t']:,} |\n"
def lst(k):
    o=''
    for s in secs:
        q=[i['name'] for i in m if i['sec']==s];z=[n for n in q if P.get(n,'s')==k]
        if z:o+=f"- *{s}{' (whole)' if len(z)==len(q) else ''}:* "+', '.join(f'`{n}`' for n in z)+'\n'
    return o
open(S+'table.md','w').write(R);
for k in 'svt':open(S+f'l_{k}.md','w').write(lst(k))
print(R,len(m),collections.Counter(P.get(i['name'],'s') for i in m));print(lst('s'))
# upward refs
for i in m:
    for u in i['uses']:
        x,y=P.get(i['name'],'s'),P.get(u,'s')
        if x!=y:print(i['name'],x,'->',u,y)
