import re,subprocess,textwrap
fs="substrate/norms substrate/money substrate/judgments substrate/ties substrate/entities substrate/time substrate/contracts substrate/organisations substrate/obligations substrate/analysis substrate/calendar substrate/norm-binding substrate/people slice/publication".split()
for f in fs:
    p=f+'/contract.ts'; t=open(p).read()
    i=t.index('CaptureStart.resting'); a=t.rindex('/**',0,i); b=t.index('*/',i)+2
    c=t[a:b]
    n=re.sub(r'`intake/capture`(\'s|, gives what this\s+\*?\s*returns to its)',r"`intake/withholding`\1",c)
    n=n.replace('CaptureStart.resting','WithholdingStart.resting')
    lines=n.split('\n'); old=c.split('\n')
    first=next(k for k in range(len(old)) if old[k]!=lines[k])
    if any(len(l)>121 for l in lines[first:]):
        words=' '.join(re.sub(r'^\s*\*  ','',l) for l in lines[first:]).split(' ')
        out=[]; cur=' * '
        for w in words:
            if len(cur)+1+len(w)>121 and w!='*/': out.append(cur); cur=' * '
            cur+=' '+w
        out.append(cur)
        lines[first:]=out
    n='\n'.join(lines)
    open(p,'w').write(t[:a]+n+t[b:])
