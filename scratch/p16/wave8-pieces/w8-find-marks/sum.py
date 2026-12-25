import re,glob,sys
S=sys.argv[1]; ids=set(open(S+'/ids.txt').read().split()); seen=set()
for f in sorted(glob.glob(S+'/n.*.txt')):
    t=open(f).read(); print('##',f.split('/n.')[-1])
    for b in re.split(r'(?m)^(?=n[0-9a-z]{8}  )',t):
        i=b[:9]
        if i in ids and i not in seen:
            seen.add(i); lines=b.split('\n'); body=' '.join(x.strip() for x in lines[1:])
            body=re.sub(r'A known flaw of main \(.*?\)\.','',body); 
            m=re.search(r'What goes wrong:(.*?)(What it breaks|$)',body)
            print(lines[0][:150],'|',(m.group(1) if m else body[:330])[:420])
print('missing',ids-seen)
