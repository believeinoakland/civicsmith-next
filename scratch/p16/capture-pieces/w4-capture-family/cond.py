import re,sys,glob,difflib
skip=set("w2v7z3 39fkyd hcfqvy h3rj9m".split())
for f in sorted(glob.glob('nn/*.txt')):
    k=f[3:9]
    if k in skip: continue
    print('##',k)
    for b in re.split(r'\n(?=n[0-9a-z]{8}  )',open(f).read()):
        L=b.strip().split('\n')
        if not L[0]: continue
        print('*',L[0][:200])
        m=re.search(r'body before:\n(.*?)\n\s*body now:\n(.*?)(\n  \S|\Z)',b,re.S)
        c=[l.strip() for l in L[1:] if l.strip().startswith('change ')]
        if m:
            x,y=m[1].split(),m[2].split()
            o=[]
            for t,a,b1,c1,d in difflib.SequenceMatcher(None,x,y,False).get_opcodes():
                if t!='equal': o.append('-['+' '.join(x[a:b1])+'] +['+' '.join(y[c1:d])+']')
            print('   ',(' ; '.join(o))[:450])
        else:
            r=[l.strip() for l in L[1:] if not l.strip().startswith('cited at')]
            print('   ',' '.join(r)[:650])
