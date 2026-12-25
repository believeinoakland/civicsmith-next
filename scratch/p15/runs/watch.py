# watch.py: ends at the first news: a claude/ pull request above 498 opened, merged, closed, in conflict or failed in ci; or a chain's unit that waits, fails or landed.
import json,subprocess,time,glob,os
S='/tmp/claude-0/s/818204523521/scratchpad/runs/watch-state.json'
W='/root/.claude/projects/-home-user-civicsmith-next/711122d7-cb84-571b-a50b-ddf669535af1/subagents/workflows/'
R='repos/believeinoakland/civicsmith-next'
def gh(p,q):
    r=subprocess.run(['gh','api',p,'--jq',q],capture_output=True,text=True); return r.stdout.strip() if r.returncode==0 else None
def look():
    o=gh(f'{R}/pulls?state=all&per_page=30&sort=created&direction=desc','[.[]|select(.number>498 and (.head.ref|test("^claude/(w[234]-|p1[45]-)")))|{n:.number,ref:.head.ref,s:(if .merged_at then "merged" else .state end),sha:.head.sha}]')
    if o is None: return None
    now={}
    for p in json.loads(o or '[]'):
        s=p['s']
        if s=='open':
            c=gh(f"{R}/commits/{p['sha']}/check-runs?check_name=ci",'.check_runs[0].conclusion // ""')
            m=gh(f"{R}/pulls/{p['n']}",'.mergeable_state')
            if c=='failure': s='CI FAILED '+p['sha'][:8]
            elif m=='dirty': s='CONFLICT'
        now[str(p['n'])]=f"{p['ref']} {s}"
    for f in glob.glob(W+'wf_*/journal.jsonl'):
        for l in open(f):
            try: x=json.loads(l)
            except: continue
            r=str(x.get('result',''))
            if x.get('type')=='result' and (r.lstrip('* ').startswith('WAITS') or r.startswith('Auto-merge') or r.startswith('COMPACTED')): now[x['agentId']]=os.path.basename(os.path.dirname(f))+' '+r[:260]
    for m in ('port w3-fetch-rest',):
        for f in glob.glob(W+'wf_*/agent-*.jsonl'):
            if ('Worker mark: ' in (h:=open(f).read(3000))) and m in h.split('Worker mark: ')[1][:60]: now[m]='STARTED: stop '+os.path.basename(os.path.dirname(f))
    return now
old=json.load(open(S)) if os.path.exists(S) else None
t=time.time()
while time.time()-t<6600:
    now=look()
    if now is not None:
        if old is None: old=now; json.dump(now,open(S,'w'))
        news={k:v for k,v in now.items() if old.get(k)!=v}
        json.dump(now,open(S,'w')); old=now
        news={k:v for k,v in news.items() if not v.endswith(' open') and ' Auto-merge' not in v}
        if news:
            print('\n'.join(f'{k}: {v}' for k,v in news.items())); break
    time.sleep(45)
else: print('nothing new in 110 minutes')
