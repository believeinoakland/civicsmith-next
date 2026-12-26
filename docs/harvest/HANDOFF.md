# Civicsmith re-architecture: handoff

As of 26 December 2026, 01:25 UTC, by Port #19 (`session_01RAN5emo7ZpmN9Vde1ZVC14`, depth 13), for Port #20 (depth 14), which Bob starts. **This is one page, replaced whole each time.** Never add a second "Now" section; git keeps the older ones. It carries where the work stands, what runs and the queue, and no rule of process (488): that goes in a skill, `BUILDERS.md` or the workflows' README, a rule of Bob's in its ruling too, and what one package owes another in [`OWED.md`](../engineering/slices/port/OWED.md).

**Two files on the branch `claude/p19-scratch` govern what is done next, and are newer than this page where they differ:** `scratch/p19/runs/todo-p19.md`, its last section, "Refresh, 26 December 2026", with whatever stands after it; and `scratch/p19/units/graph/graph.md`, the order of waves 11 to 14 and of the six packages beside them, with each start command.

## Where the work stands

**Every package whose contract passes 100 KB is split before the first installation** (528, 529), in 14 waves: [`splits/ORDER.md`](../engineering/slices/splits/ORDER.md). Every contract is on `main`, on paper or in code. What is left is code. `main` holds every pull request up to 811, but the two held ones, 407 and 410.

**Waves 1 to 8 are complete. Of the 38 pieces of waves 8 to 14, 15 are on `main`, 2 are written on branches, 3 are being written, and 18 aren't begun.**

| Wave | Pieces | On `main` | Not on `main` |
|---|---|---|---|
| 8 | 8 | all (710, 622, 788, 808) | |
| 9 | 12 | `found/register-files`, `case-drafts`, `review-copies`, `contradiction` and `contradiction-acts` (809), `import-keeping` and `import` (811) | written: `register-list`, `registers`; being written: `register-imports`, `import-lens`, `import-arrivals`, whose items `import` still keeps |
| 10 | 3 | | the docket's three. Their ground is being written; the users, and the start of `docket-inbox`, are in (684) |
| 11 to 13 | 9 | | all; what they need of packages beneath is in (660, 757, 798), and the names of wave 11 are being written |
| 14 | 6 | | all, `determinations` and `success-records` first |

Beside the 38 stand ten pieces more: `answer-check` is being written, then `run-kinds`; `case-signing`, `escalation`, `filings`, `counsel-packets`, `plans`, `plan-replies`, `assistant` and `run-web` aren't begun.

**Beside the waves, complete:** the complete copy, the cuts of `kernel/record`, `intake/file-safety`, `substrate/obligations` and `substrate/money`, a lesser document's reason (715), the refusal of a reason that begins with a web address, in the substrate, and Bob's rule on figures (713, 714; 799 to 801), but for the packages that still have no code.

**The critical path** is wave 11's `reevaluation`, then `project-stances`, `project-journal`, `projects` and wave 13; and the docket, for which `reevaluation`'s landing and `case-checks` wait.

## Running

**Port #19 starts nothing new, and lands only what runs on its machine.** Port #20 leaves these branches alone (no worktree, push or pull request) until each has merged, or has its line "FINISHED <branch> <commit>" at the end of `todo-p19.md` on `claude/p19-scratch`. Some aren't pushed yet.

| Branch | Run | How it ends |
|---|---|---|
| `claude/w11-names` | `wave11-pieces-2` | merges; its contracts can be built on once its page says that they are committed |
| `claude/six-answer-check`, then `claude/six-run-kinds` | `six-pieces-9` | each merges |
| `claude/w9-contradiction-screen` | `wave9-pieces-11` | merges |
| `claude/w9-import-lens`, then `claude/w9-import-arrivals` | `wave9-pieces-7` | each merges |
| `claude/w9-register-imports` | `wave9-pieces-4` | lands nothing by itself: its line |
| `claude/w10-orders-beneath`, `claude/w10-orders-above`, `claude/w10-docket-pieces` | `wave10-pieces-2` | lands nothing by itself: the line of the last |

If one has neither merged nor its line by 05:00 UTC, Port #20 looks at Port #19's list again, then asks Bob.

## What Port #20 starts

As places come free, at most eight workers on its own machine, each run as the "Refresh" section and `graph.md` say:

1. `wave11-pieces-5` (`reevaluation`, the longest way), `wave12-pieces-2` (names and users) and `wave11-pieces-3` (`understanding`), from `claude/w11-names`, or from `main` once it has merged.
2. Then, each from the one before: `wave13-pieces-2`, `six-pieces-2b`, `wave14-pieces-1`, `six-pieces-2c`.
3. The docket: `wave10-pieces-3` once `claude/w10-docket-pieces` is finished, then `-4` and `-5` side by side, then `-6`, which lands them all, after `claude/w9-import-arrivals` has merged.
4. `wave9-pieces-5`, the registers' family, once `claude/w9-register-imports` is finished.

**Never start** a whole run (`waveNN-pieces.js`, `six-pieces.js`), or one that `todo-p19.md` names as started or done.

**After the waves:** the other screens (493), in the order of [`e-ui-port.md`](../engineering/slices/port/e-ui-port.md); the installer; the trial installation and its walks (454, 457); the full development release (457); real AIs (459). Nothing is installed while a flaw notice is open (531).

## Holds

None waits for an answer of Bob's.

- **Court orders** (items [727](rulings/727.md), [731](rulings/731.md)): nothing new is built to remove, withhold or destroy something because a court orders it. One document that is illegal to possess can still be destroyed in a published case, as built (item [772](rulings/772.md)).
- **Nothing removes a whole follow, watch, request or sweep** (item [716](rulings/716.md)), nor a whole import from a register (item [799](rulings/799.md)).
- **Two folds wait for code,** both for the pull request of `wave10-pieces-6`: `fold-529-w10-docket-2-pieces-WAITS.json` and `fold-734-court-orders-code-WAITS.json`. The discussion session applies them right before it lands, when asked, and never sooner. With it `71d1gb` goes, and with `wave14-pieces-4` `8tgk19` is retired. It lands before a first case is signed.
- **Packages near the limit of 100,000 bytes:** [`splits/README.md`](../engineering/slices/splits/README.md), "What is near the limit".
- **Pull requests 407 and 410,** the docket: they never merge, and are closed unmerged once `wave10-pieces-6` has landed. The branches stay.

## With Bob

**No question is open in the viewer.**

**Only he can do:** allow `www.fec.gov` in the environment's network settings, or give the file `indiv_header_file.csv` from there, for the headings of the federal bulk files. The rest is in [`OWED.md`](../engineering/slices/port/OWED.md), "Only Bob can do".

- **Waits for his go-ahead:** the removal of 14 pages of `port/owed/` whose rows are in `OWED.md`, since the permission check refused it: `p15-saves`, `p16-instance-lists`, `p16-subjects-lists`, `p14-subjects-needs`, the four `w3-ai-*`, `w3-time-contracts`, the three `w3-calendar*`, `w3-fetch-rest`, `w3-member-sign-ins`. They do no harm.
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.
- **Held by him:** no secret scanning (422); no search engine's results page is fetched (382); publishing at a set time waits until after the beta (82); the browser tool goes to no store until he confirms it (377); StepFun's, Xiaomi's and Warp's programs, and a key for Cursor, Devin and Tabnine, aren't offered before they are tried.

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. **Next free item: 826,** given out by the discussion session, which numbers the decisions in merged pull requests' descriptions |
| What is owed, and what only Bob can do | [`OWED.md`](../engineering/slices/port/OWED.md), and the pages in `port/owed/`, which the units still to come read |
| Flaws | [`faults-now.md`](../engineering/slices/port/faults-now.md); `canon notices` says which are open now. `n5pfr92cg` (`slice/inquiry`) has no job yet; the fiscal year as a choice of its own, on `ui/subjects`, comes behind the waves |
| What every slice contract keeps; how a package is built; how units are run | [`RULES.md`](../engineering/slices/contracts/RULES.md); [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| **The runs: Port #19's scratch** | the branch `claude/p19-scratch`, never merged, pushed by itself every 20 minutes. Every session pushes its own to `claude/p<N>-scratch` in the same way (Bob, 26 December 2026: "That should be automatic."). The scripts, `todo-p19.md` and the texts beside them are in `scratch/p19/runs/`; the graph and the notes on single units in `scratch/p19/units/` |
| To take the runs over | the "Refresh" section of `todo-p19.md`, "Taking the runs over". The `.js` files are made anew, by `start.py`; worktrees too, each from its branch |
| Its small programs, in `runs/` | `start.py`: starts a run, with `BASE` and `SAY` from the environment; `status.py`: who is at work (a row that has stood still for over an hour is an ended worker); `lands.py`: what each landing returned since last asked; `land.py <script> <unit> [from] [pr]` and `pieces-on.py`: a run of one unit that goes on (`mend <pr>` where `ci` failed or it conflicts); `stuck.sh`: tests that stand still; `later.md`: today's notes, put before each run. Inside `runs/`, run Python as `python3 -I` where a script imports `copy`: `runs/copy.py` hides Python's own |
| The limit on whole checks | [`pnpm-limit.sh`](../engineering/substrate/workflows/pnpm-limit.sh). Copy it to `/root/.local/bin/pnpm` and make it executable; that folder must come before pnpm's own in `PATH`, and its line `R=` must name the real pnpm. At most two `pnpm check` run at once, a third while 6 GB are free; everything else goes straight through |
| After a landing | `bash docs/engineering/substrate/workflows/merged.sh <pr> <ids>` closes the notices that the description lists |
| The checkers' findings on the docket's held code | `claude/p11-evidence`; the earlier docket's on `claude/p9-docket-evidence` |
| The discussion session | Arch #13, `session_01RAN5ek2GnpHxFtSSoXw2iB`. It is told only results and stops, and when code is about to land and wants its fold. Its handoff is [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md), its brief [`DISCUSSION.md`](DISCUSSION.md) |
