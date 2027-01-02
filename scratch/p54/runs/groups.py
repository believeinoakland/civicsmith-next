# groups.py <worktree> <base ref> <due-a.json> <due-b.json> <out>: the packages due, in groups lowest first, one `pnpm check` a line
import json,sys,subprocess,os
root,base,a,b,out=sys.argv[1:]
a=dict(json.load(open(a)));b=dict(json.load(open(b)))
due={x for x in b if a.get(x)!=b[x]}
for f in subprocess.check_output(['git','-C',root,'diff','--name-only',base,'HEAD'],text=True).split():
    p=f.split('/')
    if p[0]=='packages' and len(p)>3 and (p[3] in('src','test','contract.ts','migrations') or p[3].endswith('.ts')): due.add('/'.join(p[:3]))
ci='dist/ai-list dist/bundler fleet/ai-tester fleet/archive-worker fleet/browser fleet/file-scanner fleet/provider-programs found/formats-container found/signatures slice/seal-format tool/browser-capture ui/shell e2e/journeys'.split()
due={d for d in due if d[9:] not in ci and os.path.isdir(f'{root}/{d}/test')}
m={d:json.load(open(f'{root}/{d}/package.json')) for d in {f'packages/{t}/{n}' for t in os.listdir(f'{root}/packages') if os.path.isdir(f'{root}/packages/{t}') for n in os.listdir(f'{root}/packages/{t}') if os.path.exists(f'{root}/packages/{t}/{n}/package.json')}}
by={v['name']:k for k,v in m.items()}
lv={}
def level(d):
    if d in lv: return lv[d]
    lv[d]=0  # a ring of test worlds counts once
    lv[d]=max([level(by[n])+(by[n] in due) for n in m[d].get('dependencies',{}) if n in by] or [0]); return lv[d]
last=['packages/slice/filings','packages/ui/action']
groups={}
for d in sorted(due-set(last)): groups.setdefault(level(d),[]).append(d)
lines=[];cur=[]
for l in sorted(groups):
    cur+=groups[l]
    if len(cur)>=8: lines.append(cur);cur=[]
if cur: lines.append(cur)
lines.append([x for x in last if x in due])
open(out,'w').write('\n'.join(' '.join(l) for l in lines if l)+'\n'); print(len(due)); print(open(out).read())
