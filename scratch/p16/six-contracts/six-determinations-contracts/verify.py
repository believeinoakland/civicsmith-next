from lib import *
P=R+'/docs/engineering/slices/splits/contracts/'
n=lambda x:re.sub(r',(?=[)}\]>])','',re.sub(r'\s+','',re.sub(r'\n \*  ?',' ',x)))
a=Src(S+'/source.ts'); L=Src(P+'slice-determinations.ts'); U=Src(P+'slice-success-records.ts')
same=[];ch={'L':[],'U':[]};nw={'L':[],'U':[]};g=[]
for k,v in a.items:
    inn=[z for z,x in(('L',L),('U',U)) if k in x.map]
    if not inn: g.append(k);continue
    r=[z for z in inn if n((L if z=='L' else U).map[k])==n(v)]
    if r and len(inn)==1: same.append(k)
    else:
        for z in inn:
            if z not in r: ch[z].append(k)
        if len(inn)==2: print('both',k,'same in',r)
for z,x in(('L',L),('U',U)): nw[z]=[k for k,_ in x.items if k not in a.map]
both=[k for k in L.map if k in U.map]; print('in both papers',both)
print(len(a.items),'source; same',len(same),'gone',g); print('changed L',len(ch['L']),ch['L']);print('changed U',len(ch['U']),ch['U']);print('new',{k:(len(v),v) for k,v in nw.items()})
print('assigned bytes', {z:sum(len(a.map[k].encode())+1 for k in x.map if k in a.map) for z,x in(('L',L),('U',U))}, 'items', len(L.items),len(U.items))
def typeonly(z,x):
    for k in ch[z]:
        s1=re.sub(r'^/\*\*(?:.|\n)*?\*/\n','',a.map[k]); s1=re.sub(r'^// canon.*\n','',s1,flags=re.M); s2=re.sub(r'^/\*\*(?:.|\n)*?\*/\n','',x.map[k]); s2=re.sub(r'^// canon.*\n','',s2,flags=re.M)
        if n(s1)!=n(s2): yield k
print('declaration changed L',list(typeonly('L',L)));print('U',list(typeonly('U',U)))
# sections
for f in ('slice-determinations','slice-success-records'):
    t=open(P+f+'.ts').read(); parts=re.split(r'(?m)^(// ---- .* ----)$',t); print(f,'head+imports',len(parts[0].encode())); acc=len(parts[0].encode())
    for i in range(1,len(parts),2): b=len((parts[i]+parts[i+1]).encode()); acc+=b; print('  ',parts[i],b,acc)
