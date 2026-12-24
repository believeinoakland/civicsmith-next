import re
s=open('/tmp/claude-0/s/874049660826/scratchpad/p10-provider-programs/lab/pty.txt').read()
seen=set()
for l in s.replace('\r','\n').split('\n'):
    l=re.sub(r'\s{3,}','   ',l).strip()
    if l and l not in seen and re.search(r'[A-Za-z]{3}|\d',l): seen.add(l); print(l[:300])
