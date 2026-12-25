import sys,re
pkg=sys.argv[1]; want=set(sys.argv[2:])
s=open(f'/home/user/w4-capture-family/packages/{pkg}/contract.ts').read()
# split in top-level chunks at blank lines followed by '/**' or '//' or export at col 0
parts=re.split(r'\n(?=(?:/\*\*|// |export |type |const |interface ))',s)
buf=''
names=[]
for p in parts:
    m=re.match(r'(?:export )?(?:type|const|interface|function|async function|class) (\w+)',p)
    if m:
        t=buf+p
        names.append(m.group(1))
        if m.group(1) in want: print(t.strip()+'\n')
        buf=''
    elif re.match(r'export|import',p): buf=''
    else: buf+=p+'\n'
if not want: print(' '.join(names))
