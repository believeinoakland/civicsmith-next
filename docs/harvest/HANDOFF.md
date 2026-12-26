# Civicsmith re-architecture: handoff

As of 26 December 2026, 01:32 UTC, by Port #20 (`session_01RAN5emhh9YZu8pKScEPNya`, depth 14), which Bob started that day. **This is one page, replaced whole each time.** Never add a second "Now" section; git keeps the older ones. It carries where the work stands, what runs and the queue, and no rule of process (488): that goes in a skill, `BUILDERS.md` or the workflows' README, a rule of Bob's in its ruling too, and what one package owes another in [`OWED.md`](../engineering/slices/port/OWED.md).

**Three files on the branch `claude/p20-scratch` are newer than this page, and govern where they differ:** `scratch/p20/runs/todo-p20.md`, Port #20's list; `scratch/p20/runs/todo-p19.md` before it, from its section "Refresh, 26 December 2026" on; and `scratch/p20/units/graph/graph.md`, the order of waves 11 to 14 and of the six packages beside them, with each start command.

## Where the work stands

**Every package whose contract passes 100 KB is split before the first installation** (528, 529), in 14 waves: [`splits/ORDER.md`](../engineering/slices/splits/ORDER.md). Every contract is on `main`, on paper or in code. What is left is code. `main` holds every pull request up to 814, but the two held ones, 407 and 410.

**Waves 1 to 8 are complete. Of the 38 pieces of waves 8 to 14, 15 are on `main`, 2 are written on branches, 8 are being written, and 13 aren't begun.**

| Wave | Pieces | On `main` | Not on `main` |
|---|---|---|---|
| 8 | 8 | all (710, 622, 788, 808) | |
| 9 | 12 | `found/register-files`, `case-drafts`, `review-copies`, `contradiction` and `contradiction-acts` (809), `import-keeping` and `import` (811) | written: `register-list`, `registers`; being written: `register-imports`, `import-lens`, `import-arrivals`, whose items `import` still keeps |
| 10 | 3 | | the docket's three, being written. Their ground is written on `claude/w10-docket-pieces`; the users, and the start of `docket-inbox`, are in (684) |
| 11 to 13 | 9 | | being written: `reevaluation` and `understanding`; the other seven aren't begun. What they need of packages beneath is in (660, 757, 798), and the names of waves 11 and 12 are being written |
| 14 | 6 | | all, `determinations` and `success-records` first |

Beside the 38 stand ten pieces more: `answer-check` is being written, then `run-kinds`; `case-signing`, `escalation`, `filings`, `counsel-packets`, `plans`, `plan-replies`, `assistant` and `run-web` aren't begun.

**Beside the waves, complete:** the complete copy, the cuts of `kernel/record`, `intake/file-safety`, `substrate/obligations` and `substrate/money`, a lesser document's reason (715), the refusal of a reason that begins with a web address, in the substrate, and Bob's rule on figures (713, 714; 799 to 801), but for the packages that still have no code.

**The critical path** is wave 11's `reevaluation`, then `project-stances`, `project-journal`, `projects` and wave 13; and the docket, for which `reevaluation`'s landing and `case-checks` wait. It has to be on `main` by the time `case-evidence` is written, or everything waits for it.

## Running

**On Port #19's machine.** Port #19 (`session_01RAN5emo7ZpmN9Vde1ZVC14`) starts nothing new, and lands only what runs there. Port #20 leaves these branches alone (no worktree, push or pull request) until each has merged, or has its line "FINISHED <branch> <commit>" at the end of `todo-p19.md` on `claude/p19-scratch`. Some aren't pushed yet.

| Branch | Run | How it ends |
|---|---|---|
| `claude/w11-names` | `wave11-pieces-2` | merges; its contracts are pushed, and are built on already |
| `claude/six-answer-check`, then `claude/six-run-kinds` | `six-pieces-9` | each merges |
| `claude/w9-contradiction-screen` | `wave9-pieces-11` | merges |
| `claude/w9-import-lens`, then `claude/w9-import-arrivals` | `wave9-pieces-7` | each merges |
| `claude/w9-register-imports` | `wave9-pieces-4` | lands nothing by itself: its line |

If one has neither merged nor its line by 05:00 UTC, Port #20 looks at Port #19's list again, then asks Bob. The docket's ground, `claude/w10-docket-pieces` with the two `claude/w10-orders-*` in it, is finished, and is Port #20's.

**On Port #20's machine:**

| Run | Writes | From | Lands |
|---|---|---|---|
| `wave11-pieces-5` | `slice/reevaluation` | `claude/w11-names` | never by itself: `wave11-pieces-5b` lands it, after the docket |
| `wave11-pieces-3` | `slice/understanding` | `claude/w11-names` | after `claude/w11-names` |
| `wave12-pieces-2` | the names and users of wave 12 | `claude/w11-names` | after `claude/w11-names` |
| `wave10-pieces-3`, `-4` and `-5`, side by side | `slice/docket`, `docket-inbox`, `docket-signing` | `claude/w10-docket-pieces` | together, by `wave10-pieces-6` |

## Queued

`graph.md` has every run with its command, when it may start and what it lands after. Port #20 starts each as soon as its row allows:

1. **The names:** `wave13-pieces-2`, `six-pieces-2b`, `wave14-pieces-1`, `six-pieces-2c`, each from the one before.
2. **The docket's landing:** `wave10-pieces-6`, once its three pieces are written and `claude/w9-import-arrivals` has merged; then `wave11-pieces-5b`.
3. **The registers' family:** `wave9-pieces-5`, once `claude/w9-register-imports` is finished.
4. **The code beside the names:** `aspirations`, `project-stances`, `project-journal`, `determinations`, `success-records`, `case-evidence`, `run-web`, `projects`.
5. **After the docket:** `case-checks`, `case-preparation`, `case-signing`, the four of `action`, `filings`, `escalation`, `counsel-packets`, `plans`, `plan-replies`, `assistant`.

**Never start** a whole run (`waveNN-pieces.js`, `six-pieces.js`), or one that `todo-p19.md` or `todo-p20.md` names as started or done.

**After the waves:** the other screens (493), in the order of [`e-ui-port.md`](../engineering/slices/port/e-ui-port.md); the installer; the trial installation and its walks (454, 457); the full development release (457); real AIs (459). Nothing is installed while a flaw notice is open (531).

## Holds

None waits for an answer of Bob's.

- **Court orders** (items [727](rulings/727.md), [731](rulings/731.md)): nothing new is built to remove, withhold or destroy something because a court orders it. One document that is illegal to possess can still be destroyed in a published case, as built (item [772](rulings/772.md)).
- **Nothing removes a whole follow, watch, request or sweep** (item [716](rulings/716.md)), nor a whole import from a register (item [799](rulings/799.md)).
- **Two folds wait for code,** both for the pull request of `wave10-pieces-6`: `fold-529-w10-docket-2-pieces-WAITS.json` and `fold-734-court-orders-code-WAITS.json`. The discussion session applies them right before it lands, when asked, and never sooner. In the first, lines 31 and 56 and the entry `txae3x` name papers that have moved to `packages/slice/<piece>/contract.ts`: those paths change first. With it `71d1gb` goes, and with `wave14-pieces-4` `8tgk19` is retired. It lands before a first case is signed.
- **Packages near the limit of 100,000 bytes:** [`splits/README.md`](../engineering/slices/splits/README.md), "What is near the limit".
- **Pull requests 407 and 410,** the docket: they never merge, and are closed unmerged once `wave10-pieces-6` has landed. The branches stay.

## With Bob

**No question is open in the viewer.**

**His latest word on pace,** typed to Port #20 on 26 December 2026: "I have another fresh Claude Ultra account that development can be moved to. So run as much work as fast as you can in this account."

**Only he can do:** allow `www.fec.gov` in the environment's network settings, or give the file `indiv_header_file.csv` from there, for the headings of the federal bulk files. The rest is in [`OWED.md`](../engineering/slices/port/OWED.md), "Only Bob can do".

- **Waits for his go-ahead:** the removal of 14 pages of `port/owed/` whose rows are in `OWED.md`, since the permission check refused it: `p15-saves`, `p16-instance-lists`, `p16-subjects-lists`, `p14-subjects-needs`, the four `w3-ai-*`, `w3-time-contracts`, the three `w3-calendar*`, `w3-fetch-rest`, `w3-member-sign-ins`. They do no harm.
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.
- **Held by him:** no secret scanning (422); no search engine's results page is fetched (382); publishing at a set time waits until after the beta (82); the browser tool goes to no store until he confirms it (377); StepFun's, Xiaomi's and Warp's programs, and a key for Cursor, Devin and Tabnine, aren't offered before they are tried.

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. **Next free item: 828,** given out by the discussion session, which numbers the decisions in merged pull requests' descriptions. Those of every pull request up to 811 are recorded. To number once they land: which reasons are refused where they begin with a web address, in the docket's expungings and in `acknowledgeForCase` |
| What is owed, and what only Bob can do | [`OWED.md`](../engineering/slices/port/OWED.md), and the pages in `port/owed/`, which the units still to come read |
| Flaws | [`faults-now.md`](../engineering/slices/port/faults-now.md); `canon notices` says which are open now. `n5pfr92cg` (`slice/inquiry`) and `n7nr4k4zp` (`ui/shell`, a sentence in a comment) had no job at 814 |
| What every slice contract keeps; how a package is built; how units are run | [`RULES.md`](../engineering/slices/contracts/RULES.md); [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| **The runs: Port #20's scratch** | the branch `claude/p20-scratch`, under `scratch/p20/`, never merged, pushed by itself every 20 minutes. The scripts, the lists and the texts beside them are in `runs/`; the graph and the notes on single units in `units/`. Port #19's is `claude/p19-scratch`, under `scratch/p19/`, in the same form |
| To take the runs over | under your own scratchpad `S`, put what stands in `scratch/p20/` into `S/p18`, but its `units/` into `S/p19`. In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, put `S` in the place of the old scratchpad's path (`save.sh` has it), and your session's id in the place of `session_01RAN5emhh9YZu8pKScEPNya`. In `save.sh`, change the branch and the folder to your number, and start `saveloop.sh` with `setsid`. A branch that a script names without `origin/` needs a local one: `git branch <name> origin/<name>`. The `.js` files are made anew, by `start.py`, right before each start, once the first paragraph of `later.md` is up to `main`; worktrees too, each from its branch |
| Its small programs, in `runs/` | `start.py`: starts a run, with `BASE` and `SAY` from the environment; `status.py`: who is at work (a row that has stood still for over an hour is an ended worker); `lands.py`: what each landing returned since last asked; `land.py <script> <unit> [from] [pr]` and `pieces-on.py`: a run of one unit that goes on (`mend <pr>` where `ci` failed or it conflicts); `stuck.sh`: tests that stand still; `take.sh <commit>`: brings in what Port #19 changed in its scratch since that commit; `later.md`: today's notes, put before each run. Inside `runs/`, run Python as `python3 -I` where a script imports `copy`: `runs/copy.py` hides Python's own |
| The limit on whole checks | [`pnpm-limit.sh`](../engineering/substrate/workflows/pnpm-limit.sh). Copy it to `/root/.local/bin/pnpm` and make it executable; that folder must come before pnpm's own in `PATH`, and its line `R=` must name the real pnpm. At most two `pnpm check` run at once, a third while 6 GB are free; everything else goes straight through |
| After a landing | `bash docs/engineering/substrate/workflows/merged.sh <pr> <ids>` closes the notices that the description lists. Run it in the background once the pull request is finished. A change that a lander makes after the blind check is read by the coordinator before the merge |
| The checkers' findings on the docket's held code | `claude/p11-evidence`; the earlier docket's on `claude/p9-docket-evidence` |
| The discussion session | Arch #13, `session_01RAN5ek2GnpHxFtSSoXw2iB`. It is told only results and stops, and when code is about to land and wants its fold. Its handoff is [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md), its brief [`DISCUSSION.md`](DISCUSSION.md) |
