import re
S='/tmp/claude-0/s/003111130468/scratchpad/p19/'; foot="🤖 Generated with [Claude Code]"
parts=[("b17-why-rest","An AI's own words, beneath the screens (item 1261, step 3)"),
("b17-why-screens","An AI's own words, on the screens (item 1261, step 2; item 1274)"),
("b17-binding","Whether a rule bound an office, over all the days of an act (n98e54kzd, our part)"),
("b17-obligations","What a duty comes to (item 1273, and what a source said)"),
("b17-sight","A stale calculation, and an office's calendar"),
("b17-low-flaws","Covered PDFs: fonts and form fields")]
def part(f,title):
    t=open(S+f+'/pr.md').read().split(foot)[0].rstrip(); t=t.split('\n',1)[1] if t.startswith('#') else t
    return f"\n# {title}\n"+re.sub(r'(?m)^(#+) ',lambda m:'#'*max(3,len(m[1])+1)+' ',t)+"\n"
out="# What an AI had read, what a rule asked on each day, and what a covered PDF still tells\n\nSix finished branches of the open notices (item 1255), landing together so that the suites above run once. What decides who may learn of what, or what is said of a government, was drawn on paper and read blind first; each branch was read by somebody new until a reading found nothing more that weighs: the AI's words by three, the stale calculations by five, the covered PDFs by seven.\n"
for u,t in parts: out+=part(u,t)
out+="\n"+foot+"(https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01RAN5eoMw4fbEMeUfsYXoMG\n"
open(S+'b17-joint/pr.md','w').write(out); print(len(out),"characters (GitHub takes 65536)")
