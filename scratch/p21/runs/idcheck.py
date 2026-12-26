# python3 idcheck.py <json>...: names in backquotes in a run's prompts that stand nowhere in main's packages, tools and docs, and paths under docs/ that main hasn't.
import json,re,sys,os,subprocess
R='/tmp/claude-0/s/053059964164/scratchpad/p18/prep16'
if not os.path.exists(R+'/packages'): subprocess.check_call('git -C /home/user/civicsmith-next archive origin/main packages tools | tar x -C '+R,shell=True)
I=R+'/ids.txt'
if not os.path.exists(I):
    w=set()
    for d,_,fs in os.walk(R):
        for f in fs:
            if f.endswith(('.ts','.md','.json','.mjs','.sql','.tsx')):
                try: w|=set(re.findall(r'[A-Za-z_][A-Za-z0-9_]*(?:-[a-z0-9]+)*|[a-z0-9]{6,9}',open(os.path.join(d,f)).read()))
                except UnicodeDecodeError: pass
    open(I,'w').write('\n'.join(w))
ids=set(open(I).read().split('\n'))
allowed=set()
for a in sys.argv[1:]:
    for c in json.load(open(a))['chains']:
        for u in c:
            t=' '.join(str(u.get(k) or '') for k in ('name','read','task','notes','probes','land','parts','halves','title'))
            bad=sorted({m for m in re.findall(r'`([^`\s]+)`',t) for x in re.findall(r'[A-Za-z_][A-Za-z0-9_-]*',m) if x not in ids and not set(x.split('-'))<=ids})
            paths=sorted({p for p in re.findall(r'(?:docs|packages|tools)/[\w./-]*\w',t) if not os.path.exists(R+'/'+p) and not p.endswith(u['short'])})
            print(u['short'],'| ids',bad,'| paths',paths)
