import os,sys,shutil
src,dst=sys.argv[1:]
for d,ds,fs in os.walk(src):
  ds[:]=[x for x in ds if x not in('p15x','save.tree','node_modules','.git','dist','__pycache__')]
  for f in fs:
    p=os.path.join(d,f)
    if '/runs' not in d and not ('/p19' in d and f.endswith(('.md','.txt'))) and f not in('left.md','account.md','description.md','pr.md','body.md','findings.md','graph.md','design.md','kernel-gave-way.md','kernel-gave-way-arch.md','mend.md') and not f.startswith('say-'): continue
    if f.endswith(('.json','.md','.py','.sh','.mjs','.txt','.state')) and os.path.isfile(p) and not os.path.islink(p) and os.path.getsize(p)<150000 and not f.endswith('.prompts.txt') and f not in('tsconfig.json','package.json'):
      q=os.path.join(dst,os.path.relpath(p,src)); os.makedirs(os.path.dirname(q),exist_ok=True); shutil.copyfile(p,q)
