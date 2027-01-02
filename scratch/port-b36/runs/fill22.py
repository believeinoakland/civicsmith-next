import re,sys
hour=sys.argv[1]; S="/tmp/claude-0/s/003111130468/scratchpad/"
p="/home/user/sm-b21-handover/docs/harvest/PORT-B-HANDOVER.md"; t=open(p).read()
t=t.replace("[FILL hour]",hour)
t=re.sub(r"\*\*With the next landing that touches `found/passages`:\*\*.*?\n\n","",t)
a=t.index("**Landed on 31 December 2026:**"); b=t.index("## Then, in order")
t=t[:a]+"""**Nothing built is left to land.** Landed on 31 December 2026:

- 1389: a team's own lasting Cloudflare key (item [1301](rulings/1301.md)).
- 1393: what a hold kept of an AI's words goes a day after the last hold has ended, in six packages (item [1336](rulings/1336.md)).
- 1397: the names of places in documents, step A of `n8qqnrppr`, with `nvm8dm6fc`, `nm3f4yw4a` and `nnyvf4vgz`.
- 1400: as 1393, for `slice/following` and `slice/filings`; expunging a document no longer destroys an AI's reason that a hold elsewhere must keep (`nezh5pfq5`, in `slice/filings` and `slice/sweeps`); and a covered property goes from a copy under every name that the file has it by (`nv39mc0m0`).
- 1401: `found/ai-exchange` and `found/ai-jobs`, new, with the five jobs: a rule beside the record, another account, two editions, evidence for and against, working from a table. Nothing uses them yet. Left as it is, and told to the member: a record with more than about 25 days gets no comparison. Its findings: `b21-jobs/read-last.md`.

"""+t[b:]
t=t.replace("## First: land what is built","## What has landed"); assert "[FILL" not in t
open(p,"w").write(t)
q=S+"p18/runs/PROMPT-PORT-B22.md"; u=open(q).read()
u=u.replace(" and what is open: [FILL: whether claude/sm-b21-left and claude/sm-b21-jobs have merged, with their pull requests]."," and what is open.")
a=u.index("A. Land what is built;"); b=u.index("B. Then the page's")
u=u[:a]+"A. What Port B #21 built is on main: 1389, 1393, 1397, 1400 and 1401 (the exchange with an AI and its first five jobs). Nothing of it is left to land, and nothing of it is built again.\n"+u[b:]
u=re.sub(r"\[FILL if not merged:[^\]]*\] ","",u)
u=u.replace("Finished are claude/sm-b21-places, -standard, -hidden (in -left), -exchange, -rule, -editions and -table (in -jobs), -handover,","Finished are every claude/sm-b21-* branch,")
assert "[FILL" not in u; open(q,"w").write(u); print("filled",len(t),len(u))
