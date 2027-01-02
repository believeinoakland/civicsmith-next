# joins the descriptions of joint-3 into p19/b15-joint-3/pr.md, and the ids; usage: join15.py <item of 2b>
import re,os,sys
S='/tmp/claude-0/s/003111130468/scratchpad/p19/'; foot="🤖 Generated with [Claude Code]"
parts=[('b14-signing','Part 2a of item 1229: what is suggested against a claim, before a case is signed'),('b14-duties','The duties, step 1 (item 1242): which event met a duty, and withdrawing one')]
def part(f,title):
    t=open(S+f+'/pr.md').read().split(foot)[0].rstrip(); t=t.split('\n',1)[1] if t.startswith('#') else t
    return f"\n# {title}\n"+re.sub(r'(?m)^## ','### ',t)+"\n"
out="# What an AI suggested against a claim is told before a case is signed; a duty's page says what met it\n\nTwo finished branches, landing together so that the suites above run once. Each contract was read blind before its code, each unit's code by somebody other than its writer, and the readers' own mends by somebody else again.\n"
for u,t in parts: out+=part(u,t)
out+="\n"+foot+"(https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01RAN5eoMw4fbEMeUfsYXoMG\n"
os.makedirs(S+'b15-joint-3',exist_ok=True); open(S+'b15-joint-3/pr.md','w').write(out)
print(len(out)); 
for u,_ in parts: print(open(S+u+'/ids.txt').read())
