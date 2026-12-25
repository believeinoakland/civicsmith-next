import re,subprocess
for p in ('operations','following'):
  root='packages/slice/'+p
  print('===',p)
  for f in subprocess.check_output(['git','ls-files',root],text=True).split():
    if not f.endswith('.ts'): continue
    s=open(f).read(); names={}
    for m in re.finditer(r'import (type )?\{([^}]*)\} from "@civicsmith/(intake-(?:gathering|review|withholding|capture))"',s):
      if m[1]: continue
      for n in m[2].split(','):
        n=n.strip()
        if n and not n.startswith('type '): names[n.split(' as ')[-1]]=m[3]
    end=max([m.end() for m in re.finditer(r'\} from "[^"]*";',s)] or [0])
    for n,k in names.items():
      for m in re.finditer(r'(?<![\w.])'+n+r'\b',s[end:]):
        i=end+m.start(); print(f"{f[len(root)+1:]}:{s.count(chr(10),0,i)+1} [{k}] {' '.join(s[i:i+90].split())}")
