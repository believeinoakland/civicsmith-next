p='/home/user/p16-records-2/docs/harvest/HANDOFF.md'
old=open(p).read()
E='../engineering/slices/'
new='''# Civicsmith re-architecture: handoff

As of 25 December 2026, 08:05 UTC, by Port #16 (depth 10), which goes on working after writing it. **This is one page, replaced whole each time.** Never add a second "Now" section; git keeps the older ones. It carries where the work stands, what runs and the queue, and no rule of process (488): that goes in a skill, `BUILDERS.md` or the workflows' README, a rule of Bob's in its ruling too, and what one package owes another in [`OWED.md`](../engineering/slices/port/OWED.md).

**For whoever takes over from Port #16, at any moment.** Port #16 is past depth 6 and starts no successor: Bob does, with the prompt at the end of [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md). Only one porting session works at a time, and the two don't write to each other. What has moved since this was written is read from GitHub: merged and open pull requests, by the branches named here.

## Where the work stands

**Every package whose contract passes 100 KB is split before the first installation** (528, 529), in 14 waves: [`splits/ORDER.md`](../engineering/slices/splits/ORDER.md). Capture, acquisition and the docket are written anew, `intake/sources` is moved (530). **Waves 1 to 3 are complete.**

| Wave, family | Contracts | Folded | Code |
|---|---|---|---|
| 4 `intake/capture` | 524 | 528 | `captured-files` (542, started by nobody yet), the starts (546), the users in `operations` and `following` (569). Three jobs for users and the four pieces are under way |
| 4 `substrate/organisations` | 521 | 525 | `interest-checks` (562), `people` (575). `organisations` is under way |
| 4 `substrate/norms` | 538 | 539 | the starter (550) and the users (558). The two pieces are written and being checked |
| 5 `intake/sources`, `substrate/analysis`, `slice/publication` | 552, 548, 549 | 559, 551, 557 | the starts (566), the first of two jobs for the users (579), `found/part-locks` (567), the class `leaves_locked` (565). No piece yet |
| 6 `intake/acquisition` | 561 | 563 | none |
| 7 `slice/content`; `slice/operations` | 571; 573 | 574; 578, but for one sentence that is held (below) | none |
| 8 `slice/inquiry`, `slice/following` | being written | no | none |

**Beside the waves, since the last handoff:** `ui/subjects` has the money trail, a calculation and a standard (533), the lists of the places chosen (545) and an order held as an obligation (554); a day that an order states (543); what a refusal says beyond its code reaches the caller (568); a team's copy says that it is a reduced one (576); links to a document are withdrawn whoever sees the page (572).

**Known faults of `main`** are in [`faults-now.md`](../engineering/slices/port/faults-now.md): each open flaw notice with the job that mends it. Five have no job yet: two lists that show a failing follow as if it were read (`ui/intake`, `ui/find`), and three notices to administrators or authors that nothing hands to the queue (`slice/export`, `slice/restore`).

## Running

A worktree is `/home/user/<unit>`, a branch `claude/<unit>`.

| Unit | What it is, and how it ends |
|---|---|
| `w4-capture-users-intake` | Pull request 577, being mended; then merged, closing `nes5dysmw` |
| `w4-capture-users-slices` | Capture's users in the slices; lands by its own pull request. After it `w4-capture-users-rest`, the last |
| `w4-gathering`, `w4-review`, `w4-withholding` | Pieces of capture: the first checked and being fixed, the second in its second part of two, the third in its first of two. Each ends with "WAITS TO LAND", for they land together. `w4-capture` is done and waits so |
| `w4-organisations` | The family's last piece; lands by itself, and must meet `nv3n4x2k5` (what a refusal names) first |
| `w4-norms` | Both pieces of norms, being checked; lands by itself |
| `w5-users-rest` | The last job for wave 5's users; lands after `w4-capture-users-slices`, `w4-capture-users-rest` and `w4-organisations` |
| `sf-time`, `sf-captured` | Small flaws in `substrate/time` and `intake/captured-files`, being fixed; each lands by itself |
| `w8-inquiry-contracts`, `w8-following-contracts` | Wave 8's contracts, documents alone; each lands by itself, and the discussion session is then told, to fold it |

A unit that isn't merged and has nobody at work goes on from its branch: `from: 'build'`, `'check'`, `'mend'` or `'land'`, as [`workflows/README.md`](../engineering/substrate/workflows/README.md), "Waiting", says.

## Queued, in this order

Each is a script made and tried dry, `runs/<name>.js` with its arguments in `runs/<name>.json` ("Where things are"). At most eight workers at once.

| Script | Waits for |
|---|---|
| `facts` (three units: what a refusal names, in `money`, `obligations`, `ties`, `judgments` and `interest-checks`; the roster that prints the surname first) | nothing |
| `small-flaws-2-subjects` | `w4-norms` ended |
| `small-flaws-3-reading`, `small-flaws-6-tests` | `w4-capture-users-intake` ended |
| `capture-pieces-5-family`: capture's four pieces, one landing | all four written and checked; all five units of capture's users on `main` |
| `looks-403`: pull request 403 joined to `main` | the landing of capture |
| `store-copies-2-declared` | `w4-organisations`; amended first (the hold below) |
| `wave5-pieces-2-analysis` | `w5-users-rest`, `w4-norms` |
| `wave5-pieces-3b-sources`, then `-3c-source-parts` | `w5-users-rest`, the landing of capture; 3c also `store-copies-2`; both amended first (the hold below) |
| `wave5-pieces-4-publication` (three units) | `w5-users-rest`, the landing of capture |
| `wave6-pieces-1-file-safety` | `w4-capture-users-intake` |
| `wave6-pieces-2b-users`, **not** `-2-users`: it takes the worlds of `slice/content` with it | `w4-capture-users-intake` (`w5-starts` is in) |
| `wave6-pieces-3-ground`, then `-4-text-interpretation`, `-5-acquisition`, `-6-family`, `-7-after` | the landing of capture, `w6-file-safety`, `w6-starts`; each then for the one before, `-6` also for `w6-worlds` |
| `wave7-pieces-2-operations-users` | `w6-worlds`, `w5-users-rest`, `w4-capture-users-rest` |
| `wave7-pieces-3-standing-acts`, then `-4-sweeps-operations` | that one, the landings of capture and of wave 6; `-4` also `w6-after`. **Both amended first:** take out what rests on `w7-looks-acts` (`forgetLookWords`) |
| `wave7-pieces-6-content` (`-5-content-worlds` isn't needed) | the landing of wave 6, `w6-after`, `w6-worlds` |

**In no script yet:** the complete copy itself (export, restore, `tool/team-copy`, its signature and screens), after `source-parts`; `ui/subjects` taking up what `datasets` newly offers; the five flaws without a job; waves 8 to 14, whose contracts may be written a wave ahead.

**After or beside the waves,** in this order:

1. Each tie of a product to a step (555, partly met), before `slice/action` and `slice/assistant` are written; what the designs ask of `slice/guides`; the six packages without code under 100 KB: `determinations` before wave 14, then `case-signing`, `filings`, `escalation`, `plans`, `assistant`. With `slice/projects`, `app/plane` gives it `lifecycleReader` of `kernel/authority`. Before a first case is signed: a copy older than its last publishing (`qpbfggyy6`).
2. The other screens (493), in the order of [`e-ui-port.md`](../engineering/slices/port/e-ui-port.md). `ui/question` waits for `slice/inquiry`; ruling 546's words in `ui/published` for the docket, wave 10.
3. The installer; the trial installation and its walks (454, 457); the full development release (457); real AIs (459). Nothing is installed while a flaw notice is open (531).

## The held pull requests

None merges as it stands. Each branch stays; the pull request is closed unmerged once its last piece, and what is carried over from it, has landed. No transcript, workflow folder or scratch file of a docket unit is deleted.

| Pull request | Waits for |
|---|---|
| 400 `intake/capture` | written anew in wave 4; its parts of `fetch` and `kernel/provenance` are in (544) |
| 396 `substrate/analysis` | moved: its part of `norms` with `w4-norms`, the rest in wave 5 |
| 403 the log of looks | lands after capture, by `looks-403`; GitHub may then show it as merged by itself |
| 401 court orders | moved in wave 5, but for its commit 4a843341, which 461 landed |
| 406 `intake/sources` | moved in wave 5 |
| 405 `intake/acquisition` | written anew in wave 6; its changes under `found/` have landed (469) |
| 407, 410 the docket | written anew in wave 10. Before that lands, the canon change `ck2gak7bn` (two docket packages) is folded again: it was backed out (`c04h7h6m9`), since `main` has one |

## Open with Bob, in the viewer

He can't look a question up by its key: name it by what it asks. Most were decided while he is away and ask whether he agrees. **Two hold work back:**

- **Should words that may name who gave the team something be locked in a complete copy too?** (`qs50tj6m6`) Until he answers, the class `complete_copy_only` isn't built and no table is sorted into it: `store-copies-2`, `wave5-pieces-3b` and `-3c` are amended so before they start.
- **May one member remove all of a watch, a request or a sweep (`qnasf4bwr`), or of a follow (`qny0exanm`)?** The removing itself is built as decided. That the address then also goes out of the log of looks isn't: it goes further than what he approved in item 558 (c). So the unit `w7-looks-acts` (`wave7-pieces-1-looks`) **isn't started,** and that sentence isn't folded.

**The others:** an older file of a register refused (`q85w3kpdt`); a judgment whose rule turns out not to have applied (`q6nvarze9`); when a plan's phase starts (`qc5c2wp2h`); which notes on a document's text a member sees when nothing is missing (`q3nxh09s0`); a response taken back after it was listed (`q7tgj9am9`); taking out of a stage what another member put there (`q21epqkh7`); whether members are told when a document leaves an edition they cite (`qd8st048v`); who is told that something about a person was removed (`qavfr7w14`); an office that an administrator corrects (`qkxjbs7xa`); what a day is called that a report recommends (`qf4q7t6zg`); when what must be destroyed is in the edition's own words (`q9v5vr4zg`); accepting a spreadsheet that our engine found to differ (`qkfafhpsp`); what may be done with a published case after an older copy is put back (`qpbfggyy6`); whether a source is still known by their secret after a move (`qmxtm1q7x`); files that wait in the inbox, in a copy (`qkrdzdmzv`); whether the warning of missing withdrawals ends (`q945n7yqb`); confirming a passage read only in part (`q5n1hj04j`); a page's history that names who limited a document (`q1fxfsd33`).

**Not done, for want of his go-ahead:** 14 pages of `port/owed/` whose rows are in `OWED.md` still stand, since the permission check refused their removal: `p15-saves`, `p16-instance-lists`, `p16-subjects-lists`, `p14-subjects-needs`, the four `w3-ai-*`, `w3-time-contracts`, the three `w3-calendar*`, `w3-fetch-rest`, `w3-member-sign-ins`. They do no harm.

**Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.

**Held:** no secret scanning (422); no search engine's results page is fetched (382); publishing at a set time waits until after the beta (82); the browser tool goes to no store until he confirms it (377); StepFun's, Xiaomi's and Warp's programs, and a key for Cursor, Devin and Tabnine, aren't offered before they are tried. Technical: a recipe from outside is held to `found/calc`'s `cells` bound, with a figure in `found/runtime-limits`.

## How he works

In [`workflows/README.md`](../engineering/substrate/workflows/README.md), "The session that coordinates". **He is away since 25 December, about 06:13 UTC:** development goes on, questions are decided by the session's own recommendation, and each is put in the viewer and ends "Do you agree, Bob?" His words stand there.

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. Next free: 634 (569 is kept for the answer to `qd8st048v`), given out by the discussion session. The descriptions up to 576 are numbered |
| What is owed, and what only Bob can do | [`OWED.md`](../engineering/slices/port/OWED.md), and the pages in `port/owed/` not yet taken in |
| What every slice contract keeps | [`RULES.md`](../engineering/slices/contracts/RULES.md) |
| How a package is built; how units are run | [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| **Port #16's runs** | the branch `claude/p16-scratch`, never merged, under `scratch/p16/`: `runs/` has every script, its arguments, the programs that make them, and `todo-p16.md`, Port #16's own list, newer than this page. At 08:01 UTC the branch had `runs/` alone, and not the units' accounts and `left.md`, which stand in Port #16's scratchpad. Port #15's are on `claude/p15-scratch`, Port #14's on `claude/p14-scratch` |
| To take the runs over | copy `scratch/p16/` to your scratchpad. With `sed`, replace the path `/tmp/claude-0/s/952222146101/scratchpad` by yours and the session `session_01RAN5ekKRevu9zWPZcPXaUn` in the trailer by yours, in the `.json`, `.js`, `.py` and `.sh` files alike. The worktrees aren't there: make each from its branch, or give a unit not begun `make: true` and `base: "origin/main"`. Then make each script anew from its arguments with `mk.py` |
| Its small programs, in `runs/` | `status.py`: who is at work; `lands.py`: what each landing returned since last asked; `land.py <run> <unit> [from] [pr]` and `pieces-on.py`: a run of one unit that goes on; `stuck.sh`: tests that stand still; `save.sh`: pushes every branch and this scratch |
| The limit on whole checks | `/root/.local/bin/pnpm`, on Port #16's machine alone: at most two `pnpm check` at once, a third while 6 GB are free. With more the memory ran out, and tests failed falsely or hung. A new container needs its like (a lock around `pnpm check`) |
| The checkers' findings on the held code | `claude/p11-evidence`; the earlier docket's on `claude/p9-docket-evidence` |
| The sessions | The discussion session is Arch #12, `session_01RAN5ekJCzWNgSyTo3U95Lq`, on this same account. Tell it that you have taken over; after that only results and stops, and which contracts are on `main` to fold. Its handoff is [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md), its brief [`DISCUSSION.md`](DISCUSSION.md). It gives out §6 numbers |
| The prompt for a session | [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md) |
'''
open(p,'w').write(new)
q='/home/user/p16-records-2/docs/harvest/NEXT-SESSION-PROMPT.md'
t=open(q).read()
def s(a,b):
  global t
  assert t.count(a)==1,a[:60]; t=t.replace(a,b)
s("Port #13 ran at depth 7, Port #14 at depth 8, Port #15 at depth 9, and Bob starts Port #16, at depth 10, himself, on the same account but in a new container, which sees only this repository and the canon.","Ports #13 to #15 ran at depths 7 to 9. Port #16 runs now, at depth 10, since 25 December 2026, and starts no successor: Bob starts Port #17, at depth 11, himself, in a new container, which sees only this repository and the canon.")
i=t.index("The prompt for Port #16, which Bob starts")
t=t[:i]+'''The prompt for Port #17, which Bob starts in the Civicsmith environment, once Port #16 has stopped or he has stopped it:

> You are Port #17, the porting session of the Civicsmith re-architecture, at depth 11. Port #16 worked before you and starts nothing new; send it nothing. The handoff may be some hours old: how each unit it names ended is read from GitHub, and Port #16's last list is scratch/p16/runs/todo-p16.md on the branch claude/p16-scratch. Everything you need is in believeinoakland/civicsmith-next. Read docs/harvest/NEXT-SESSION-PROMPT.md on main and follow it from its first step.
'''
open(q,'w').write(t)
