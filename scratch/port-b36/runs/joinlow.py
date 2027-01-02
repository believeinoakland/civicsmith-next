# joins the descriptions of joint-3 into p19/b15-joint-low/pr.md, and the ids; usage: join15.py <item of 2b>
import re,os,sys
S='/tmp/claude-0/s/003111130468/scratchpad/p19/'; foot="🤖 Generated with [Claude Code]"
parts=[("b15-duty-days","The duties, step 2 (item 1248): a rule's own days, and taking a match back"),("b15-aside-beneath","Part 3d of item 1249: what lies beneath the project's list of what was set aside"),("b15-small","Money: an amount of a table goes by its document")]
def part(f,title):
    t=open(S+f+'/pr.md').read().split(foot)[0].rstrip(); t=t.split('\n',1)[1] if t.startswith('#') else t
    return f"\n# {title}\n"+re.sub(r'(?m)^## ','### ',t)+"\n"
out="# A duty's own days and a match taken back; proposals found by the question their run was over; an amount of a table by its document\n\nThree finished branches that lie low in the tiers, landing together so that the suites above run once. The contracts were read blind before the code, and each unit's code by somebody other than its writer.\n"
for u,t in parts: out+=part(u,t)
out+="\n"+foot+"(https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01RAN5eoMw4fbEMeUfsYXoMG\n"
os.makedirs(S+'b15-joint-low',exist_ok=True); open(S+'b15-joint-low/pr.md','w').write(out)
print(len(out)); 
for u,_ in parts: print(open(S+u+'/ids.txt').read())
