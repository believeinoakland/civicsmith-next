import subprocess,re,sys
root='/home/user/w4-norms/'
out=subprocess.run(['git','diff','-U0','HEAD','--','packages'],cwd=root,capture_output=True,text=True).stdout
f=None;L={}
for l in out.splitlines():
    if l.startswith('+++ b/'): f=l[6:]
    m=re.match(r'@@ -\S+ \+(\d+)',l)
    if m: n=int(m[1]); continue
    if l.startswith('+') and not l.startswith('+++'):
        if len(l)-1>120 and 'canon:' not in l and 'sql`' not in l: L.setdefault(f,[]).append(n)
        n+=1
for f,ns in L.items():
    s=open(root+f).read().split('\n')
    for n in reversed(ns):
        i=n-1
        while len(s[i])>120:
            m=re.match(r'(/\*\* | \*  \* | \*  |// )',s[i])
            if not m: print('skip',f,i+1); break
            p=' *  ' if not m[1].startswith('//') else '// '
            end=s[i].endswith(' */'); body=s[i][:-3] if end else s[i]
            k=body.rfind(' ',0,121)
            head,tail=body[:k],body[k+1:]
            s[i]=head
            nxt=s[i+1] if i+1<len(s) else ''
            if end or not nxt.startswith(p) or nxt.startswith(' *  * '):
                s.insert(i+1,p+tail+(' */' if end else ''))
            elif nxt.strip()=='*/': s[i+1]=p+tail+' */'
            else: s[i+1]=p+tail+' '+nxt[len(p):]
            i+=1
    open(root+f,'w').write('\n'.join(s))
