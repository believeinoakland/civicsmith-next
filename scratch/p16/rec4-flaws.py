import json,glob,re
ff=open('/home/user/p16-records-4/docs/engineering/slices/port/faults-now.md').read()
s=set()
names=dict(re.findall(r'tier \S+ (\S+)\s+\d+ open\s+`([^`]+)`',open('/tmp/claude-0/s/952222146101/scratchpad/rec4-notices.txt').read()))
from collections import Counter
kc=Counter(); open_=set()
for f in sorted(glob.glob('*.json')):
  for n in json.load(open(f)):
    kc[n['kind']]+=1
    if n['kind']=='flaw':
      open_.add(n['id'])
      if n['id'] not in ff: print('NEW',n['id'],names[n['package']],n['subject'],n['at'][:16],'\n   ',n['detail'][:1500].replace('\n',' '))
print(kc,len(open_))
ids=set(re.findall(r'`(n[0-9a-z]{8})`',ff))
print('in page not open:',sorted(ids-open_))
