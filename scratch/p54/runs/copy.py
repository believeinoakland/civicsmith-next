import os,sys,shutil
src,dst=sys.argv[1:]
for d,ds,fs in os.walk(src):
  ds[:]=[x for x in ds if not (d.endswith('units/br-case') and x in('t','t2')) and x not in('p15x','npm','save.tree','node_modules','.git','dist','__pycache__')]
  for f in fs:
    p=os.path.join(d,f)
    if d.endswith('/walk/pictures') and f.endswith('.png'):
      q=os.path.join(dst,os.path.relpath(p,src)); os.makedirs(os.path.dirname(q),exist_ok=True); shutil.copyfile(p,q); continue
    if '/walk-' in d and 'scripts' in d and f.endswith(('.ts','.js')) and os.path.getsize(p)<60000:
      q=os.path.join(dst,os.path.relpath(p,src)); os.makedirs(os.path.dirname(q),exist_ok=True); shutil.copyfile(p,q); continue
    if '/runs' not in d and f not in('close.txt','ids.txt','ids-final.txt','ids-joint.txt','once.txt','once-all.txt','once-low.txt','joined.txt','left.md','account.md','description.md','pr.md','pr-body.md','body.md','findings.md','graph.md','design.md','decided.md','for-arch.md','for-others.md','for-coordinator.md','reader-tests.md','findings-2.md','q.md','filters.md','tests.md','sums.md','on-1060.md','on-br-7c.md','on-br-7.md','q1.md') and not f.startswith('say-') and not f.endswith('.md'): continue
    if f.endswith(('.json','.md','.py','.sh','.mjs','.txt','.state')) and os.path.isfile(p) and not os.path.islink(p) and os.path.getsize(p)<150000 and not f.endswith('.prompts.txt') and f not in('tsconfig.json','package.json'):
      q=os.path.join(dst,os.path.relpath(p,src)); os.makedirs(os.path.dirname(q),exist_ok=True); shutil.copyfile(p,q)
