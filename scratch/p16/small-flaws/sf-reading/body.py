import re
d='/tmp/claude-0/s/952222146101/scratchpad/small-flaws/sf-reading/'
met={'nc94tqyb9','ne0rqxjts','n98w20rpg','n1kzajw40','n3rkpvz5n'}
rows=[];n=0
for l in open(d+'notices2.txt'):
    m=re.match(r'  \w{6}  ([\w/-]+)(?:, which the unit changes)?: (.*)',l)
    if not m: continue
    ids=[i for i in re.findall(r'\b(n[0-9a-z]{8}) \(',m[2]) if i not in met]
    if ids: rows.append((m[1],ids)); n+=len(ids)
def why(p):
    if p=='intake/acquisition': return "wave 6 writes this package anew: its contract on paper takes up the reworded or relinked entries, telephone numbers, details of refusals, export classes and a roster's unread lines. None is on what a failed worker costs a page"
    return "a package only used from here; its own flaw or changed entry, and no file of it is in this branch"
t='\n'.join(f"- `{p}`: {', '.join(i)}" + (f" ({why(p)})" if p=='intake/acquisition' else '') for p,i in rows)
b=open(d+'body.tmpl').read().replace('@@NOTICES@@',t).replace('@@N@@',str(n))
open(d+'body.md','w').write(b); print(n,len(b))
