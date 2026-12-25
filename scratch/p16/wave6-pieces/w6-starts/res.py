import re
def f(p,g):
    s=open(p).read(); s=re.sub(r'<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> origin/main\n',lambda m:g(m[1],m[2]),s,flags=re.S); open(p,'w').write(s)
f('.github/workflows/ci.yml',lambda a,b:b.replace('world|world-analysis','world|world-acquisition|world-analysis'))
f('docs/engineering/substrate/workflows/move-imports.mjs',lambda a,b:b.replace('"tools/world", ','"tools/world", "tools/world-acquisition", '))
f('tools/world/package.json',lambda a,b:'    "@civicsmith/clock": "workspace:*",\n')
f('pnpm-lock.yaml',lambda a,b:b)
