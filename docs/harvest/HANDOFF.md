# Civicsmith re-architecture: handoff

As of 25 December 2026, 12:05 UTC, by Port #16 (depth 10), which goes on working after writing it. **This is one page, replaced whole each time.** Never add a second "Now" section; git keeps the older ones. It carries where the work stands, what runs and the queue, and no rule of process (488): that goes in a skill, `BUILDERS.md` or the workflows' README, a rule of Bob's in its ruling too, and what one package owes another in [`OWED.md`](../engineering/slices/port/OWED.md).

**For Port #17, who may start at any moment.** Port #16 is past depth 6 and starts no successor: Bob does, with the prompt at the end of [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md). Only one porting session works at a time, and the two don't write to each other. What has moved since is read from GitHub: merged and open pull requests, by the branches named here; then `todo-p16.md` ("Where things are"), whose later lines govern.

## Where the work stands

**Every package whose contract passes 100 KB is split before the first installation** (528, 529), in 14 waves: [`splits/ORDER.md`](../engineering/slices/splits/ORDER.md). **The contracts of all 14 waves are on `main` and folded into the canon,** but for the docket's two folds, which wait for its code (Holds). What is left of the waves is code. Waves 1 to 3 are complete.

| Wave, family | Code on `main` | Code on a branch, or none |
|---|---|---|
| 4 `intake/capture` | `captured-files`, every job for its users | the other four pieces, joined and checked: `claude/w4-capture-family` |
| 4 `substrate/organisations`, `substrate/norms` | all (611, 585) | |
| 5 `substrate/analysis` | all (648) | |
| 5 `slice/publication` | the users | both pieces, written and checked: `claude/w5-publication`; two landings more after it |
| 5 `intake/sources` | the users, `found/part-locks` | `inbox` written, `sources` under way: `claude/w5-sources`; `source-parts` not begun |
| 6 `intake/acquisition` | `file-safety`, the starts, all users and worlds (599, 616, 621, 631, 635) | the ground: `claude/w6-pieces`; `text` and `interpretation` under way; `acquisition` not begun |
| 7 `slice/operations`, `slice/content` | none | none |
| 8 `slice/following` | `found/row-changes`, what Find says of a flag (622, 630, 636) | none |
| 8 `slice/inquiry` | the starts and the users (638, 649) | none |
| 9 `slice/contradiction` | the start and the users (652) | none |
| 9 `slice/registers`, `import`, `case-drafts` | none | none |
| 10 docket, 12 projects, 13 case preparation, 14 actions | none | none |
| 11 `slice/understanding` | none | what it needs beneath: `claude/w11-beneath` |
| Six packages without code under 100 KB | what `steps` and `guides` owe them (651); the contracts of `case-signing` (653) and `determinations`, in two (654), on paper | contracts of `filings`, `escalation` under way; `plans`, `assistant` not begun |

**Beside the waves, since the last handoff,** flaws mended: 608, 615, 619, 620, 623, 624, 627, 629, 630. Each open flaw stands in [`faults-now.md`](../engineering/slices/port/faults-now.md) with its job. **Two have none:** `kernel/record` can't cut the reason of a match (`n41zqmz2g`); `substrate/obligations` tells a duty due before its event as overdue only on the event's day (`nptfga6r6`), for after `w11-beneath`. And `np5jffa8d` (`slice/inquiry`) belongs to wave 8's landing, but no script says so: put it into `wave8-pieces-9` and `-10`.

**The critical path** is the landing of capture's family, then wave 6's: sources, publication, waves 7 to 10 and almost all after them wait for one or both.

## Running

A worktree is `/home/user/<unit>`, a branch `claude/<unit>`. A unit that isn't merged and has nobody at work goes on from its branch, by `land.py` in `runs/` or its script, with the `from` given here ([`workflows/README.md`](../engineering/substrate/workflows/README.md), "Waiting"). What is left of it stands in its `left.md`, if it has one.

| Unit | Script | State, and how it is taken up again |
|---|---|---|
| `w4-capture-family` | `capture-pieces-5-family` | Built, checked, the findings mended; being landed. `from: 'land'`. It expects a few failures of tests in `ci`, in packages that its page names; its `left.md` lists the notices it closes |
| `w5-publication` | `wave5-pieces-4-publication`, gone on with as `w5-publication-b` | Written, its check mended. Waits for capture on `main`, then five steps in its `left.md`: `from: 'build'`, the last part |
| `w5-document-deletion`, then `w5-removed-shown` | the same chain | The first is being written on `claude/w5-publication`; the second isn't begun, and has no branch. `from: 'build'` |
| `w5-sources` | `wave5-pieces-3b-sources` | Part 2 of 3, on capture's branch. `from: 'build'`, `part` as its `left.md` says. Lands after capture |
| `w6-text`, `w6-interpretation` | `wave6-pieces-4-text-interpretation` | Part 2 of 4 each, on `claude/w6-pieces`. `from: 'build'` with the `part`. They land with `w6-family`, not by themselves. `intake/text`'s contract has 80 bytes left under 90,000 |
| `w11-beneath` | `wave11-pieces-1-beneath` | Built; its blind check runs. `from: 'check'` |
| `six-filings-contracts`, `six-escalation-contracts` | `six-contracts-3`, `-4` | Documents, being written; nothing committed yet. `from: 'build'` |

**On GitHub?** `save.sh` pushes every branch that a worker has, but those with an open pull request, every hour or so; where a branch is missing, the unit is begun anew by its script. Started since this was written: `wave7-pieces-2-operations-users` and `wave9-pieces-1-register-files`.

## Queued, in this order

Each is a script made and tried dry, `runs/<name>.js` with its arguments in `runs/<name>.json`. Run the numbered ones, never a whole one (`wave9-pieces.js`), whose chains would all start at once. At most eight workers at once. "Capture" and "wave 6" mean the landings of `w4-capture-family` and `w6-family`.

| Script | Waits for |
|---|---|
| `wave7-pieces-2-operations-users` | **nothing: it can start** |
| `wave9-pieces-1-register-files` | **nothing: it can start** |
| `six-contracts-5-plans`, then `-6-assistant` | the papers of 3 and 4 committed; 6 those of 5 |
| `looks-403`: pull request 403 joined to `main`, without what it does for a follow and a register | capture |
| `wave5-pieces-3c-source-parts` | `w5-sources` |
| `wave6-pieces-5-acquisition`, `-6-family`, `-7-after` | 4; then each the one before; 6 also capture |
| `wave7-pieces-3-standing-acts`, `-4-sweeps-operations` | 2, capture, wave 6; 4 also 3 and `w6-after` |
| `wave7-pieces-6-content` (`-5-content-worlds` isn't needed, and `-1-looks` is held) | wave 6, `w6-after` |
| `wave8-pieces-4-following-users` | `wave7-pieces-2` |
| `wave8-pieces-5-question-keeping` | publication |
| `wave8-pieces-6-question-ground`, `-7-inquiry`, `-8`, `-9`, `-10-question-family` | 5, capture, `w5-sources`, wave 6, `w6-after`, `w7-content`; then in turn (8 beside 7, 9 beside 8) |
| `wave8-pieces-11-follow-ground`, `-12` to `-15-following-family` | 4, capture, wave 6, `w6-after`, wave 7's 3 and 4; then in turn |
| `wave9-pieces-2-registers-ground`, `-3`, `-4`, `-5-registers-family` | 1, `looks-403`, capture, wave 6, `w6-after`, `w7-operations`, `w8-following-family`; then in turn |
| `wave9-pieces-6-import-keeping`, `-7-import-lens-arrivals` | capture, publication's two later landings, `w7-operations`, `w8-question-family` |
| `wave9-pieces-9-contradiction`, `-10-contradiction-acts`, `-11-contradiction-screen` | wave 6, `w6-after`, `w7-content`, `w8-question-family`; 11 also `w7-content-after` |
| `wave9-pieces-12-case-drafts` | publication with both later landings, `w5-sources`, capture |
| `wave10-pieces-1-docket-users` | publication; **its pull request, the first fold** (Holds) |
| `wave10-pieces-2-docket-ground`, `-3`, `-4`, `-5`, `-6-docket-family` | 1, capture, sources, publication's three, `w7-content`, `w8-question-family`, `w9-contradiction-acts`; 4 and 5 side by side after 3; **6, the second fold.** After it 407 and 410 are closed |
| `wave11-pieces-2-names`, `-3-understanding`, then `-4-aspirations` and `-5-reevaluation` | `w10-docket-family`; 3 also 1, `w8-question-family`, `w7-content`; 4 also `w8-following-family`, `w7-operations`, wave 6; 5 also `w9-contradiction-acts`, `w9-import-arrivals` |
| `wave12-pieces-1-beneath`; `-2-names-users`, `-3-project-stances`, `-4-project-journal`, `-5-projects` | `w7-operations`; `w11-names`, then in turn: 3 also wave 11's 3 and 5 and `w9-import-lens`; 5 also 1, `w11-aspirations`, `w9-registers-family` |
| `wave13-pieces-1-marks`; `-2-names`, `-3-case-evidence`, `-4-case-checks`, `-5-case-preparation` | `w8-question-family`; `w12-users`, `w9-case-drafts`, `w9-registers-family`, `w10-docket-family`; 3 also `w12-project-stances`; 4 also `w9-contradiction-acts`, `w9-import-arrivals`, `w5-removed-shown` |
| `wave14-pieces-1-names-contracts`, `-2-action-keeping` to `-5-action-dates` | `w12-users`, `w13-names`, `w10-docket-family`, `w11-names`; 2 also `w13-case-preparation`, `w12-projects` and `six-determinations`; then in turn |
| `six-pieces-2-owed`, `-3-determinations`, `-4-case-signing` | all six contracts; 3 also `w12-project-stances`, `w13-names`, `w11-reevaluation`, wave 9's import and contradiction, and it comes before `wave14-pieces-2`; 4 also `w13-case-preparation`, `w12-projects` |
| `six-pieces-5-filings` and `-6-escalation`, `-7-plans`, `-8-plan-replies`, `-9-answer-check`, `-10-assistant` | 3 and `w14-action-dates`; then as `todo-p16.md` says |

**Before a script starts,** its notes on what is on `main` are read against today's `main`. Before `six-pieces-2`, `six-pieces-build.py` is brought into step with the six pages: parts, halves, and a unit for each package that a cut made (`slice/success-records`), and `officeReadAs` in `substrate/organisations`, which goes into `six-pieces-2`. Then tell the discussion session which contracts to fold (653 and 654 are folded).

**In no script yet:** the split of `intake/file-safety`; the two flaws without a job; the complete copy itself (export, restore, `tool/team-copy`, its signature and screens), after `source-parts`; `ui/subjects` taking up what `datasets` newly offers; four contract notices raised by the merge of 648, which doesn't say who must act (`intake/file-safety` `nca4hx3xe`, `substrate/organisations` `n54nn1h4a`, `obligations` `n5adq6qny`, `money` `n7wcwehw9`).

**After the waves:** the other screens (493), in the order of [`e-ui-port.md`](../engineering/slices/port/e-ui-port.md), with ruling 546's words in `ui/published`; the installer; the trial installation and its walks (454, 457); the full development release (457); real AIs (459). Before a first case is signed: a copy older than its last publishing (`qpbfggyy6`). Nothing is installed while a flaw notice is open (531).

## Holds

- **The cut of `slice/determinations`** in two (`slice/success-records` above it, 654): done on paper, and shown to Bob in `qm1wzm2jx`. Look for his answer before its code.
- **The class `complete_copy_only`** (words that may name who gave something, locked in a complete copy too) isn't built, and no table is sorted into it, until Bob answers `qs50tj6m6`. `wave5-pieces-3b` and `-3c` say so.
- **That an address goes out of the log of looks** when its watch, request, sweep, follow or register import is removed for good isn't built: he agreed to the contrary in item 558 (c), and `qm0f8pp6d` and `qny0exanm` ask. The removing itself is built. `looks-403`, waves 7 to 9 say so.
- **The split of `intake/file-safety`** ([drawn](../engineering/slices/splits/file-safety.md), 642): nothing is built from it until Bob has seen it (`qy191a3bt`).
- **The docket's two folds** (`fold-529-w10-docket-1-inbox-WAITS.json`, `-2-pieces-WAITS.json` in `docs/canon-index/population/rulings/`): tell the discussion session right before the pull request that makes `slice/docket-inbox`, and again right before the three pieces land, never sooner. Nobody cites `7j5xwa`, which is retired. With `wave14-pieces-4` tell it that `8tgk19` is retired.
- **Packages near the limit of 100,000 bytes,** to which nothing is added without a look: `intake/file-safety` 99,496, `slice/assistant` 95,479, `slice/find` 94,159, `slice/bias` 93,635, `substrate/obligations` 92,658, `substrate/money` 92,284, `kernel/record` 92,094, `substrate/organisations` 91,653, `kernel/store` 91,515, `substrate/norms` 90,904. The small additions of waves 11 and 13 to money, obligations and organisations go in uncut (decided). New contracts within 600 bytes of 90,000, where a cut comes first: `capture`, `text`, `registers`, `contradiction`, `docket`, `docket-signing`, `case-checks`, `determinations`.

**The held pull requests.** None merges as it stands. Each branch stays; the pull request is closed unmerged once its last piece, and what is carried over from it, has landed. 396 is closed so (585, 648). No transcript, workflow folder or scratch file of a docket unit is deleted.

| Pull request | Waits for |
|---|---|
| 400 `intake/capture` | the landing of capture |
| 403 the log of looks | `looks-403`, after capture; GitHub may then show it as merged by itself |
| 401 court orders; 406 `intake/sources` | the landings of publication; of sources |
| 405 `intake/acquisition` | the landing of wave 6 |
| 407, 410 the docket | wave 10 |

## Open with Bob, in the viewer

He can't look a question up by its key: name it by what it asks. Most were decided while he is away and ask whether he agrees. **Those that hold work back** stand under "Holds". **The others:** an older file of a register refused (`q85w3kpdt`); a judgment whose rule turns out not to have applied (`q6nvarze9`); when a plan's phase starts (`qc5c2wp2h`); which notes on a document's text a member sees when nothing is missing (`q3nxh09s0`); a response taken back after it was listed (`q7tgj9am9`); taking out of a stage what another member put there (`q21epqkh7`); whether members are told when a document leaves an edition they cite (`qd8st048v`); who is told that something about a person was removed (`qavfr7w14`); an office that an administrator corrects (`qkxjbs7xa`); what a day is called that a report recommends (`qf4q7t6zg`); when what must be destroyed is in the edition's own words (`q9v5vr4zg`); accepting a spreadsheet that our engine found to differ (`qkfafhpsp`); a published case after an older copy is put back (`qpbfggyy6`); whether a source is still known by their secret after a move (`qmxtm1q7x`); files that wait in the inbox, in a copy (`qkrdzdmzv`); whether the warning of missing withdrawals ends (`q945n7yqb`); confirming a passage read only in part (`q5n1hj04j`); a page's history that names who limited a document (`q1fxfsd33`); whether somebody is told that a project they can't see relies on a watch (`qe65e259h`); deferring a question that another rests on (`q0pxqcr2b`); opening a private question whose rejected account rests on another that the team can't see (`qx8tc345z`); taking back a match between a document in hand and a posted copy (`qymjc1j19`); a signed note that is only the address of a paid result (`qy0j95h3k`); reading a source's entry again once a member has removed what came of it (`q8275w0p9`); a telephone number or address in a draft, for a reader outside (`qemvg2wn7`); sentences of a draft that rest on what may be shown no more (`q8x8b8y9a`); a file cut as older because of a reading its bringer can't see (`q7gmvh76n`); who is told of a document deleted from an imported edition (`qb8436jb9`).

**New since the last handoff:** asking the web archive later what else it lists in a captured document's folder (`q1fqc0dp9`); what may be kept once the link between a source and a person is removed (`qe286610v`); a response taken back before it was listed, by somebody with no account and no secret (`qvhv3ar27`); taking back a quotation of what an office reported (`qr39crbmr`); whether what only a first project's members see is brought along to a project begun from it (`q45jh8qfz`); what a litigation hold that a reply prompted keeps (`qp7mzrje5`); the password before a litigation hold is released (`qg9sc2vbh`); whether another member may take a find off a step (`q1kgew5dq`); a case with very many or large files, published only while its signer keeps Civicsmith open (`qrk9qxynb`); harm that was recorded, once a new judgment finds the rule kept (`q05mpyjet`), and saying in the next edition that it was put right (`qczjnxtbn`); a judgment that an office complied, whose rule turns out not to have applied (`qngg4eeww`, with `q6nvarze9`).

**Waits for his go-ahead:** 14 pages of `port/owed/` whose rows are in `OWED.md` still stand, since the permission check refused their removal: `p15-saves`, `p16-instance-lists`, `p16-subjects-lists`, `p14-subjects-needs`, the four `w3-ai-*`, `w3-time-contracts`, the three `w3-calendar*`, `w3-fetch-rest`, `w3-member-sign-ins`. They do no harm.

**Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.

**Held by him:** no secret scanning (422); no search engine's results page is fetched (382); publishing at a set time waits until after the beta (82); the browser tool goes to no store until he confirms it (377); StepFun's, Xiaomi's and Warp's programs, and a key for Cursor, Devin and Tabnine, aren't offered before they are tried. Technical: a recipe from outside is held to `found/calc`'s `cells` bound, with a figure in `found/runtime-limits`.

## How he works

In [`workflows/README.md`](../engineering/substrate/workflows/README.md), "The session that coordinates". **He is away since 25 December, about 06:13 UTC:** development goes on, questions are decided by the session's own recommendation, and each is put in the viewer and ends "Do you agree, Bob?" His words stand there.

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. Next free: 686 (569 is kept for the answer to `qd8st048v`), given out by the discussion session, which numbers the decisions in merged pull requests' descriptions; done up to 655 |
| What is owed, and what only Bob can do | [`OWED.md`](../engineering/slices/port/OWED.md), and the pages in `port/owed/` not yet taken in |
| What every slice contract keeps; how a package is built; how units are run | [`RULES.md`](../engineering/slices/contracts/RULES.md); [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| **Port #16's runs** | the branch `claude/p16-scratch`, never merged, under `scratch/p16/`: `runs/` has every script, its arguments, the programs that make them (`*-build.py`), and `todo-p16.md`, Port #16's own list, newer than this page and with what each script waits for in full. Beside it stand the units' `account.md`, `left.md` and `pr.md`, one folder a run. Port #15's are on `claude/p15-scratch`, Port #14's on `claude/p14-scratch` |
| To take the runs over | Copy `scratch/p16/` to your scratchpad. With `sed`, in the `.json`, `.js`, `.py` and `.sh` files alike, replace the path `/tmp/claude-0/s/952222146101/scratchpad` by yours, the session `session_01RAN5ekKRevu9zWPZcPXaUn` in the trailer and the link by yours, and the trailer's first line by the one your own instructions give. The worktrees aren't there: make each from its branch, or give a unit not begun `make: true` and `base: "origin/main"`. Then make each script anew from its arguments with `mk.py` of `workflows/` |
| Its small programs, in `runs/` | `status.py`: who is at work (a row that has stood still for over an hour is an ended worker); `lands.py`: what each landing returned since last asked; `land.py <run> <unit> [from] [pr]` and `pieces-on.py`: a run of one unit that goes on; `stuck.sh`: tests that stand still; `save.sh`: pushes the branches named under "Running" and this scratch. `merged.sh`, which merges and closes notices, is in `workflows/`: only after a unit's workflow has returned |
| The limit on whole checks | `/root/.local/bin/pnpm`, on Port #16's machine alone: at most two `pnpm check` at once, a third while 6 GB are free, by a lock (`flock`) around `pnpm check`; everything else goes straight through. With more the memory ran out, and tests failed falsely or hung. A new container needs its like before the first run |
| After a restart of the container | the files stay and the workflows go on by themselves; a worker begins its step anew over what stands uncommitted in its worktree (seen on 25 December, 09:57 UTC). A new container has none of it: only what is pushed |
| The checkers' findings on the held code | `claude/p11-evidence`; the earlier docket's on `claude/p9-docket-evidence` |
| The sessions | The discussion session is Arch #12, `session_01RAN5ekJCzWNgSyTo3U95Lq`, on this same account. Tell it that you have taken over; after that only results and stops, which contracts are on `main` to fold, and the docket's folds. Its handoff is [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md), its brief [`DISCUSSION.md`](DISCUSSION.md) |
| The prompt for a session | [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md) |
