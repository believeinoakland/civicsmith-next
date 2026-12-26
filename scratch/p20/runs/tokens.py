# tokens.py: what this machine's session and its workers have used, in millions, and one weighted figure (cache write 2, cache read 0.1, output 5, by the price of input)
import json,glob,collections,time
t=collections.Counter()
for f in set(glob.glob('/root/.claude/projects/-home-user-civicsmith-next/**/*.jsonl',recursive=True)):
  if f.endswith('journal.jsonl'): continue
  s={}
  for l in open(f):
    try: j=json.loads(l)
    except: continue
    m=j.get('message'); u=m.get('usage') if isinstance(m,dict) else None
    if u: s[m.get('id')]=u
  for u in s.values():
    for a,b in(('in','input_tokens'),('write','cache_creation_input_tokens'),('read','cache_read_input_tokens'),('out','output_tokens')): t[a]+=(u.get(b) or 0)/1e6
print(time.strftime('%FT%H:%M',time.gmtime()),{a:round(b,1) for a,b in t.items()},'weighted',round(t['in']+2*t['write']+.1*t['read']+5*t['out'],1))
