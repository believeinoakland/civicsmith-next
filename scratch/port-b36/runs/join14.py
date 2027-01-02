# joins the descriptions of the units that land together into p19/b14-joint/pr.md, and their ids; usage: join14.py
import re,os
S='/tmp/claude-0/s/003111130468/scratchpad/p19/'
foot="🤖 Generated with [Claude Code]"
parts=[('b13-tables','Unit 3 (item 1221): the tables of acts'),('b14-parts','Unit 8a (item 1230): which bodies an office is part of'),('b14-measures','Unit 4 (item 1231): the measures over a table of acts'),('b14-reads','Reads for the count in a project, corrected offices, and who sees a request to the registers (item 1238)')]
def part(f,title):
    t=open(S+f).read().split(foot)[0].rstrip(); t=t.split('\n',1)[1] if t.startswith('#') else t
    return f"\n# {title}\n"+re.sub(r'(?m)^## ','### ',t)+"\n"
out="""# Like cases and what a government is held to: tables of what offices did, how to measure them, and which bodies an office is part of

Units 3, 4 and 8a, with small repairs, of [like cases](docs/engineering/slices/port/owed/like-cases.md) and [held to](docs/engineering/slices/port/owed/held-to.md) (items 1221, 1230, 1231 and 1238; Bob's item 954). Both lie low in the tiers, so they land together and the suites above run once. Each contract was read blind on paper before its code, each unit's code by somebody other than its writer, and the readers' own mends by somebody else again.
"""
for u,t in parts: out+=part(u+'/pr.md',t)
out+="\n# slice/plan-replies, its tests alone\n\nEach call of a case first stores what was written before it, as in `slice/plans` and `slice/escalation`: the first run of ci ended a case of 57 seconds, since the platform allows one storage operation thirty.\n"
out+=open(S+"b14-joint/canon.md").read()
out+="\n"+foot+"(https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01RAN5eoMw4fbEMeUfsYXoMG\n"
os.makedirs(S+'b14-joint',exist_ok=True); open(S+'b14-joint/pr.md','w').write(out)
ids=[]
for u,_ in parts: ids+=re.findall(r'\bn[0-9a-z]{8}\b',open(S+u+'/ids.txt').read())
open(S+'b14-joint/ids.txt','w').write(','.join(dict.fromkeys(ids))); print(len(out),ids)
