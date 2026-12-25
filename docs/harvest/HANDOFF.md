# Civicsmith re-architecture: handoff

As of 25 December 2026, 09:40 UTC, by Port #16 (depth 10), which goes on working after writing it. **This is one page, replaced whole each time.** Never add a second "Now" section; git keeps the older ones. It carries where the work stands, what runs and the queue, and no rule of process (488): that goes in a skill, `BUILDERS.md` or the workflows' README, a rule of Bob's in its ruling too, and what one package owes another in [`OWED.md`](../engineering/slices/port/OWED.md).

**For whoever takes over from Port #16, at any moment.** Port #16 is past depth 6 and starts no successor: Bob does, with the prompt at the end of [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md). Only one porting session works at a time, and the two don't write to each other. What has moved since this was written is read from GitHub: merged and open pull requests, by the branches named here.

## Where the work stands

**Every package whose contract passes 100 KB is split before the first installation** (528, 529), in 14 waves: [`splits/ORDER.md`](../engineering/slices/splits/ORDER.md). Capture, acquisition and the docket are written anew, `intake/sources` is moved (530). **Waves 1 to 3 are complete.**

| Wave, family | Contracts | Folded | Code |
|---|---|---|---|
| 4 `intake/capture` | 524 | 528 | `captured-files` (542) and every job for its users (546, 569, 577, 583, 592). The other four pieces are written and wait to land together |
| 4 `substrate/organisations` | 521 | 525 | `interest-checks` (562), `people` (575). `organisations` is being landed |
| 4 `substrate/norms` | 538 | 539 | all of it (550, 558, 585) |
| 5 `intake/sources`, `substrate/analysis`, `slice/publication` | 552, 548, 549 | 559, 551, 557 | the users (566, 579, 590), `found/part-locks` (567), the class `leaves_locked` (565). Of the pieces, analysis's are under way |
| 6 `intake/acquisition` | 561 | 563 | `file-safety` (599). The users are under way |
| 7 `slice/content`; `slice/operations` | 571; 573 | 574; 578, but for one sentence that is held (below) | none |
| 8 `slice/following`; `slice/inquiry` | 586; 591 | 587; 593 | `found/row-changes` is being mended after its check |
| 9 `slice/case-drafts`; `slice/contradiction`; `slice/registers`; `slice/import` | 602; 603; 604; 605 | not yet: the discussion session folds all four | none |

**Beside the waves, since the last handoff:** refusals say what they name in eight packages of the substrate (594, 597, 601); `ui/intake` and `ui/find` say of a follow that it isn't read, and why (598); small flaws in `substrate/time`, `intake/captured-files` and `found/readers-civic` (582, 584, 600); tests that failed under load, with one clock for them, `tools/clock` (589, 596, 606).

**Known faults of `main`** are in [`faults-now.md`](../engineering/slices/port/faults-now.md): each open flaw notice with the job that mends it. **Two have no job yet:** `fleet/browser` doesn't give when an archive took each thing a page loaded (`nckq250j3`), and `kernel/provenance` can't state that such an instant is unknown (`n64q7711z`).

**`intake/file-safety`'s contract has 99,472 of 100,000 bytes:** a split is drawn (`DESIGN-BRIEF.md`) before its next change.

## Running

A worktree is `/home/user/<unit>`, a branch `claude/<unit>`.

| Unit | What it is, and how it ends |
|---|---|
| `w4-organisations` | The family's last piece, being landed |
| `p16-fetch-folder`, `p16-reason-cut` | Flaws in `intake/fetch` and `kernel/provenance`, being mended; the landing of capture waits for both. The first is based on `p16-fetch-archived` |
| `w4-gathering` | Written; the mends of its second check are being read |
| `w5-analysis` | `datasets`, `analysis` and `patterns`, the second of three parts |
| `w6-users-find`, then `w6-worlds` | Acquisition's users; each lands by itself, after the two below |
| `w8-row-changes` | `found/row-changes`, being mended after its check; lands by itself |
| `fb-notices-told`, `fb-closing` | Three notices that nobody is shown (`slice/export`, `slice/restore`); closing a restoration over many calls (`kernel/store`) |

**Written and waiting to land:**

| Unit | Waits for |
|---|---|
| `p16-fetch-archived` (`intake/fetch`, two flaws) | pull request 608, open; then it closes `nbcbp264x` and `n72edy8ab` |
| `w6-starts`, then `w6-users-content` | nothing: 585, which held the first back, is on `main`, and nobody is landing them. All of acquisition's other users stand on them |
| `w4-capture`, `w4-review`, `w4-withholding` | the landing of the four pieces together |

What is left of each stands in its `left.md`. A unit that isn't merged and has nobody at work goes on from its branch: `from: 'build'`, `'check'`, `'mend'` or `'land'`, as [`workflows/README.md`](../engineering/substrate/workflows/README.md), "Waiting", says.

## Queued, in this order

Each is a script made and tried dry, `runs/<name>.js` with its arguments in `runs/<name>.json` ("Where things are"). At most eight workers at once.

| Script | Waits for |
|---|---|
| `small-flaws-3-reading` | nothing |
| `small-flaws-2-subjects` | `w4-organisations` |
| `capture-pieces-5-family`: capture's four pieces, one landing | `w4-gathering` ended; `p16-fetch-archived`, `p16-fetch-folder` and `p16-reason-cut` on `main` or finished on their branches |
| `looks-403`: pull request 403 joined to `main`, without what it does for a follow and a register (the hold below) | the landing of capture |
| `store-copies-2-declared` | `w4-organisations`; amended first (the hold below) |
| `wave5-pieces-3b-sources`, then `-3c-source-parts` | the landing of capture; 3c also `store-copies-2`; both amended first (the hold below) |
| `wave5-pieces-4-publication` (three units) | the landing of capture |
| `wave6-pieces-3-ground`, then `-4-text-interpretation`, `-5-acquisition`, `-6-family`, `-7-after` | the landing of capture, `w6-starts`; each then for the one before, `-6` also for `w6-worlds` |
| `wave7-pieces-2-operations-users` | `w6-worlds` |
| `wave7-pieces-3-standing-acts`, then `-4-sweeps-operations` | that one, the landings of capture and of wave 6; `-4` also `w6-after`. Both are amended for the hold on the log of looks |
| `wave7-pieces-6-content` (`-5-content-worlds` isn't needed) | the landing of wave 6, `w6-after`, `w6-worlds` |
| `wave8-pieces-2-find-marks` | `w6-users-find` |
| `wave8-pieces-3-question-users` | `w6-worlds`; its second unit also `wave7-pieces-2` |
| `wave8-pieces-4-following-users` | `wave7-pieces-2` |
| `wave8-pieces-5-question-keeping` | `w5-analysis`, publication's pieces |
| `wave8-pieces-6-question-ground`, then `-7` to `-9`, then `-10-question-family` | 3 and 5, the landings of capture, sources and wave 6, `w6-after`, `slice/content`'s pieces |
| `wave8-pieces-11-follow-ground`, then `-12` to `-15-following-family` | 1 (`w8-row-changes`), 2 and 4, the landings of capture and of wave 6, `w6-after`, `wave7-pieces-3` and `-4` |

**In no script yet:** the split of `intake/file-safety`; the two flaws without a job; the complete copy itself (export, restore, `tool/team-copy`, its signature and screens), after `source-parts`; `ui/subjects` taking up what `datasets` newly offers; the pieces of wave 9; the contracts of waves 10 to 14, which may be written a wave ahead. **To take in before they start:** `nm7bt8c7x` into the paper of `slice/following` and `wave8-pieces-13`; `tools/clock`, by each unit that [`fb-clock.md`](../engineering/slices/port/owed/fb-clock.md) names, where its script doesn't say it (waves 4 to 6).

**After or beside the waves,** in this order:

1. Each tie of a product to a step (555, partly met), before `slice/action` and `slice/assistant` are written; what the designs ask of `slice/guides`; the six packages without code under 100 KB: `determinations` before wave 14, then `case-signing`, `filings`, `escalation`, `plans`, `assistant`. With `slice/projects`, `app/plane` gives it `lifecycleReader` of `kernel/authority`. Before a first case is signed: a copy older than its last publishing (`qpbfggyy6`).
2. The other screens (493), in the order of [`e-ui-port.md`](../engineering/slices/port/e-ui-port.md). `ui/question` waits for `slice/inquiry`; ruling 546's words in `ui/published` for the docket, wave 10.
3. The installer; the trial installation and its walks (454, 457); the full development release (457); real AIs (459). Nothing is installed while a flaw notice is open (531).

## The held pull requests

None merges as it stands. Each branch stays; the pull request is closed unmerged once its last piece, and what is carried over from it, has landed. No transcript, workflow folder or scratch file of a docket unit is deleted.

| Pull request | Waits for |
|---|---|
| 400 `intake/capture` | written anew in wave 4; its parts of `fetch` and `kernel/provenance` are in (544) |
| 396 `substrate/analysis` | moved: its part of `norms` is in (585), the rest in wave 5 |
| 403 the log of looks | lands after capture, by `looks-403`; GitHub may then show it as merged by itself |
| 401 court orders | moved in wave 5, but for its commit 4a843341, which 461 landed |
| 406 `intake/sources` | moved in wave 5 |
| 405 `intake/acquisition` | written anew in wave 6; its changes under `found/` have landed (469) |
| 407, 410 the docket | written anew in wave 10. Before that lands, the canon change `ck2gak7bn` (two docket packages) is folded again: it was backed out (`c04h7h6m9`), since `main` has one |

## Open with Bob, in the viewer

He can't look a question up by its key: name it by what it asks. Most were decided while he is away and ask whether he agrees. **Two hold work back:**

- **Should words that may name who gave the team something be locked in a complete copy too?** (`qs50tj6m6`) Until he answers, the class `complete_copy_only` isn't built and no table is sorted into it: `store-copies-2`, `wave5-pieces-3b` and `-3c` are amended so before they start.
- **Does an address stay in the log of looks when the watch, request, sweep, follow or register import it came from is removed for good (`qm0f8pp6d`)?** It asks too whether one member may remove all of a watch, a request or a sweep, and who is told; `qny0exanm` asks that of a follow. The removing itself is built as decided. That the address goes out of the log isn't: it goes further than what he approved in item 558 (c). `qm0f8pp6d` took the place of `qnasf4bwr` and `qdh5wvf52`.

**The others:** an older file of a register refused (`q85w3kpdt`); a judgment whose rule turns out not to have applied (`q6nvarze9`); when a plan's phase starts (`qc5c2wp2h`); which notes on a document's text a member sees when nothing is missing (`q3nxh09s0`); a response taken back after it was listed (`q7tgj9am9`); taking out of a stage what another member put there (`q21epqkh7`); whether members are told when a document leaves an edition they cite (`qd8st048v`); who is told that something about a person was removed (`qavfr7w14`); an office that an administrator corrects (`qkxjbs7xa`); what a day is called that a report recommends (`qf4q7t6zg`); when what must be destroyed is in the edition's own words (`q9v5vr4zg`); accepting a spreadsheet that our engine found to differ (`qkfafhpsp`); what may be done with a published case after an older copy is put back (`qpbfggyy6`); whether a source is still known by their secret after a move (`qmxtm1q7x`); files that wait in the inbox, in a copy (`qkrdzdmzv`); whether the warning of missing withdrawals ends (`q945n7yqb`); confirming a passage read only in part (`q5n1hj04j`); a page's history that names who limited a document (`q1fxfsd33`). **New since the last handoff:** whether somebody is told that a project they can't see relies on a watch (`qe65e259h`); whether a question that another rests on may be deferred (`q0pxqcr2b`); opening a private question whose rejected account rests on another that the team can't see (`qx8tc345z`); taking back a match between a document in hand and a posted copy (`qymjc1j19`); a signed note that is only the address of a paid result (`qy0j95h3k`); whether a source's entry is read again once a member has removed what came of it (`q8275w0p9`); a telephone number or address in a draft, for a reader outside (`qemvg2wn7`), and sentences that rest on what may be shown no more (`q8x8b8y9a`); a file cut as older because of a reading its bringer can't see (`q7gmvh76n`); who is told of a document deleted from an imported edition (`qb8436jb9`).

**Not done, for want of his go-ahead:** 14 pages of `port/owed/` whose rows are in `OWED.md` still stand, since the permission check refused their removal: `p15-saves`, `p16-instance-lists`, `p16-subjects-lists`, `p14-subjects-needs`, the four `w3-ai-*`, `w3-time-contracts`, the three `w3-calendar*`, `w3-fetch-rest`, `w3-member-sign-ins`. They do no harm.

**Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.

**Held:** no secret scanning (422); no search engine's results page is fetched (382); publishing at a set time waits until after the beta (82); the browser tool goes to no store until he confirms it (377); StepFun's, Xiaomi's and Warp's programs, and a key for Cursor, Devin and Tabnine, aren't offered before they are tried. Technical: a recipe from outside is held to `found/calc`'s `cells` bound, with a figure in `found/runtime-limits`.

## How he works

In [`workflows/README.md`](../engineering/substrate/workflows/README.md), "The session that coordinates". **He is away since 25 December, about 06:13 UTC:** development goes on, questions are decided by the session's own recommendation, and each is put in the viewer and ends "Do you agree, Bob?" His words stand there.

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. Next free: 680 (569 is kept for the answer to `qd8st048v`), given out by the discussion session. The descriptions of every pull request merged up to 644 are numbered (607, 610, 618 and 642 hold no decision of their own) |
| What is owed, and what only Bob can do | [`OWED.md`](../engineering/slices/port/OWED.md), and the pages in `port/owed/` not yet taken in |
| What every slice contract keeps | [`RULES.md`](../engineering/slices/contracts/RULES.md) |
| How a package is built; how units are run | [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| **Port #16's runs** | the branch `claude/p16-scratch`, never merged, under `scratch/p16/`: `runs/` has every script, its arguments, the programs that make them, and `todo-p16.md`, Port #16's own list, newer than this page. Beside it stand the units' accounts and `left.md`, one folder a run. Port #15's are on `claude/p15-scratch`, Port #14's on `claude/p14-scratch` |
| To take the runs over | copy `scratch/p16/` to your scratchpad. With `sed`, replace the path `/tmp/claude-0/s/952222146101/scratchpad` by yours and the session `session_01RAN5ekKRevu9zWPZcPXaUn` in the trailer by yours, in the `.json`, `.js`, `.py` and `.sh` files alike. The worktrees aren't there: make each from its branch, or give a unit not begun `make: true` and `base: "origin/main"`. Then make each script anew from its arguments with `mk.py` |
| Its small programs, in `runs/` | `status.py`: who is at work; `lands.py`: what each landing returned since last asked; `land.py <run> <unit> [from] [pr]` and `pieces-on.py`: a run of one unit that goes on; `stuck.sh`: tests that stand still; `save.sh`: pushes every branch and this scratch |
| The limit on whole checks | `/root/.local/bin/pnpm`, on Port #16's machine alone: at most two `pnpm check` at once, a third while 6 GB are free. With more the memory ran out, and tests failed falsely or hung. A new container needs its like (a lock around `pnpm check`) |
| The checkers' findings on the held code | `claude/p11-evidence`; the earlier docket's on `claude/p9-docket-evidence` |
| The sessions | The discussion session is Arch #12, `session_01RAN5ekJCzWNgSyTo3U95Lq`, on this same account. Tell it that you have taken over; after that only results and stops, and which contracts are on `main` to fold. Its handoff is [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md), its brief [`DISCUSSION.md`](DISCUSSION.md). It gives out §6 numbers |
| The prompt for a session | [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md) |
