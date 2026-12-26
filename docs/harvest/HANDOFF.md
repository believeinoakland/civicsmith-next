# Civicsmith re-architecture: handoff

As of 26 December 2026, 06:45 UTC, by Port #21 (`session_01RAN5ejo7mHJp7qf4ztwgAs`, depth 15), which Bob started that day at about 06:25 UTC. **This is one page, replaced whole each time.** Never add a second "Now" section; git keeps the older ones. It carries where the work stands, what runs and the queue, and no rule of process (488): that goes in a skill, `BUILDERS.md` or the workflows' README, a rule of Bob's in its ruling too, and what one package owes another in [`OWED.md`](../engineering/slices/port/OWED.md).

**Two lists are newer than this page, and govern where they differ:**

- `scratch/p21/runs/todo-p21.md` on the branch `claude/p21-scratch`, Port #21's, the newer of the two;
- `scratch/p20/runs/todo-p20.md` on the branch `claude/p20-scratch`, until Port #20 has ended: its section "Refresh, 26 December 2026, 06:25 UTC", and the lines after it.

The order of all that follows is `scratch/p21/units/graph/graph.md`, with each start command.

## Where the work stands

**Every package whose contract passes 100 KB is split before the first installation** (528, 529), in 14 waves: [`splits/ORDER.md`](../engineering/slices/splits/ORDER.md). Every contract is on `main`, but the docket's, which come with its code. What is left is code. `main` holds every pull request up to 848, but the two held ones, 407 and 410.

**Waves 1 to 9 are complete. Of the 38 pieces of waves 8 to 14, 22 are on `main`, 10 are written on branches, and 6 are being written.**

| Wave | Pieces | On `main` | Not on `main` |
|---|---|---|---|
| 8 | 8 | all | |
| 9 | 12 | all; the last three, the registers, by 848 | |
| 10 | 3 | | written, being landed together: `docket`, `docket-inbox`, `docket-signing` |
| 11 | 3 | `understanding` (834), `aspirations` (844) | written: `reevaluation` |
| 12 | 3 | | written: `project-stances`, `project-journal`; written, not yet checked: `projects` |
| 13 | 3 | | written: `case-evidence`; being written: `case-checks`, `case-preparation` |
| 14 | 6 | | written: `determinations`, `success-records`; being written: `action-keeping`, `action`, `litigation-holds`, `action-dates` |

Beside the 38 stand ten pieces more. On `main`: `answer-check` (831, 846) and `run-kinds` (832). Written: `run-web`. Being written: `case-signing`, `escalation`, `filings`. Not begun: `counsel-packets`, `plans`, `plan-replies`, `assistant`.

**The critical path** is the docket's landing, then those of `reevaluation`, `project-stances` and what stands on them, one after another; in the writing, `case-checks` and `action-keeping`, then `filings`, `plans`, `plan-replies` and `assistant`.

## Running

**What Port #20 still finishes.** It starts nothing new. Leave each of these branches alone (no worktree, push or pull request) until it has merged, or has its line "FINISHED <branch> <commit>" at the end of `todo-p20.md`. A branch of your own may be made from one at any time, and its finished state merged in later. If one has neither by 11:00 UTC, look at that list again, then ask Bob.

| Branch | Writes | Ends |
|---|---|---|
| `claude/w10-docket-family` | the docket's three pieces joined; finished at `212c6f365` | merges, once the discussion session has made its two folds ("Holds") |
| `claude/bn-2` | four flaws, of `substrate/time`, `norms` and `money-sums` | merges |
| `claude/st-2` | the last flaw of the stances, on `claude/st-1` | by its line; lands with `claude/w12-project-stances` |
| `claude/dt-1` | what `slice/success-records` isn't told of a determination | by its line; lands with `claude/six-success-records` |
| `claude/w12-projects` | `slice/projects` | **has its line,** `3a509edc4`: written whole, not yet checked, and Port #21's now |
| `claude/w13-case-checks` | `slice/case-checks` | by its line |
| `claude/w14-action-keeping` | `slice/action-keeping` | by its line |

**Port #21's,** started at about 06:30 UTC. The first seven are written early, beside what they stand on, and land after it.

| Branch | Run in `runs/` | Made from | Lands after |
|---|---|---|---|
| `claude/w14-action` | `wave14-pieces-3-action` | `claude/w14-action-keeping` | that one |
| `claude/w14-litigation-holds` | `wave14-pieces-4-litigation-holds` | the same | `claude/w14-action` |
| `claude/w14-action-dates` | `wave14-pieces-5-action-dates` | the same | `claude/w14-litigation-holds` |
| `claude/six-escalation` | `six-pieces-6-escalation` | the same | `claude/w14-action-dates`, `claude/six-determinations` |
| `claude/six-filings` | `six-pieces-5-filings` | the same | `claude/w14-action-dates`, `claude/w12-project-journal` |
| `claude/w13-case-preparation` | `wave13-pieces-5-case-preparation` | `claude/w13-case-checks` | that one |
| `claude/six-case-signing` | `six-pieces-4-case-signing` | the same | `claude/w13-case-preparation` |
| `claude/sm-21-1`, `claude/sm-21-2` | `small-p21-1` | `main` | nothing: small units on flaws, of `substrate/organisations` and `slice/export` |

**Finished, and Port #21's to land, in this order,** one after the other, once `claude/w10-docket-family` is on `main`:

1. `claude/w11-reevaluation` (`dbe5b4599`), by `start.py wave11-pieces-5b-undisclosed`, which puts in its last two causes.
2. `claude/w12-project-stances` (`7224587e3`) with `claude/st-2` merged in, and with the flaw `n2j59wvms` mended: a project begun from another draws on questions that the other had set aside.
3. `claude/w12-project-journal` (`ee15118ca`), whose lander also takes the `stamp` that a flag has since `claude/st-1`.
4. `claude/six-run-web` (`a5b189c75`).
5. `claude/six-determinations` (`0f972954c`), after `claude/bn-2`; then `claude/six-success-records` (`ead1ea4e4`) with `claude/dt-1` merged in.
6. `claude/w13-case-evidence` (`5e59ae48f`) with `claude/bn-3` (`51d114409`).

Each but the first goes by `python3 land.py <run> <unit> land`, with a SAY from what `todo-p20.md` says of it. Once 3 has landed, `wave12-pieces-5-projects` goes on from `check`, with the decision that stands under its FINISHED line.

**For a session on another account,** where none of this runs any more: what of these tables isn't on `main` goes on from its pushed branch. What each knew stands on `claude/p21-scratch` and `claude/p20-scratch`, in the unit's folder: `left.md`, `account.md` and `check/findings.md` (`check-H1/` and `-H2/` where two checked), under `scratch/p21/wave<N>-pieces/<unit>/`, `scratch/p21/six-pieces/<unit>/` or `scratch/p21/units/small-<run>/<unit>/`; what Port #20 finished after 06:30 UTC, under `scratch/p20/`. Make its worktree first, at the path that its script names in `wt`. Then, in `runs/`:

- `python3 land.py <run> <unit> build`, `check`, `land` or `mend <pr>`: a run of that one unit from there on; it is the unit of the `.json` with `from` set;
- `python3 pieces-on.py <run> <unit> build <part>`: where the writing is divided, from the part that `left.md` names.
- where a run has a second unit, neither goes on to it: start that one after, from a `.json` cut to it alone.

A branch that isn't on GitHub, or has no commit of its own, hadn't begun as far as you can know: start its run anew, by `start.py`.

## Queued

All ten places are full. Next, as places come free, by `graph.md`:

1. **The landings above,** as soon as the docket is on `main`.
2. **Once `claude/bn-2` is on `main`:** `small-p21-1-time`, a flaw of `substrate/time`: a purged document can change an event's date and tell nobody.
3. **Once `claude/six-filings` is written, or early beside it:** `six-pieces-5b-counsel-packets`; with `claude/six-escalation` too, `six-pieces-7-plans`, then `six-pieces-8-plan-replies`.
4. **Last,** `six-pieces-10-assistant`. Its SAY names two flaws that its script doesn't: `ndqvncn7g` (what an answer may offer) and `n62nveayj` (an AI that says something was done).

**Never start** a whole run (`waveNN-pieces.js`, `six-pieces.js`), or one that one of the two lists names as started or done, but to go on with a unit.

**After the waves:** the other screens (493), in the order of [`e-ui-port.md`](../engineering/slices/port/e-ui-port.md); the installer; the trial installation and its walks (454, 457); the full development release (457); real AIs (459). Nothing is installed while a flaw notice is open (531).

## Holds

- **Court orders** (items [727](rulings/727.md), [731](rulings/731.md)): nothing new is built to remove, withhold or destroy something because a court orders it. One document that is illegal to possess can still be destroyed in a published case, as built (item [772](rulings/772.md)).
- **Nothing removes a whole follow, watch, request or sweep** (item [716](rulings/716.md)), nor a whole import from a register (item [799](rulings/799.md)).
- **Two folds go right before the docket lands,** `fold-529-w10-docket-2-pieces-WAITS.json` first, then `fold-734-court-orders-code-WAITS.json`. Port #20 has asked the discussion session for both. The first brings `slice/docket-signing`'s canon entry, without which `canon merged` can't read who must act; with it `71d1gb` goes. With `wave14-pieces-4` `8tgk19` is retired: tell the discussion session. The docket lands before a first case is signed.
- **Packages near the limit of 100,000 bytes:** [`splits/README.md`](../engineering/slices/splits/README.md), "What is near the limit".
- **Pull requests 407 and 410,** the docket: they never merge, and are closed unmerged once `claude/w10-docket-family` has landed. The branches stay.

## With Bob

**No question is open in the viewer.** One was asked in chat, and isn't answered: may one more blind reader go over `slice/answer-check` alone, before `six-pieces-10-assistant`? Its 30 mends in 846 were read by their lander alone.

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
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. The discussion session is numbering those in the descriptions of pull requests 838 to 848, from item 838 on. **The next free number comes from it.** To number once they land: which reasons the docket's expungings refuse where they begin with a web address; and the decision on `slice/projects` under its FINISHED line |
| What is owed, and what only Bob can do | [`OWED.md`](../engineering/slices/port/OWED.md), and the pages in `port/owed/`, which the units still to come read |
| Flaws | [`faults-now.md`](../engineering/slices/port/faults-now.md), section 8: the job of each of the 78 that stand at 848; `canon notices` says which are open now |
| What every slice contract keeps; how a package is built; how units are run | [`RULES.md`](../engineering/slices/contracts/RULES.md); [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| **The runs: Port #21's scratch** | the branch `claude/p21-scratch`, under `scratch/p21/`, never merged, pushed by itself every 20 minutes. The scripts, the lists and the texts beside them are in `runs/`; the graph and the small units in `units/`. The older sessions' are `claude/p14-scratch` to `claude/p20-scratch` |
| To take the runs over | under your own scratchpad `S`, put what stands in `scratch/p21/` into `S/p18`, but its `units/` into `S/p19`. In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, make two replacements with `sed`: `/tmp/claude-0/s/053059964164/scratchpad` by `S`, and `session_01RAN5ejo7mHJp7qf4ztwgAs` by your session's id. In `save.sh`, change the branch and the folder to your number, and start `saveloop.sh` with `setsid`; start it again after a restart. A branch that a script names without `origin/` needs a local one: `git branch --no-track <name> origin/<name>`. The `.js` files are made anew, right before each start, once the first paragraph of `later.md` is up to `main`; worktrees too, each from its branch |
| Its small programs, in `runs/` | `start.py <run>`: makes a run's `.js`, which Workflow then starts; `BASE`, the branch it is made from, and `SAY`, what the coordinator adds, come from the environment. `land.py` and `pieces-on.py`: "Running". `status.py`: who is at work (a row that has stood still for over an hour is an ended worker). `lands.py`: what each landing returned since last asked. `tokens.py`: what this machine has used; `tokens.log` keeps its readings. `save.sh`: pushes the scratch; `push.sh`: pushes the running branches that have no open pull request; `saveloop.sh`: both, every 20 minutes. `take.sh <commit>`: brings in what Port #20's scratch changed since that commit; `watch-p20.sh`: ends when `main` or its list has moved. `stuck.sh`: tests that stand still. `later.md`: today's notes, put before each run. Inside `runs/`, run Python as `python3 -I` where a script imports `copy`: `runs/copy.py` hides Python's own |
| The limit on whole checks | [`pnpm-limit.sh`](../engineering/substrate/workflows/pnpm-limit.sh). Copy it to `/root/.local/bin/pnpm` and make it executable; that folder must come before pnpm's own in `PATH`, and its line `R=` must name the real pnpm. At most two `pnpm check` run at once, a third while 6 GB are free; everything else goes straight through |
| After a landing | `bash docs/engineering/substrate/workflows/merged.sh <pr> <ids>` closes the notices that the description lists. Run it in the background once the pull request is finished. A change that a lander makes after the blind check is read by the coordinator before the merge |
| The checkers' findings on the docket's held code | `claude/p11-evidence`; the earlier docket's on `claude/p9-docket-evidence` |
| The discussion session | Arch #13, `session_01RAN5ek2GnpHxFtSSoXw2iB`. It is told only results and stops, and when code is about to land and wants its fold. On another account it can't be reached: ask Bob who it is. Its handoff is [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md), its brief [`DISCUSSION.md`](DISCUSSION.md) |
