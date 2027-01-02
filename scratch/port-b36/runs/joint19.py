import re
S='/tmp/claude-0/s/003111130468/scratchpad/p19/'; foot="🤖 Generated with [Claude Code]"
parts=[("b18-acts","An AI's own words of an office's acts (item 1261)"),
("b18-registers","An AI's own words for registers and wizards (item 1261)"),
("b18-plans","An AI's own words in plans (item 1261)"),
("b18-packets","An AI's own words in counsel packets and the assistant's finds (item 1261)"),
("b18-votes","A vote taken back is told to what rests on it (nagh8xrps, nqbktftv5)"),
("b18-merged","A vote entered twice and merged (ncxnaaaq0)"),
("b18-aside","What was set aside in Calculation can be taken up (n9405thrp)"),
("b19-aside","What was set aside on Power, Money trail and Standard can be taken up (nm5w1896p, nekfe2qxh, n88p1v700)"),
("b19-moved","A packet for a lawyer says that a law in it was renumbered or moved (nzwg3fyp6)")]
def part(f,title,name="pr.md"):
    t=open(S+f+'/'+name).read().split(foot)[0].rstrip(); t=t.split('\n',1)[1] if t.startswith('#') else t
    return f"\n# {title}\n"+re.sub(r'(?m)^(#+) ',lambda m:'#'*max(3,len(m[1])+1)+' ',t)+"\n"
out="# An AI's own words in the packages that followed, a vote taken back, and a rule that a record not shown contradicts\n\nTen finished branches of the open notices (item 1255), landing together so that the suites above run once. What decides who may learn of what was drawn on paper and read blind first, and its code read by somebody new.\n"
for u,t in parts: out+=part(u,t)
out+=part("p39-apart","A case says beside a rule that a record not shown is in conflict with it (item 1304, nc0vjnr8f; by Port)","body.md")
out+=open(S+"b18-joint/met.md").read()
out+="\n"+foot+"(https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01RAN5eoMw4fbEMeUfsYXoMG\n"
open(S+'b18-joint/pr.md','w').write(out); print(len(out),"characters (GitHub takes 65536)")
