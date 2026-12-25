import re,sys
f=sys.argv[1]; picks=sys.argv[2]
s=open(f).read()
i=[0]
def r(m):
    p=picks[i[0]] if i[0]<len(picks) else picks[-1]; i[0]+=1
    return m.group(1) if p=='o' else m.group(2) if p=='t' else m.group(1)+m.group(2)
s=re.sub(r'<<<<<<< ours\n(.*?)=======\n(.*?)>>>>>>> theirs\n',r,s,flags=re.S)
open(f,'w').write(s); print(f,i[0])
