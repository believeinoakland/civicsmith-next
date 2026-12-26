# Civicsmith re-architecture: handoff

As of 26 December 2026, 03:50 UTC, by Port #20 (`session_01RAN5emhh9YZu8pKScEPNya`, depth 14), which Bob started that day. **This is one page, replaced whole each time.** Never add a second "Now" section; git keeps the older ones. It carries where the work stands, what runs and the queue, and no rule of process (488): that goes in a skill, `BUILDERS.md` or the workflows' README, a rule of Bob's in its ruling too, and what one package owes another in [`OWED.md`](../engineering/slices/port/OWED.md).

**Two files on the branch `claude/p20-scratch` are newer than this page, and govern where they differ:** `scratch/p20/runs/todo-p20.md`, Port #20's list, newest last; and `scratch/p20/units/graph/graph.md`, the order of waves 11 to 14 and of the six packages beside them, with each start command.

## Where the work stands

**Every package whose contract passes 100 KB is split before the first installation** (528, 529), in 14 waves: [`splits/ORDER.md`](../engineering/slices/splits/ORDER.md). Every contract is on `main` or on a branch, on paper or in code. What is left is code. `main` holds every pull request up to 836, but the two held ones, 407 and 410.

**Waves 1 to 8 are complete. Of the 38 pieces of waves 8 to 14, 18 are on `main`, 9 are written on branches, 3 are being written, and 8 aren't begun.**

| Wave | Pieces | On `main` | Not on `main` |
|---|---|---|---|
| 8 | 8 | all (710, 622, 788, 808) | |
| 9 | 12 | nine: `found/register-files`, `case-drafts`, `review-copies`, `contradiction` and `contradiction-acts` (809), `import`'s four (811, 820, 827); the screen of contradiction too (817) | written, being landed together: `register-list`, `registers`, `register-imports` |
| 10 | 3 | | written, being landed together: `docket`, `docket-inbox`, `docket-signing` |
| 11 | 3 | `understanding` (834) | written: `reevaluation`; being written: `aspirations` |
| 12 | 3 | the contracts and their users (818, 821) | written: `project-stances`; being written: `project-journal`; not begun: `projects` |
| 13 | 3 | the contracts (822) | written: `case-evidence`; not begun: `case-checks`, `case-preparation` |
| 14 | 6 | the contracts (824, 826, 828) | being written, its last part: `determinations`; not begun: `success-records`, `action-keeping`, `action`, `litigation-holds`, `action-dates` |

Beside the 38 stand ten pieces more. On `main`: `answer-check` (831) and `run-kinds` (832). Not begun: `run-web`, `case-signing`, `escalation`, `filings`, `counsel-packets`, `plans`, `plan-replies`, `assistant`; the names of `filings` and `plans` are being written.

**The critical path** is the docket, then `reevaluation`, `project-stances`, and wave 13, `action`'s four, `filings`, `plans`, `plan-replies` and `assistant` one after another.

## Running

All of it is Port #20's; Port #19 has ended. Its branches are pushed every 20 minutes, but not while they have an open pull request, which their lander pushes.

| Branch | Run in `runs/` | Writes | Lands |
|---|---|---|---|
| `claude/qk-1` | `small-p20-4-flag` | `nhz76abt1`, `slice/question-keeping` | by itself |
| `claude/ct-1` | `small-p20-4-tensions` | `njjmwtr9r`, `nwkk2zgnv`, `slice/contradiction` | by itself |
| `claude/ph-1` | `small-p20-4-numbers` | `n7qrn5h6z`, `n8a1e7ft1`, and the consumer of `tools/template` | by itself |
| `claude/w10-docket-family` | `wave10-pieces-6-docket-family`, 3 parts | the docket's three joined, and what comes out for court orders | after `claude/ct-1`; stops with "WAITS TO LAND: the folds" ("Holds") |
| `claude/w9-registers-joined`, then `claude/w9-registers-family` | `wave9-pieces-5-registers-family` | the registers' three joined, then their screens | the second, by itself |
| `claude/w11-aspirations` | `wave11-pieces-4-aspirations` | `slice/aspirations` | by itself |
| `claude/w12-project-journal` | `wave12-pieces-4-project-journal` | `slice/project-journal`, on `claude/w12-project-stances` | after that one |
| `claude/six-names-2`, then `claude/six-names-3` | `six-pieces-2c-names-filings-plans` | the contracts of `counsel-packets` and `plan-replies` | each by itself |
| `claude/six-determinations` | `six-pieces-3-determinations`, part 5 of 5 | `slice/determinations` | after `claude/w12-project-stances` |
| `claude/w13-case-evidence` | `wave13-pieces-3-case-evidence`, at its landing | written and mended; `f4f3d1fc4` | after `claude/w12-project-stances` |

**Finished, and waiting:**

| Branch | Commit | Waits for |
|---|---|---|
| `claude/w9-register-imports`, which holds `claude/w9-register-list` (`caa60daf4`) and `claude/w9-registers` (`bc5945b5d`) | `25ce2153d` | lands with `claude/w9-registers-family` |
| `claude/w10-docket`, `-docket-inbox`, `-docket-signing` | `ffaa4802a`, `87aaec713`, `13329b888` | land with `claude/w10-docket-family` |
| `claude/w11-reevaluation` | `dbe5b4599` | the docket, `claude/ct-1` and `claude/qk-1` on `main`; then `wave11-pieces-5b-undisclosed` puts in its last two causes and lands it |
| `claude/w12-project-stances`, which holds `claude/w11-reevaluation` | `7224587e3` | `claude/w11-reevaluation` on `main`. Its `left.md` and `pr.md` say what is left |

**The order of landing:** `claude/ct-1`, the docket's family, `claude/w11-reevaluation` (after `claude/qk-1` too), `claude/w12-project-stances`, then `claude/w12-project-journal`, `claude/w13-case-evidence` and `claude/six-determinations`. The others wait for nobody. Whoever merges second merges `main` in: `claude/qk-1` and the docket change the same files.

**For a session on another account,** where none of this runs any more: what of these tables isn't on `main` goes on from its pushed branch. What each knew stands on `claude/p20-scratch`, in the unit's folder: `left.md`, `account.md` and `check/findings.md` (`check-H1/` and `-H2/` where two checked), under `scratch/p20/wave<N>-pieces/<unit>/`, `scratch/p20/six-pieces/<unit>/` or `scratch/p20/units/small-p20-4/<unit>/`. Make its worktree first, at the path that its script names in `wt`. Then, in `runs/`:

- `python3 land.py <run> <unit> build`, `check`, `land` or `mend <pr>`: a run of that one unit from there on; it is the unit of the `.json` with `from` set;
- `python3 pieces-on.py <run> <unit> build <part>`: where the writing is divided, from the part that `left.md` names.
- where a run has a second unit ("then" in the table), neither goes on to it: start that one after, from a `.json` cut to it alone.

A branch that isn't on GitHub, or has no commit of its own, hadn't begun as far as you can know: start its run anew, by `start.py`.

## Queued

`graph.md` has every run with its command. Bob wants as many as the machine holds. What has changed there: runs start from finished branches and don't wait for them to land; rows 1 to 9 but 7 have landed or are written, and 7, 11 to 14 and 16 run. Next, each as places come free:

1. **Can start now:** `six-pieces-9b-run-web` (`BASE=claude/w12-project-stances`) and `six-pieces-2d-owed-import`, for `slice/filings` (from `origin/main`).
2. **Once `claude/six-determinations` is written:** `six-pieces-3b-success-records`, from it.
3. **`wave13-pieces-4-case-checks`,** `BASE=claude/w13-case-evidence` with `claude/w10-docket-signing` merged in; then `-5-case-preparation`.
4. **Once `claude/ct-1`, `claude/qk-1` and the docket are on `main`:** `wave11-pieces-5b-undisclosed`; then the landing of `claude/w12-project-stances`, and of what waits for it.
5. **Once the journal, `aspirations` and the registers' family are written:** `wave12-pieces-5-projects`.
6. **Then, by rows 22 to 32:** `case-signing`, the four of `action`, `filings`, `escalation`, `counsel-packets`, `plans`, `plan-replies`, `assistant`.

**Without a run yet,** both before `six-pieces-10-assistant`: a small unit on `slice/guides`, whose check gains the answer "I can't read this" (item 837); and a blind reading of `slice/answer-check` as it stands on `main`, that package alone, on a new branch, from `check`.

**Never start** a whole run (`waveNN-pieces.js`, `six-pieces.js`), or one that `todo-p20.md` names as started or done, but to go on with a unit.

**After the waves:** the other screens (493), in the order of [`e-ui-port.md`](../engineering/slices/port/e-ui-port.md); the installer; the trial installation and its walks (454, 457); the full development release (457); real AIs (459). Nothing is installed while a flaw notice is open (531).

## Holds

None waits for an answer of Bob's, and his word of 02:14 UTC, to add no workflows for a while, ended with that of 03:30 UTC.

- **Court orders** (items [727](rulings/727.md), [731](rulings/731.md)): nothing new is built to remove, withhold or destroy something because a court orders it. One document that is illegal to possess can still be destroyed in a published case, as built (item [772](rulings/772.md)).
- **Nothing removes a whole follow, watch, request or sweep** (item [716](rulings/716.md)), nor a whole import from a register (item [799](rulings/799.md)).
- **Two folds wait for code,** both for the pull request of `wave10-pieces-6`: `fold-529-w10-docket-2-pieces-WAITS.json` first, then `fold-734-court-orders-code-WAITS.json`. Both are ready. The discussion session applies them right before it lands, when asked, and never sooner. The first brings `slice/docket-signing`'s canon entry, without which `canon merged` can't read who must act; with it `71d1gb` goes. With `wave14-pieces-4` `8tgk19` is retired. The docket lands before a first case is signed.
- **Packages near the limit of 100,000 bytes:** [`splits/README.md`](../engineering/slices/splits/README.md), "What is near the limit".
- **Pull requests 407 and 410,** the docket: they never merge, and are closed unmerged once `wave10-pieces-6` has landed. The branches stay.

## With Bob

**No question is open in the viewer.** He answered the last, `q0nrfxk5y`, on 26 December, 03:38 UTC: "As recommended." So a reading guide in a language that its check can't read is kept from the assistant, and members use it as ever (item 837).

**On pace,** typed to Port #20 on 26 December 2026:

- "I have another fresh Claude Ultra account that development can be moved to. So run as much work as fast as you can in this account."
- 02:26 UTC: "The weekly quote is 72% used, but during this week Anthropic is giving twice the tokens as usual for an Ultra account."
- 03:30 UTC: "We still have lots of token. Start as many jobs as the container can hold."

**Only he can do:** allow `www.fec.gov` in the environment's network settings, or give the file `indiv_header_file.csv` from there, for the headings of the federal bulk files. The rest is in [`OWED.md`](../engineering/slices/port/OWED.md), "Only Bob can do".

- **Waits for his go-ahead:** the removal of 14 pages of `port/owed/` whose rows are in `OWED.md`, since the permission check refused it: `p15-saves`, `p16-instance-lists`, `p16-subjects-lists`, `p14-subjects-needs`, the four `w3-ai-*`, `w3-time-contracts`, the three `w3-calendar*`, `w3-fetch-rest`, `w3-member-sign-ins`. They do no harm.
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.
- **Held by him:** no secret scanning (422); no search engine's results page is fetched (382); publishing at a set time waits until after the beta (82); the browser tool goes to no store until he confirms it (377); StepFun's, Xiaomi's and Warp's programs, and a key for Cursor, Devin and Tabnine, aren't offered before they are tried.

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. **Next free item: 838** (837 comes with pull request 837), given out by the discussion session, which numbers the decisions in merged pull requests' descriptions. Those of every pull request up to 834 are recorded. To number once the docket lands: which reasons are refused in its expungings where they begin with a web address |
| What is owed, and what only Bob can do | [`OWED.md`](../engineering/slices/port/OWED.md), and the pages in `port/owed/`, which the units still to come read |
| Flaws | [`faults-now.md`](../engineering/slices/port/faults-now.md), section 8: the job of each of the 80 open at 836; `canon notices` says which are open now |
| What every slice contract keeps; how a package is built; how units are run | [`RULES.md`](../engineering/slices/contracts/RULES.md); [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| **The runs: Port #20's scratch** | the branch `claude/p20-scratch`, under `scratch/p20/`, never merged, pushed by itself every 20 minutes. The scripts, the lists and the texts beside them are in `runs/`; the graph and the small units in `units/`. The older sessions' are `claude/p14-scratch` to `claude/p19-scratch` |
| To take the runs over | under your own scratchpad `S`, put what stands in `scratch/p20/` into `S/p18`, but its `units/` into `S/p19`. In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, make two replacements with `sed`: `/tmp/claude-0/s/095118760139/scratchpad` by `S`, and `session_01RAN5emhh9YZu8pKScEPNya` by your session's id. In `save.sh`, change the branch and the folder to your number, and start `saveloop.sh` with `setsid`; start it again after a restart. A branch that a script names without `origin/` needs a local one: `git branch --no-track <name> origin/<name>`. The `.js` files are made anew, right before each start, once the first paragraph of `later.md` is up to `main`; worktrees too, each from its branch |
| Its small programs, in `runs/` | `start.py <run>`: makes a run's `.js`, which Workflow then starts; `BASE`, the branch it is made from, and `SAY`, what the coordinator adds, come from the environment. `land.py` and `pieces-on.py`: "Running". `status.py`: who is at work (a row that has stood still for over an hour is an ended worker). `lands.py`: what each landing returned since last asked. `tokens.py`: what this machine has used; `tokens.log` keeps its readings. `save.sh`: pushes the scratch; `push.sh`: pushes the running branches that have no open pull request; `saveloop.sh`: both, every 20 minutes. `take.sh <commit>`: brings in what Port #19's scratch changed since that commit, the pattern for a takeover while the older session runs. `stuck.sh`: tests that stand still. `later.md`: today's notes, put before each run. Inside `runs/`, run Python as `python3 -I` where a script imports `copy`: `runs/copy.py` hides Python's own |
| The limit on whole checks | [`pnpm-limit.sh`](../engineering/substrate/workflows/pnpm-limit.sh). Copy it to `/root/.local/bin/pnpm` and make it executable; that folder must come before pnpm's own in `PATH`, and its line `R=` must name the real pnpm. At most two `pnpm check` run at once, a third while 6 GB are free; everything else goes straight through |
| After a landing | `bash docs/engineering/substrate/workflows/merged.sh <pr> <ids>` closes the notices that the description lists. Run it in the background once the pull request is finished. A change that a lander makes after the blind check is read by the coordinator before the merge |
| The checkers' findings on the docket's held code | `claude/p11-evidence`; the earlier docket's on `claude/p9-docket-evidence` |
| The discussion session | Arch #13, `session_01RAN5ek2GnpHxFtSSoXw2iB`. It is told only results and stops, and when code is about to land and wants its fold. Its handoff is [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md), its brief [`DISCUSSION.md`](DISCUSSION.md) |
