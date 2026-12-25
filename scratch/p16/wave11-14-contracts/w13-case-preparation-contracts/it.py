import re,sys
def items(path):
    L=open(path).read().split('\n'); out=[];i=0;n=len(L);pend=[]
    # returns list of (name,start,end) incl. leading comments
    st=re.compile(r'^(export )?(declare )?(type|const|interface|function) (\w+)')
    res=[];cstart=None;k=0
    while k<n:
        l=L[k]
        if l.startswith('// ----'): cstart=None;k+=1;continue
        if l.startswith('/**') or l.startswith('//') or l.startswith(' *') :
            if cstart is None: cstart=k
            k+=1;continue
        m=st.match(l) or re.match(r'^(export )(declare )(type|const) (\w+)',l)
        if m or l.startswith('export {') or l.startswith('export type {'):
            s=cstart if cstart is not None else k
            e=k;d=0
            while True:
                t=re.sub(r'//.*','',L[e]) if not re.search(r'["\'].*//.*["\']',L[e]) else L[e]
                t2=re.sub(r'"[^"]*"','',t)
                t2=t2.replace('=>','')
                d+=sum(t2.count(c) for c in '({[<')-sum(t2.count(c) for c in ')}]>')
                if t.rstrip().endswith(';') and d<=0: break
                e+=1
            name=m.group(4) if m else l
            res.append((name,s,e,k)); cstart=None;k=e+1;continue
        if l.strip()=='' : cstart=None
        k+=1
    return L,res
if __name__=='__main__':
    L,r=items(sys.argv[1]); want=sys.argv[2:]
    for n,s,e,k in r:
        if not want: print(n,sum(len(x.encode())+1 for x in L[s:e+1]))
        elif n in want: print('\n'.join(x for x in L[s:e+1] if not x.strip().startswith('// canon:')));print()
