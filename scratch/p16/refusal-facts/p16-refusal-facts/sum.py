import re
ids=set(open("/tmp/claude-0/s/952222146101/scratchpad/refusal-facts/p16-refusal-facts/landids").read().split())
cur=None;b={}
for l in open("/tmp/claude-0/s/952222146101/scratchpad/refusal-facts/p16-refusal-facts/all.txt"):
    m=re.match(r'(n[0-9a-z]{8})\s',l)
    if m: cur=m[1]
    if cur: b.setdefault(cur,[]).append(l.strip())
print("missing",ids-set(b))
for i in sorted(ids&set(b)):
    t=b[i]; s=' '.join(x for x in t[2:] if x)
    hit=re.findall(r'.{0,70}(?:kernel/ops|edge/words|ui/shell|RefusedWhy|refusalWords|RefusalCame|detailOf|OffendingItems).{0,70}',s)
    print('##',re.sub(r'\s+',' ',t[0])[:80],'|',s[:200], ('|| HIT '+str(hit[:3])) if hit else '')
