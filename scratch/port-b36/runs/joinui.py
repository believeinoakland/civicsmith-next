# joins the descriptions of joint-3 into p19/b15-joint-ui/pr.md, and the ids; usage: join15.py <item of 2b>
import re,os,sys
S='/tmp/claude-0/s/003111130468/scratchpad/p19/'; foot="🤖 Generated with [Claude Code]"
parts=[("b15-aside-screens","Item 1249, parts 3a and 3b: what was set aside, on the page it belongs to"),("b15-aside-list","Item 1249, part 3c: the project's list of what was set aside"),("b15-duty-enter","The duties, step 3 (item 1253): a member enters an office's duty"),("b15-repairs","Two repairs: a removed row under each of its ids, and three sentences on home addresses")]
def part(f,title):
    t=open(S+f+'/pr.md').read().split(foot)[0].rstrip(); t=t.split('\n',1)[1] if t.startswith('#') else t
    return f"\n# {title}\n"+re.sub(r'(?m)^## ','### ',t)+"\n"
out="# What was set aside is shown on its page and in the project's list, and can be taken up; a member enters an office's duty\n\nFour finished branches, landing together so that the suites above run once. The drawings were read blind before the code, and each unit's code by somebody other than its writer.\n"
for u,t in parts: out+=part(u,t)
out+="\n"+foot+"(https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01RAN5eoMw4fbEMeUfsYXoMG\n"
os.makedirs(S+'b15-joint-ui',exist_ok=True); open(S+'b15-joint-ui/pr.md','w').write(out)
print(len(out)); 
for u,_ in parts: print(open(S+u+'/ids.txt').read())
