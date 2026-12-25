import re
S='/tmp/claude-0/s/952222146101/scratchpad/norms-pieces/w4-norms-users/'
t=open(S+'left.md').read()
b=t[t.index('**What it does.**'):t.index('Ends with:')]
b=re.sub(r'\[Add the run after the merge\.\]','After `main` was merged in, without a conflict: `pnpm check` on what both sides had changed (`substrate/obligations`, `substrate/analysis`, `app/plane`, `slice/following`, `slice/registers`) and on `tools/template`, whose tests cover `tools/world`: all passed. The key lists are right.',b)
b=b[:b.index('**Known faults:**')]
rows={}
for l in open(S+'notices.txt'):
    m=re.match(r'\s+[a-z0-9]{6}  ([a-z]+/[a-z-]+)(?:, which the unit changes)?: (.*)',l)
    if m: rows[m[1]]=re.findall(r'\b(n[a-z0-9]{8}) \(',m[2])
ids=lambda p:', '.join('`%s`'%i for i in rows.pop(p) if i!='nbw6646jg')
rows.pop('substrate/obligations')
o=["**Known faults:** none that this unit makes. It asks `binds` by another handle and changes no answer of it: the flaw of `binds` on `main` (`nh928y9xq`) is mended by the landing of norms.",
"","**Questions for Bob:** none.","",
"**Notices.** Closes `nbw6646jg`: the entry of `substrate/obligations` now says that it asks `substrate/norm-binding` whom a norm binds, and it does. The branch lands past the others that `notices --below` names (item 533), each read. None bears on what changes here:",""]
def g(ps,why): 
    for p in ps: o.append(f"- `{p}`: {ids(p)}. {why}")
g(['substrate/norms'],"The landing of the two pieces, whose code is moved and mended there.")
g(['substrate/analysis'],"Wave 5's jobs on analysis's family: its flaws, item 556, and what entries say of the division (item 609). Here analysis gets one handle.")
g(['found/calc'],"Wave 5's, with analysis.")
g(['app/plane'],"Item 556, the two kinds of a team's copy. Here it only passes on `bindings`.")
g(['slice/determinations'],"The job that writes its code. Here one field of its start changes.")
w="Only its tests' world changes here; these ask for changes of its own code, in its own job."
g(['slice/case-drafts','slice/contradiction','slice/docket','slice/following','slice/import','slice/inquiry','slice/registers','slice/steps'],w)
rest=list(rows)
g(rest,"Only used here, and not changed: its own job's.")
b+='\n'.join(o)+"\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn\n"
open(S+'body.md','w').write(b)
