import re
S='/tmp/claude-0/s/033419828868/scratchpad/p19/'; foot="🤖 Generated with [Claude Code]"
parts=[("b18-acts","An AI's own words of an office's acts (item 1261)"),
("b18-registers","An AI's own words for registers and wizards (item 1261)"),
("b18-plans","An AI's own words in plans (item 1261)"),
("b18-packets","An AI's own words in counsel packets and the assistant's finds (item 1261)"),
("b18-votes","A vote taken back is told to what rests on it (nagh8xrps, nqbktftv5)"),
("b18-merged","A vote entered twice and merged (ncxnaaaq0)"),
("b18-aside","What was set aside in Calculation can be taken up (n9405thrp)"),
("b19-aside","What was set aside on Power, Money trail and Standard can be taken up (nm5w1896p, nekfe2qxh, n88p1v700)"),
("b19-moved","A packet for a lawyer says that a law in it was renumbered or moved (nzwg3fyp6)")]
def part(f,title):
    t=open(S+f+'/pr.md').read().split(foot)[0].rstrip(); t=t.split('\n',1)[1] if t.startswith('#') else t
    return f"\n# {title}\n"+re.sub(r'(?m)^(#+) ',lambda m:'#'*max(3,len(m[1])+1)+' ',t)+"\n"
out="# An AI's own words in the packages that followed, and a vote taken back\n\nNine finished branches of the open notices (item 1255), landing together so that the suites above run once. What decides who may learn of what was drawn on paper and read blind first, and its code read by somebody new.\n"
for u,t in parts: out+=part(u,t)
out+="\n"+foot+"(https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8\n"
open(S+'b18-joint/pr.md','w').write(out); print(len(out),"characters (GitHub takes 65536)")
