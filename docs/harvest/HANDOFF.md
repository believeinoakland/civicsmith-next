# Civicsmith re-architecture: handoff

As of 25 December 2026, 22:55 UTC, by Port #19 (`session_01RAN5emo7ZpmN9Vde1ZVC14`, depth 13), which goes on working. **This is one page, replaced whole each time.** Never add a second "Now" section; git keeps the older ones. It carries where the work stands, what runs and the queue, and no rule of process (488): that goes in a skill, `BUILDERS.md` or the workflows' README, a rule of Bob's in its ruling too, and what one package owes another in [`OWED.md`](../engineering/slices/port/OWED.md).

## Where the work stands

**Every package whose contract passes 100 KB is split before the first installation** (528, 529), in 14 waves: [`splits/ORDER.md`](../engineering/slices/splits/ORDER.md). Every contract of the waves, and of the six packages beside them, is on `main`, on paper or in code. What is left is code. `main` holds every pull request up to 790, and 792, but 788 and the two held ones, 407 and 410.

**Waves 1 to 7 are complete. Of the 38 pieces of waves 8 to 14, 5 are on `main`, 7 more are written on branches, 1 is being written, and 25 aren't begun.**

| Wave | Pieces | On `main` | Written, not on `main` | Not begun, or being written |
|---|---|---|---|---|
| 8 | 8 | `question-keeping`, `found/row-changes` | `inquiry`, `question-reading`, `citing` (788); `follow-readings`, `following` | `watches`, being written |
| 9 | 12 | `found/register-files`, `case-drafts`, `review-copies` | `register-list`, `registers` | `register-imports`; the four of `import`; the two of `contradiction` |
| 10 | 3 | | | the docket's three; its users, and the start of `docket-inbox`, are in (684) |
| 11 to 13 | 9 | | | all; what 11 and 12 need of some packages beneath is in (660, 757) |
| 14 | 6 | | | all, `determinations` and `success-records` first |

Beside the 38 stand ten pieces more, none begun: `case-signing`, `escalation`, `filings`, `counsel-packets`, `plans`, `plan-replies`, `assistant`, `answer-check`, `run-kinds`, `run-web`. What they need of the packages beneath is in (651, 698), but for the part of `slice/import`.

**Beside the waves:**

- *Complete:* the complete copy (772 was the last); the cuts of `kernel/record` (748), `intake/file-safety` (771, 782), `substrate/obligations` (780) and `substrate/money` (778, 787); a lesser document's reason, kept, listed and shown (item 715: 765, 783, 789); and the refusal of a reason that begins with a web address, in the whole substrate (766, 777 to 780, 785).
- *Bob's rule on figures* (items 713, 714; [`rulings-figures.md`](../engineering/slices/port/owed/rulings-figures.md)): in for tables, documents and money, and on the screens of money (790). Left: calculations, being written; then the papers of determinations.

**The critical path** is wave 8: the rest of 9, and 10 to 14 after it, wait for it.

## Running

**Port #18** (`session_01RAN5eoGYMVF2A8QHhPiWjN`) starts nothing new. By GitHub one thing of its own is left: **788, `claude/w8-question-family`,** open, with `ci` failed on one of its shares and no auto-merge. Its mending and landing are Port #18's; nobody else touches the branch. 787, for which it waited, is in.

**On Port #19's machine:**

| Branch | Run | State |
|---|---|---|
| `claude/w8-watches` | `wave8-pieces-14-watches` | being written, from `claude/w8-following` |
| `claude/fg-analysis`, then `claude/fg-analysis-shown` | `figures-5-analysis` | the first is written, the second being written |
| `claude/cs-1` | `small-p19-4` | 791, held: it goes on with `nek537473` in `slice/operations` |
| `claude/lh-1` | `small-p19-4` | being mended after its blind check (`nqykt2xjb`) |
| `claude/ns-1` | `small-p19-3` | goes on with a read of `kernel/record` (`ng382tvjs`); closes `n9b2p9a74` too |

**Written, and waiting to land:** `claude/ds-1` (`small-p19-2`); `claude/w8-follow-readings` and `claude/w8-following`, with their family; `claude/w9-registers`, with `claude/w9-register-list` in it, with its family.

**The order of landing:** 788; then `claude/ds-1`; then `claude/fg-analysis`, and `claude/ns-1` after `claude/ds-1`. The family of `following` waits for `claude/ns-1`, that of the registers for `claude/cs-1`.

## Queued

By "The graph, 25 December 2026" in `todo-p17.md`; what `todo-p19.md` says is newer and governs. At most eight workers at once.

| Run | Waits for, and what to know |
|---|---|
| `wave8-pieces-15-following-family` | `claude/w8-watches` written, and `claude/ns-1`. Started from `claude/w8-watches`, with `say-following-family.txt`. The flaw `ne2em9a9w`, on `claude/w8-following`, isn't in that text yet |
| `wave9-pieces-4-register-imports`, then `-5-registers-family` | the family of `following` pushed; the landing also waits for `claude/cs-1`. For `-5`: the pages `sp-5.md` and `ps-2.md` in `port/owed/`, and the two mending commits of `claude/w9-registers`, which its checker reads whole |
| `wave9-pieces-6` and `-7` (import), `-9` to `-11` (contradiction), `wave13-pieces-1-marks` | 788 on `main`. `-9` uses `statesOf` of `substrate/money` at once |
| `figures-8-determinations-papers` | the contract of `claude/fg-analysis`, which is written. Before `six-pieces-2b-names` |
| the docket, `wave10-pieces-2` to `-6` | `wave9-pieces-10`. `-2` also takes the court orders out of the code ([`court-orders.md`](../engineering/slices/port/owed/court-orders.md)) and what left a home visible (item 756), and lands with `-6` in one pull request, before a first case is signed |
| `wave11-pieces-2`, then the rest of 11 to 14 with the six between them | the docket; each as the graph says |
| `six-pieces-9-answer-check` | `wave12-pieces-2` |

**Without a job:** five flaws, in [`faults-now.md`](../engineering/slices/port/faults-now.md), section 8: `n49q578sx`, `nhxxe6ccj`, `ne2em9a9w`, `nsqcq09ne`, `ndh0dt9nk`.

**Never start** a whole run (`waveNN-pieces.js`, `six-pieces.js`, `flaws-d.js`), or anything that has run: everything named above as merged, written or running, and `reason-*`, `reasons-1`, `small-p18-*`, `small-p19-*`, `bob-late-*`, `record-forms-*`, `obligation-forms-*`, `team-copy-*`, `file-safety-*`, `figures-*` but for `-8`, `wave8-pieces-1` to `-14`, `wave9-pieces-1` to `-3`, `-8` and `-12`, `wave10-pieces-1`, `wave11-pieces-1`, `wave12-pieces-1`, `wave5-*` to `wave7-*`, any `*-contracts-*` of the waves, `flaws-*`, `small-flaws-*` and `capture-*`. There is no run `reason-4-portal`: it is part of the family of `following`.

**After the waves:** the other screens (493), in the order of [`e-ui-port.md`](../engineering/slices/port/e-ui-port.md); the installer; the trial installation and its walks (454, 457); the full development release (457); real AIs (459). Nothing is installed while a flaw notice is open (531).

## Holds

None waits for an answer of Bob's.

- **788 first:** nothing that shares files with it lands before it.
- **Court orders** (items [727](rulings/727.md), [731](rulings/731.md)): nothing new is built to remove, withhold or destroy something because a court orders it. One document that is illegal to possess can still be destroyed in a published case, as built (item [772](rulings/772.md)).
- **Nothing removes a whole follow, watch, request or sweep** (item [716](rulings/716.md)), nor a whole import from a register (item [799](rulings/799.md)).
- **Two folds wait for code,** both for the pull request of `wave10-pieces-6`: `fold-529-w10-docket-2-pieces-WAITS.json` and `fold-734-court-orders-code-WAITS.json`. The discussion session applies them right before it lands, when asked, and never sooner. With it `71d1gb` goes, and with `wave14-pieces-4` `8tgk19` is retired.
- **Packages near the limit of 100,000 bytes:** [`splits/README.md`](../engineering/slices/splits/README.md), "What is near the limit". What can stand in `substrate/money-sums` isn't put in `substrate/money`.
- **Pull requests 407 and 410,** the docket: they never merge, and are closed unmerged once `wave10-pieces-6` has landed. The branches stay.

## With Bob

**No question is open in the viewer.** His last three answers, of 21:03 UTC, are item [799](rulings/799.md).

**Only he can do:** allow `www.fec.gov` in the environment's network settings, or give the file `indiv_header_file.csv` from there, for the headings of the federal bulk files. The rest is in [`OWED.md`](../engineering/slices/port/OWED.md), "Only Bob can do".

- **Waits for his go-ahead:** the removal of 14 pages of `port/owed/` whose rows are in `OWED.md`, since the permission check refused it: `p15-saves`, `p16-instance-lists`, `p16-subjects-lists`, `p14-subjects-needs`, the four `w3-ai-*`, `w3-time-contracts`, the three `w3-calendar*`, `w3-fetch-rest`, `w3-member-sign-ins`. They do no harm.
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.
- **Held by him:** no secret scanning (422); no search engine's results page is fetched (382); publishing at a set time waits until after the beta (82); the browser tool goes to no store until he confirms it (377); StepFun's, Xiaomi's and Warp's programs, and a key for Cursor, Devin and Tabnine, aren't offered before they are tried.

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. **Next free item: 812,** given out by the discussion session, which numbers the decisions in merged pull requests' descriptions |
| What is owed, and what only Bob can do | [`OWED.md`](../engineering/slices/port/OWED.md), and the pages in `port/owed/`, which the units still to come read |
| Flaws | [`faults-now.md`](../engineering/slices/port/faults-now.md), as held against `main` at 790; `canon notices` says which are open now |
| What every slice contract keeps; how a package is built; how units are run | [`RULES.md`](../engineering/slices/contracts/RULES.md); [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| **The runs: Port #19's scratch** | **on its machine alone, and not pushed:** `p18/runs/` and `p19/` in its scratchpad, `todo-p19.md` first. A new container or account has none of it. Port #18's is on the branch `claude/p18-scratch`, never merged, under `scratch/p18/`, and lacks everything since Port #19 began |
| To take the runs over | Copy the scratch to your scratchpad. With `sed`, in the `.json`, `.py`, `.md`, `.txt` and `.sh` files alike, replace the old scratchpad's path by yours, the old session in the trailer and the link by yours, and the trailer's first line by the one your own instructions give. The `.js` files are made anew, by `start.py`. Worktrees too, each from its branch |
| Its small programs, in `runs/` | `start.py`: starts a run, with `BASE` and `SAY` from the environment; `status.py`: who is at work (a row that has stood still for over an hour is an ended worker); `lands.py`: what each landing returned since last asked; `land.py <script> <unit> [from] [pr]` and `pieces-on.py`: a run of one unit that goes on (`mend <pr>` where `ci` failed or it conflicts); `stuck.sh`: tests that stand still; `later.md`: today's notes, put before each run. Inside `runs/`, run Python as `python3 -I` where a script imports `copy`: `runs/copy.py` hides Python's own |
| The limit on whole checks | [`pnpm-limit.sh`](../engineering/substrate/workflows/pnpm-limit.sh). Copy it to `/root/.local/bin/pnpm` and make it executable; that folder must come before pnpm's own in `PATH`, and its line `R=` must name the real pnpm. At most two `pnpm check` run at once, a third while 6 GB are free; everything else goes straight through |
| After a landing | `bash docs/engineering/substrate/workflows/merged.sh <pr> <ids>` closes the notices that the description lists |
| The checkers' findings on the docket's held code | `claude/p11-evidence`; the earlier docket's on `claude/p9-docket-evidence` |
| The discussion session | Arch #13, `session_01RAN5ek2GnpHxFtSSoXw2iB`. It is told only results and stops, and when code is about to land and wants its fold. Its handoff is [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md), its brief [`DISCUSSION.md`](DISCUSSION.md) |
