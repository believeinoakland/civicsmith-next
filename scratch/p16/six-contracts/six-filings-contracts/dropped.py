import re
from lib import parse
P={n:t for n,t,_ in parse(open('source.ts').read())}
ren={'readText':'readOutgoing','TextShown':'OutgoingShown','PrepareRefused':'TextPrepareRefused','setFilingsProposalAside':'setTheoryAside'}
new={}
for f in ['slice-filings.ts','slice-counsel-packets.ts']:
    for n,t,_ in parse(open('/home/user/six-filings-contracts/docs/engineering/slices/splits/contracts/'+f).read()): new.setdefault(n,[]).append((f,t))
k=lambda t:re.findall(r'// canon:(\w+)',t)
for n,t in P.items():
    for f,x in new.get(ren.get(n,n),[]):
        d=[c for c in k(t) if c not in k(x)]
        if d: print(f,ren.get(n,n),d)
