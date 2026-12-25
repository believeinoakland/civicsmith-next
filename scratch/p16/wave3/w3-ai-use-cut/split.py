import re
def head(s): i=s.index('export const Cases = casesObject({'); return s[:i]
def body(s): i=s.index('export const Cases = casesObject({'); return s[i:]
def deeper(h): return h.replace('"../../contract.ts"','"../../../contract.ts"').replace('from "./','from "../')
def take(path,starts):
    s=open(path).read(); L=s.split('\n'); out=[]
    for st in starts:
        k=[i for i,l in enumerate(L) if l.startswith('  "'+st)]
        assert len(k)==1,(path,st,k)
        a=b=k[0]
        while L[a-1].startswith('  //'): a-=1
        b+=1
        while not (L[b].startswith('  "') or L[b].startswith('  //') or L[b]=='});'): b+=1
        blk=L[a:b]
        while blk and blk[-1]=='': blk.pop()
        out.append('\n'.join(blk)); del L[a:b]
    s='\n'.join(L); s=re.sub(r'\n\n+\}\);\n$','\n});\n',s)
    open(path,'w').write(s); return out
def make(path,comment,h,blocks,deep):
    h=h.split('\n',1)[1] if h.startswith('//') else h
    while h.startswith('//'): h=h.split('\n',1)[1]
    open(path,'w').write(comment+'\n'+(deeper(h) if deep else h)+'export const Cases = casesObject({\n'+'\n\n'.join(blocks)+'\n});\n')
# first those staying behind
lim=open('use/limits.cases.ts').read(); fr=open('use/free.cases.ts').read(); wa=open('use/waiting.cases.ts').read()
make('limits.cases.ts','// The limits an account can be given.',head(lim),take('use/limits.cases.ts',['limits that cannot stand']),False)
make('free.cases.ts','// An administrator\'s agreeing to pay past what the built-in AI does for nothing, and where there is nothing to agree to.',head(fr),take('use/free.cases.ts',['a limit is not set in another currency','an account whose plan gives nothing']),False)
make('upkeep.cases.ts','// What the upkeep finishes of accounts, and when it has nothing to do.',head(wa),take('use/waiting.cases.ts',['a member who left has their key place','a member who came back has the key','with no account and nothing to fetch']),False)
for f in 'calls choosing doors forms unattended openai limits free waiting'.split():
    p='use/%s.cases.ts'%f; s=open(p).read(); open(p,'w').write(deeper(head(s))+body(s))
ra=open('ranking.cases.ts').read()
make('use/budgets.cases.ts','// Each member\'s own budget on an account: what it holds back, and who sees it.',head(ra),take('ranking.cases.ts',['a budget used up on','each member sees their own budget','owners are told of each member']),True)
le=open('lending.cases.ts').read()
blocks=take('lending.cases.ts',["the lender's limit holds","a limit in money counts what teammates'","a teammate's step presents nothing more"])
make('use/lent.cases.ts','// Teammates\' work on an account a member lends: its limit, what counts against it, and a purge of the project.',head(le),blocks,True)
ow=open('owners.cases.ts').read()
b=take('owners.cases.ts',['who paid for an act so far'])
ca=open('catalog.cases.ts').read()
c=take('catalog.cases.ts',['administrators are told that the list is old'])
open('/tmp/claude-0/s/952222146101/scratchpad/wave3/w3-ai-use-cut/two.txt','w').write(b[0]+'\n\n=====\n'+c[0]+'\n\n=====\n'+head(ca)+'\n====\n'+head(ow))
