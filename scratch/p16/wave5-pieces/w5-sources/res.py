import re
def fix(p,f):
    s=open(p).read(); s=re.sub(r'<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> origin/main\n',f,s,flags=re.S); open(p,'w').write(s)
fix('packages/edge/words/test/read.ts',lambda m:'')
fix('packages/substrate/analysis/contract.ts',lambda m:m[2])
fix('packages/slice/docket/test/workers/world.ts',lambda m:m[2].replace('const { capturing,','const { keeping, capturing,'))
