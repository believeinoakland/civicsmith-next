import re
S='/tmp/claude-0/s/003111130468/scratchpad'; p=S+'/p18/runs/PORT-B-HANDOVER.md'; t=open(p).read()
def sub(a,b,n=1):
    global t
    assert a in t,a[:60]; t=t.replace(a,b,n)
sub('# Port B: where it stands (31 December 2026, 17:40 UTC)','# Port B: where it stands (31 December 2026, @@HOUR@@ UTC)')
sub('Port B #19 (`session_01RAN5em3xGtP8GABNjrkgm8`) followed Port B #18,','Port B #20 (`session_01RAN5eoMw4fbEMeUfsYXoMG`) followed Port B #19,')
sub('`b18-<x>`, `b19-<x>` and `b20-<x>` below are folders under `scratch/port-b19/units/` on branch **claude/port-b19-scratch**. What came last stands at the end of `scratch/port-b19/runs/todo-port-b19.md` there','`b18-<x>`, `b19-<x>` and `b20-<x>` below are folders under `scratch/port-b20/units/` on branch **claude/port-b20-scratch**. What came last stands at the end of `scratch/port-b20/runs/todo-port-b20.md` there')
a=t.index('## Before all else: the runner of tests'); b=t.index('## How it is run')
t=t[:a]+open(S+'/p18/runs/page20-middle.md').read()+'\n'+t[b:]
t=t.replace('- **Take the scratch over** from claude/port-b19-scratch, `scratch/port-b19/`,','- **Take the scratch over** from claude/port-b20-scratch, `scratch/port-b20/`,')
t=t.replace('/tmp/claude-0/s/003111130468/scratchpad',S).replace('`port-b19` in save.sh; `sm-b19` in tree-new.sh and push.sh. `open19.sh` opens the branches of sm-b19, `open18.sh` those of sm-b18.','`port-b20` in save.sh; `sm-b20` in tree-new.sh and push.sh. `open20.sh` opens the branches of sm-b20.')
t=t.replace("Start saveloop.sh by setsid; put `runs/pnpm-limit-b5.sh` at /root/.local/bin/pnpm. What happened: `runs/todo-port-b19.md`.","Start saveloop.sh by setsid. What happened: `runs/todo-port-b20.md`.")
t=t.replace("- **`runs/open19.sh <unit>`** opens a pull request from `S/p19/b19-<unit>/pr.md`","- **`runs/open20.sh <unit>`** opens a pull request from `S/p19/b20-<unit>/pr.md`")
t=t.replace("At most four workers and two test suites at once.","At most four workers at once; the runner itself lets one group of suites run at a time, two tasks at once (item 1321).")
t=t.replace("- **Don't merge into a worktree while a check runs in it:** 15 passes of a type check didn't count on 30 December.","- **An edit in a worktree while a check runs there costs the passes it bears on, and no other** (item 1321; tools/build-cache/README.md).")
t=t.rstrip()+'''
- **Four of the heaviest suites side by side run past the platform's 30 seconds for one storage operation:** red twice, green two at a time. The runner keeps to two on a worker's machine; `ci` runs four, so a case near the limit can still fail there: look whether it ever pauses (`setTimeout` of 0) before anything else is suspected.
- **An option that a command doesn't know can end it before anything ran:** look at the first lines of a log before saying that a run is going.
- **Look whether a notice is met before its mend is drawn,** by the date of the last commit on the very function: `nrjqw7mwz` had been mended 16 minutes after it was raised.
- **Before every landing `canon merged --dry-run`, once committed, names no notice "who must act is not stated"** (Arch #37): one package to a line under "Must act".
- **A member who expunges their own words must have them gone, or be told that a hold keeps them:** the held-words unit had this wrong in two packages, and a list of the ways halfway through an act found it.
'''
open(p,'w').write(t)
