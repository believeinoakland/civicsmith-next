# fills the page and prompt 3; usage: mkhand16.py <HH:MM> <joint state file> <merging state file>
import re,sys
T,J,M=sys.argv[1],open(sys.argv[2]).read().strip(),open(sys.argv[3]).read().strip()
S='/tmp/claude-0/s/003111130468/scratchpad/p19/'; R='/home/user/sm-b16-handover/docs/harvest/'
top=open(S+'b16-handover-top.md').read().replace('@TIME@',T).replace('@JOINT@',J).replace('@MERGING@',M)
rest=open(S+'b16-handover-old-rest.md').read()
def sub(a,b,t,n=1):
    assert t.count(a)>=1,a; return t.replace(a,b) if n==0 else t.replace(a,b,n)
rest=sub('claude/port-b15-scratch, `scratch/port-b15/`','claude/port-b16-scratch, `scratch/port-b16/`',rest)
rest=sub('/tmp/claude-0/s/003111130468/scratchpad','/tmp/claude-0/s/003111130468/scratchpad',rest)
rest=sub('`port-b15` in save.sh; `sm-b15` in tree-new.sh; `sm-b1[345]` in push.sh','`port-b16` in save.sh; `sm-b16` in tree-new.sh; `sm-b1[3456]` in push.sh',rest)
rest=sub('`open15.sh` opens the branches of sm-b15 (`open14.sh` those of sm-b14)','`open16.sh` opens the branches of sm-b16 (`open15.sh` those of sm-b15)',rest)
rest=sub('`runs/todo-port-b15.md`','`runs/todo-port-b16.md`',rest,0)
rest=sub('**`runs/open15.sh <unit>`** opens a pull request from `S/p19/b15-<unit>/pr.md`','**`runs/open16.sh <unit>`** opens a pull request from `S/p19/b16-<unit>/pr.md`',rest)
rest=sub('`joinlow.py` and `joinui.py` join several descriptions into one.','`joinlow16.py` and `joinui.py` join several descriptions into one.',rest)
rest=sub('Four runs were avoidable on 30 December, each told to Arch:','Some seven runs were avoidable on 30 December, each told to Arch, nearly all after slips in new cases:',rest)
rest=rest.rstrip()+'''
- **A mend that hides something is read until a reading finds nothing, and that took four readers for 1264 and five for 1265.** What ended it was turning the rule round: a place is listed unless it is shown to be safe, a change is told only where every sight allows it.
- **Type-check a joint branch here before its pull request opens** (`pnpm turbo run typecheck --concurrency=2 --continue '--filter=...[origin/main]'`, after `pnpm install`): it found a missing row in `app/plane` for 1294 in minutes. The hook refuses `pnpm exec turbo`.
- **A reader asked one narrow question finds what a whole reading passes over:** 1261 came from a line that a first reader had taken as normal.
'''
page=top.rstrip()+'\n\n**What the assistant and its panel don\'t do yet** stands under "Owes" of [`ui-ai-panel.md`](../engineering/slices/port/owed/ui-ai-panel.md); no real AI has been called. `looksTested` stays `false` until its test (Arch\'s) and Bob\'s word on `mhtmea`.\n\n'+rest
open(R+'PORT-B-HANDOVER.md','w').write(page)
n=open(R+'NEXT-SESSION-PROMPT.md').read()
i=n.index('**3. Port B #16, the open notices**'); a,b=n[:i],n[i:]
e=b.index('\n```\n',b.index('```\nYou are Port B #16'))+5; p,tail=b[:e],b[e:]
p=p.replace('**3. Port B #16, the open notices** (30 December 2026, written by Port B #15;','**3. Port B #17, the open notices** (30 December 2026, written by Port B #16;')
p=p.replace('You are Port B #16, the second porting session','You are Port B #17, the second porting session').replace('Port B #15 (session_012hdw2UEJ4bUswfZ7GAjX6o) worked before you and stops.','Port B #16 (session_01RAN5eoMw4fbEMeUfsYXoMG) worked before you and has stopped.').replace('written by Port B #15. Bob','written by Port B #16. Bob')
k=p.index('2. Read CLAUDE.md'); l=p.index('\nLimits:\n')
p=p[:k]+'''2. Read CLAUDE.md and docs/harvest/PORT-B-HANDOVER.md. If that page on main doesn't name Port B #16 as the one who stopped, read it from the branch claude/sm-b16-handover and ask Bob to let you merge it. Take the notes and scripts over from the branch claude/port-b16-scratch as its "How it is run" says; where runs/todo-port-b16.md there is newer than the page, it governs: its last lines say what comes first. Push your own scratch to claude/port-b17-scratch from your first hour.
3. Tell the present Arch and Port (whom docs/harvest/ARCH-HANDOFF.md and docs/harvest/HANDOFF.md name, or whom list_sessions shows after them: Arch #34 and Port #36 were to follow Arch #33 and Port #35 at about this time) in one line each that you have taken over. Item numbers come from Arch alone: the next free one was 1271.

Merging: the permission check of auto mode refused Port B #16 the script that lands a pull request, though CLAUDE.md allows it. Bob typed to it on 30 December 2026, between 04:50 and 04:53 UTC: "Merge 1294 when green". That was for 1294 alone. '''+M+''' Until he does, ask him for each. Everything else goes on while a merge waits: ask once, plainly, and don't hold other work for it.

The work is the page's "What is left, in order", by the order that Bob chose on 30 December 2026 (item 1255):
A. What is in hand is landed: the low joint pull request, then 1252 and 1254 once Port's joint pull request is on main.
B. What is begun and drawn: norm-binding's part of n98e54kzd first, as soon as Port's joint is on main, since a government can still be said falsely not to have followed a rule; then 1261's steps, 1266's second step and nyrzdebv5.
C. Then the flaws raised and not begun, lowest first; then the other open notices, flaws first within each layer, of slice, ui, app, tool and dist, which are to be sorted first. A notice counts as met only where the code shows it, package by package. A mend that shows or hides something, or that takes a changed contract, is drawn on paper and read blind first. A layer's mends land together in one joint pull request each round, never notice by notice. Where one entry has notices on several packages outside the case, one worker answers them together, the lowest package landing first. A notice that asks for something new which the first walk doesn't need stays open with its reason in work.md, and is no part of "done"; a flaw never stays so.
D. No new unit of like cases, or of what a government is held to, before the first internal walk is through and Arch says so. The case's packages are Port's, subject by subject, and not yours.
'''+p[l:]
p=p.replace('Name your branches claude/sm-b16-<name>; those of claude/sm-b15-* are yours to finish.','Name your branches claude/sm-b17-<name>; those of claude/sm-b15-* and claude/sm-b16-* are yours to finish.').replace('this prompt up to date for Port B #17 on main','this prompt up to date for Port B #18 on main')
a=a.replace('Port B #15 has stopped; prompt 3 is for Port B #16.','Port B #16 has stopped; prompt 3 is for Port B #17.')
open(R+'NEXT-SESSION-PROMPT.md','w').write(a+p+tail); open(S+'prompt17.txt','w').write(p)
print('ok',len(page))
