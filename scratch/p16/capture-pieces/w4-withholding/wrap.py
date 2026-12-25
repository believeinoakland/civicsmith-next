import subprocess,re
p='packages/intake/withholding/contract.ts'
base=subprocess.run(['git','show','HEAD:'+p],capture_output=True,text=True).stdout.split('\n')
old=set(base)
L=open(p).read().split('\n'); out=[]; i=0
while i<len(L):
    l=L[i]
    if l not in old and re.match(r'(/\*\* | \*  |// (?!canon))',l):
        # reflow from here to paragraph end
        j=i; words=[]
        first='/** ' if l.startswith('/** ') else (' *  ' if l.startswith(' *') else '// ')
        cont=' *  ' if first!='// ' else '// '
        ended=False
        while j<len(L):
            m=L[j]
            if j>i and (m.strip()=='*' or not m.startswith(cont) or (cont=='// ' and m.startswith('// -'))): break
            body=m[len(first) if j==i else len(cont):]
            if body.endswith('*/'): words+=body[:-2].split(); ended=True; j+=1; break
            words+=body.split(); j+=1
            # stop once back in step: next line's start equals and current fits
        cur=first.rstrip()+' '*(len(first)-len(first.rstrip())); lines=[]
        empty=True
        toks=words+(['*/'] if ended else [])
        for w in toks:
            if not empty and len(cur)+1+len(w)>120:
                lines.append(cur); cur=cont+w
            else:
                cur+=('' if empty else ' ')+w
            empty=False
        lines.append(cur); out+=lines; i=j
    else: out.append(l); i+=1
open(p,'w').write('\n'.join(out))
