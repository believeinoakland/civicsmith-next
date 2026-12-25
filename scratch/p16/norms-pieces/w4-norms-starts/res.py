import re
R=re.compile(r'<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> origin/main\n',re.S)
def do(f,fn):
    s=open(f).read(); s,n=R.subn(lambda m:fn(m[1],m[2]),s); assert n==1,(f,n); open(f,'w').write(s)
do('.github/workflows/ci.yml',lambda o,t:t.replace('world-capture|','world-capture|world-norms|'))
do('biome.json',lambda o,t:t.rstrip('\n')+',\n'+o)
do('docs/engineering/substrate/workflows/move-imports.mjs',lambda o,t:t.replace('"tools/world-capture"','"tools/world-capture", "tools/world-norms"'))
sep='    },\n    {\n'
for f in ['packages/ui/feed/test/workers/tsconfig.json','tools/template/test/workers/tsconfig.json']:
    do(f,lambda o,t:t+sep+o)
for f in ['packages/ui/feed/turbo.json','tools/template/turbo.json']:
    do(f,lambda o,t:t.replace('/world-capture/src/**"','/world-capture/src/**", "$TURBO_ROOT$/tools/world-norms/src/**"'))
do('pnpm-workspace.yaml',lambda o,t:t+o)
do('tools/template/README.md',lambda o,t:t+'\n'+o)
do('tools/world/package.json',lambda o,t:t.rstrip('\n')+',\n'+o)
