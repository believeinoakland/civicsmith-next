# Merges finished jobs one at a time: land.py <transcripts' folder> [--past <notice id>,...] <workflow id>:<label of its last worker>:<branch>[:after=<branch>] ...
# A job merges only if its worker's transcript was read as OK, `ci` is green, and it doesn't say that it waits, unless only for
# notices named by --past (those that may stand, harvest map §6 item 533) or for a branch before it that has merged. Anything
# else is printed and left alone. The folder: ~/.claude/projects/<project>/<session>/subagents/workflows of the session that ran them.
import sys,json,re,subprocess,time
D,*args=sys.argv[1:]; ALLOWED=set()
if args[:1]==["--past"]: ALLOWED=set(args[1].split(",")); args=args[2:]
R="repos/believeinoakland/civicsmith-next"
def gh(*a): return subprocess.run(["gh","api",*a],capture_output=True,text=True).stdout.strip()
jobs=[]
for a in args:
    w,l,b,*r=a.split(":"); jobs.append(dict(w=w,l=l,b=b,after=r[0][6:] if r else None))
done=set()
def read(j):
    lab={};said=ok=None
    try: lines=open(f"{D}/{j['w']}/journal.jsonl").read().splitlines()
    except FileNotFoundError: return None,None
    for x in lines:
        try: d=json.loads(x)
        except ValueError: continue
        if d["type"]=="started": lab[d["agentId"]]=d.get("label")
        elif d["type"]=="result":
            n=lab.get(d.get("agentId"))
            if n==j["l"]: said=str(d.get("result"))
            if n=="compacted? "+j["l"]:
                m=re.search(r"(OK|COMPACTED|NOT FOUND) \d+K",str(d.get("result"))); ok=m.group(0) if m else "UNREAD"
    return said,ok
while jobs:
    for j in list(jobs):
        if j["after"] and j["after"] not in done: continue
        said,ok=read(j)
        if said is None or ok is None: continue
        why=None
        if not ok.startswith("OK"): why=ok
        elif re.match(r"\W*WAITS:",said): why="it waits: "+said[:700]
        elif re.match(r"\W*WAITS TO LAND",said):
            named=set(re.findall(r"\bn[0-9a-z]{8}\b",said))
            if not named or named-ALLOWED: why="it waits to land: "+said[:900]
        pr=gh(f"{R}/pulls?head=believeinoakland:claude/{j['b']}&state=open","--jq",".[0].number // empty")
        if not why and not pr: why="no pull request: "+said[:500]
        if why: print("STOP",j["b"],why,flush=True); jobs=[x for x in jobs if x is not j and x["after"]!=j["b"]]; continue
        p=subprocess.run(["bash","/home/user/civicsmith-next/docs/engineering/substrate/workflows/merged.sh",pr],capture_output=True,text=True)
        print(p.stdout.strip().split("\n")[-1],j["b"],ok,flush=True); jobs.remove(j)
        if p.returncode==0: done.add(j["b"])
        else: jobs=[x for x in jobs if x["after"]!=j["b"]]
    time.sleep(20)
print("DONE")
