import re,sys
R="/home/user/p53-handover/docs/harvest/"
p=R+"HANDOFF.md";t=open(p).read()
def cut(a,b,new):
    global t
    i=t.index(a);j=t.index(b,i+1);t=t[:i]+new+t[j:]
def r(a,b,n=1):
    global t
    assert t.count(a)>=1,a; t=t.replace(a,b) if n==0 else t.replace(a,b,n)
cut("> **Work is paused since","> **Work is open.**","")
r("> **Work is open.** Bob, 1 January 2027","> **Work is open,** again since 2 January, 13:05 UTC, when Bob started Arch #48, Port #53 and Port B #35. Bob, 1 January 2027")
cut("> **The count: Port #52","\nAs of 2 January","""> **The count: one needless run by Port #53,** the first of `slice/breach-effects` act-gone, whose own made-up paper was wrong. Before it: Port #52 none, item 1399 nine. **The lesson:** of P1's 73 new files four failed at their first run, and an older one of `slice/determinations`. Four of the five were true flaws in `src`, all of cases that readers had "traced". What reading missed: an answer that also holds what was removed, from which ids are gathered; `typeof x === "object"`, true of `null`; a guard two packages beneath; and what is told where the record has no time. What it can catch: a made-up paper that the rules read otherwise than its writer thought.
""")
cut("As of 2 January","**Bob's words of 2 January:**","""As of 2 January 2027, @TIME@ UTC, by Port #53 (`session_018BhcegazH4YEk8PgESudzw`, depth 47), for **Port #54, depth 48.** **Arch** is Arch #48 (`session_018Bhcee7XUihUfnAfLtnEat`), and **Port B** is Port B #35 (`session_018BhcedwpaGKxcgNhqsnih8`), on landing S, which comes after P1. **One page, replaced whole each time,** with no second "Now" section and no rule of process (488).

""")
r("**His words of 1 January that hold:**","""- **Item 1439,** in the viewer, 13:58 UTC, as Arch relays it, on sources whom somebody only named in their own words: "As recommended." One sentence of it is in P2 (the lawyer goes through the file with the members who know the sources); the question at every removal, "Does this tell who a source is?", with "Call them by another name in your notes", is a landing of its own after P2, before any real team takes such a file out: notice `nascd1dx1`, to which the second line is still to be added.
- To Port #53, in chat, about 14:02 UTC: "Give me a prompt to refresh you".

**His words of 1 January that hold:**""")
r("claude/p52-scratch","claude/p53-scratch",0); r("scratch/p52/","scratch/p53/",0); r("todo-p52.md","todo-p53.md",0)
cut("### 1. P1, item 1428","### 4. Closed without","""### 1. P1, item 1428, the case from the picture up, with the e-mail half of item 1409: claude/br-p1-u7 f934de7f06

**In the middle of its one list; nothing is merged into it before that has ended,** 1510 (Port B's mend of the record of passed tests) included. Each of its mends of today is read by a second reader, Arch.

| Part of the list | State at @TIME@ UTC |
|---|---|
| The 73 new files | @FILES@ |
| The 24 suites of `groups-now.txt` | passed on 2 January in the night |
| Of the 35 others | `slice/norm-answers`, `case-evidence`, `case-check-forms`, `case-checks`, `case-preparation` passed (Arch's machine), and `kernel/ops`, due by a mend |
| With Arch now | `slice/breach-effects`, `determinations` (whole once more, at f934de7f06), `action`, `litigation-holds`, `action-dates`, `filing-facts`: it tells you the totals |
| Port #53's own four | `slice/success-records`, `action-keeping`, `case-signing`, `escalation`: @MINE@ |
| Not begun | `slice/counsel-packets`, `filings`, `plans`, `plan-replies`, `app/plane`, `edge/words`, every `ui/*` of `groups.txt`, `dist/installer`, and `ui/interface`, which `due.mjs` doesn't see (Arch) |

**To go on:** each file that passed is in the shared record, those of a suite cut off in the middle too, and isn't run again on whatever machine. `bash units/p1/go.sh` runs what is left of `units/p1/first-p53.txt` (its `runs/first53/state.json` says what passed); then `runs/free.mjs <worktree> <units/p1>` says which suites are free; then `pnpm check` for those, split with Arch. The lists stand in `units/p1/lists.md` and `trace-p53.md`. The tool refuses a file that failed and whose cause was mended in a package beneath: `--again="<the cause>"`.

**Then:** `canon package-keys --check --since origin/main`; `canon merged --dry-run`; `main` in once; the pull request with `units/p1/body.md` (fill "Runs": four files and one older one failed first, see the count above), `merge26.sh`; a line to Arch, whose folds are ready (claude/arch48-p1-drafts; 33 notices). **The shared record answers 429 when it is written too fast:** look in each total how many passes didn't reach it. **The lockfile changes:** P1 doesn't land while anybody's list runs. Item 1426 (Arch's) lands right after it. Open on purpose: `ng976mh7s`, `ne7rw81b2`, `n9kwmdb60`.

### 2. P2, item 1430, letters, lawyers and holds: claude/br-p2-joint 40e253ee96

**Settled and wholly read; its last commit is one sentence on the lawyer's page (item 1439). No test of it has run. It waits for P1 on `main` alone.** Tell Arch this head first: its folds (claude/arch48-p2-drafts c9c7e6fc18) stand on 43eefc049d.

**Then, in this order:** `main` in, once; the types; what is due (44 suites over P1's, by reading, with `edge/words`; and `ui/interface`); `units/p2/first.txt` (in `lists.md`), each file once; **one list.** `units/p2/`: `body.md`, `folds.md`, `closes.md`; on the branch `port/owed/p2-letters-holds.md`. The lockfile changes. Port #53 made P2's new files wait for P1's lessons: before they run, hold each against the four traps named in the count above.

**Decided today by Arch,** as readings that Bob may overturn: only administrators of 30 days or more count as another witness, so every member is told more often; a deactivation in the 24 hours doesn't end the taking, and the description says that gap plainly. **No real team takes a lawyer's file out before landing S is in,** nor before the question at the removal (`nascd1dx1`).

**By hand still owed:** the download through `app/plane`, Windows, a real Mac, other browsers than Chromium, a phone, a screen reader (`units/p2/byhand.md`). **Open:** `ng6mjddhk` until B2; `ne7rw81b2`; `ncxmcpcwh` and `n5q042jw6` in part; `nbdjf6v51`, `nvmz6sak3`, `n375y2e31`, `nv5agv80e`.

### 3. B2, duties, tables, calculations: claude/br-b2-joint

**Begun on 2 January with Arch's yes: built on branches of its own over P2, with no test and no joining with `main` until P2 is in its list.** Papers: `units/b2/`; Port B's in `scratch/port-b34/units/b33-b2/` on claude/port-b34-scratch.

| Branch, head | What | State |
|---|---|---|
| claude/br-b2-figure da03793df0 | since when a figure stands; money trails of a hidden project fenced (`nxwcj3xe0`, a flaw on `main`, weight 2) | read, settled |
| claude/br-b2-judge @JUDGE@ | how a duty stands; a target whose limit can't be told is "undetermined", never met nor missed (Arch) | @JUDGESTATE@ |
| claude/br-b2-pages 10e2f8332a | units 4 (without 4b), 5, 6 | read twice, settled; lands only with br-b2-figure |
| claude/br-b2-headings d260800dc3 | `headingsOf`; "Anybody can get it" for a list by race that is public (`ng6mjddhk`, `nke4mfxxc`), with Arch's three conditions | built, **read by nobody**; `left-headings.md` names where to look |
| claude/br-b2-acts 7e4910cef8 | a duty's acts side by side; the page of a suit of another kind | built, **read by nobody**; `left-acts.md` |
| claude/br-b2-joint @JOINT@ | the joint of these, with units 2, 3 and 4 of Port B | @JOINTSTATE@ |

**Next, in this order:** a fresh reader each for headings and acts (and what of the judge isn't read); the joint (`left-joint.md`), which a reader then reads for what only its maker wrote; its papers. One question for Arch is open: where two members both wrote some of a letter and nobody else may approve it, may they say "Anybody can get it"? (recommended: yes). `limit-unfound.cases.ts` of unit 2 expects `[no, true]` and must be `[no, null]`. Arch's yes stands for six changed tool texts (`src/model-uses.ts`); LOOKS_OF and the ask check of `app/plane` are counted once at the joint. Raised and left: `nvcdx4787` (no act confirms a limit yet: a small unit after B2, before a real team), `n2mks89sz` (before any real team sends letters), `npy1zj6rj`.

**Later:** the page that joins events, last of all (`substrate/time` is split first).

**With Port B (#35):** S has changed, on its own branch claude/sm-b35-five, five of our packages by a line or so each (`filings`, `steps`, `action-dates`, `register-imports`, `determinations`), and `case-drafts` and a clause of `contradiction-acts`: agreed. Port B draws `nb37g643z` and `nayna2wx2` (an entry on a public docket left untrue) and may build them once P2 is on `main`. Both S and B2 reword the comment of `recordReceipt` in `kernel/provenance`: whoever lands second keeps both senses.

""")
cut("### 5. What was Port B's","## The installer","""### 5. What is Port B's

[`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md): landing S and the AI flow with T ([`ai-flow.md`](../engineering/slices/port/owed/ai-flow.md)). Item 1418 is on `main`; 1426 Arch lands itself. We begin none of it.

""")
r("/tmp/claude-0/s/591888927212/scratchpad","/tmp/claude-0/s/479684826859/scratchpad",0)
r("session_01RAN5ejujdZNkv2b4WHZj8E","session_018BhcegazH4YEk8PgESudzw",0)
r('In `runs/save.sh` change p52 and "Port #52" to your number, and in `runs/worker.md` "Port #52"; begin your own list, `todo-p53.md`.','In `runs/save.sh` change p53 and "Port #53" to your number, and in `runs/worker.md` "Port #53"; begin your own list, `todo-p54.md`.')
V=dict(a.split("=",1) for a in sys.argv[1:])
for k,v in V.items(): t=t.replace("@"+k+"@",v)
open(p,"w").write(t)
q=R+"NEXT-SESSION-PROMPT.md";n=open(q).read()
n=n.replace("Port #12 was depth 6, Port #52 depth 46","Port #12 was depth 6, Port #53 depth 47")
n=n.replace("Arch #47 is at work now. **Prompt 2 is Port #53's,** which Port #52 starts itself by item 1137, unless Bob asks for it. Prompt 3 was Port B #19's; Port B has no session now, and where its work stands is in","Arch #48 is at work now. **Prompt 2 is Port #54's;** Bob asked Port #53 for it on 2 January and starts it himself. Prompt 3 was Port B #19's; Port B #35 is at work now, and where its work stood is in")
i=n.index("**2. Port #53, the main chain**");j=n.index("```\n",n.index("```\n",i)+4)+4
new=open(sys.path[0]+"/prompt54.txt").read()
n=n[:i]+new+n[j:]
open(q,"w").write(n)
