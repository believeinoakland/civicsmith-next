import re,sys
def strip(l):
    l=re.sub(r'"(?:[^"\\]|\\.)*"','""',l); l=re.sub(r'`(?:[^`\\]|\\.)*`','``',l)
    return l
def parse(path):
    lines=open(path).read().split('\n'); items={}; order=[]; sec=None; i=0
    while i<len(lines) and not lines[i].startswith('// ---- '): i+=1
    pend=[]
    while i<len(lines):
        l=lines[i]
        m=re.match(r'// ---- (.*) ----$',l)
        if m: sec=m.group(1); pend=[]; i+=1; continue
        if l.startswith('export '):
            st=[];d=0;inc=False
            while True:
                t=strip(lines[i]); st.append(lines[i])
                if inc:
                    if '*/' in t: t=t.split('*/',1)[1]; inc=False
                    else: t=''
                t=re.sub(r'/\*.*?\*/','',t)
                if '/*' in t: t=t.split('/*',1)[0]; inc=True
                t=t.split('//')[0]
                d+=sum(t.count(c) for c in '([{')-sum(t.count(c) for c in ')]}')
                i+=1
                if d==0 and not inc and t.rstrip().endswith(';'): break
            name=re.match(r'export (?:declare )?(?:const|type|class|function) (\w+)',st[0]).group(1)
            assert name not in items,name
            items[name]={'sec':sec,'text':'\n'.join(pend+st)}; order.append(name); pend=[]
            continue
        if l.strip()=='' : 
            if pend: print('LOOSE',sec,pend[:1]); pend=[]
        else: pend.append(l)
        i+=1
    return items,order
if __name__=='__main__':
    it,o=parse('source.ts'); print(len(o))
    d=open('/home/user/w9-import-contracts/docs/engineering/slices/splits/import.md').read()
    asg={}
    for part in re.split(r'\n### ',d.split('## Full assignment')[1])[1:]:
        p=re.match(r'`([^`]+)`',part).group(1)
        for m in re.finditer(r'`(\w+)` \d+',part): asg.setdefault(m.group(1),[]).append(p)
    print(len(asg),'missing',[n for n in o if n not in asg],'extra',[n for n in asg if n not in it],'double',[n for n in asg if len(asg[n])>1])
    import json; json.dump({n:asg[n][0] for n in asg},open('assign.json','w'))
    tot={}
    for n in o:
        tot[asg.get(n,['?'])[0]]=tot.get(asg.get(n,['?'])[0],0)+len(it[n]['text'].encode())+1
    print(tot)
    # titles
    ts={}
    for l in open('canon.txt'):
        m=re.match(r'([0-9a-z]{6})  \S+ · \S+\s+(.*)',l)
        if m: ts[m.group(1)]=m.group(2).strip()
    for m in set(re.findall(r'// canon:(\w+) — (.*)',open('source.ts').read())):
        if ts.get(m[0])!=m[1]: print('TITLE',m,ts.get(m[0]))
