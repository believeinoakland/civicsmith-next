# Civicsmith re-architecture: handoff

As of 25 December 2026, 20:50 UTC, by Port #18 (`session_01RAN5eoGYMVF2A8QHhPiWjN`, depth 12), for **Port #19, depth 13**, whom Bob starts by his word of that evening. **This is one page, replaced whole each time.** Never add a second "Now" section; git keeps the older ones. It carries where the work stands, what runs and the queue, and no rule of process (488): that goes in a skill, `BUILDERS.md` or the workflows' README, a rule of Bob's in its ruling too, and what one package owes another in [`OWED.md`](../engineering/slices/port/OWED.md).

Port #18 starts nothing new. It only finishes the units under "Running", on its own machine, while Port #19 works.

## Where the work stands

**Every package whose contract passes 100 KB is split before the first installation** (528, 529), in 14 waves: [`splits/ORDER.md`](../engineering/slices/splits/ORDER.md). Every contract of the waves, and of the six packages beside them, is on `main`, on paper or in code. What is left is code. `main` is at pull request 768; 769 is open.

| Wave, family | Code on `main` | Not there yet |
|---|---|---|
| 1 to 7 | all | |
| 8 `slice/inquiry` | `slice/question-keeping` (710), started only with its family; the starts and users | its three pieces are written, and are being joined and landed |
| 8 `slice/following` | the starts and users | the ground is written, `slice/follow-readings` is being written; then two pieces and the family |
| 9 `slice/case-drafts` | all, with `slice/review-copies` (707) | |
| 9 `slice/registers` | `found/register-files` (673) | `slice/register-list` is written, its ground is being made; two pieces and the family |
| 9 `slice/contradiction`, `slice/import` | the start and users of the first (652) | two pieces; four pieces |
| 10 docket | its users and `slice/docket-inbox`'s start (684) | three pieces |
| 11 to 14 | what was asked of `money`, `obligations` and `calendar` (660); `slice/operations` for wave 12 (757) | all else |
| The six: `case-signing`, `determinations`, `escalation`, `filings`, `plans`, `assistant` | what they need of the packages beneath (651, 698) | all |

**Beside the waves:**

- *The complete copy* ([`tc-contracts.md`](../engineering/slices/port/owed/tc-contracts.md)): the locked words that may name a giver (751, 755, 761, 764), the fingerprint of a removed link (753) and the program (767) are in. Left: the screens.
- *Bob's rule on figures* (items 713 to 715, [`rulings-figures.md`](../engineering/slices/port/owed/rulings-figures.md)): the contracts of `substrate/money` and `substrate/money-sums` are in and folded (756, 758, 762), and a lesser document keeps its reason (765). Left: money's code and its users, analysis, and the lists and screens of item 715.
- *Cuts:* `kernel/record` is built (748). Of `intake/file-safety` the contracts are in (740), and the first move is being built. `substrate/obligations` may be cut now ("Holds").

**The critical path** is wave 8: the rest of 9, and 10 to 14 after it, wait for it.

## Running

**Port #18 lands these, and nothing else. Port #19 leaves their branches alone** (no worktree, push or pull request) until each has merged, or, for the two that land nothing by themselves, is finished.

| Branch | Script | How it ends |
|---|---|---|
| `claude/sp-5` | `small-p18-3` | merges: 769, auto-merge on. The federal limit on the use of donor data |
| `claude/sp-6` | `small-p18-4` | merges: `substrate/analysis` and `substrate/ties`. The question family waits for it |
| `claude/w8-question-family` | `wave8-pieces-10` | merges, with `claude/w8-inquiry`, `claude/w8-question-reading` and `claude/w8-citing` in it |
| `claude/w8-follow-readings` | `wave8-pieces-12` | **finished, not merged:** Port #19 goes on from it |
| `claude/fg-money`, `claude/fg-money-sums` | `figures-4b` | merge together; close `nyps14279` too |
| `claude/fs-safe-views` | `file-safety-2` | merges |
| `claude/tc-screens` | `team-copy-7` | merges |
| `claude/w9-registers-pieces` | `wave9-pieces-2` | **finished, not merged:** the ground of the registers. Port #19 goes on from it |

- **Merged** is read from GitHub.
- **Finished** is read at the end of `todo-p17.md` on the branch `claude/p18-scratch`: a line `FINISHED <branch> <commit>`. A branch that is pushed without that line may still change.
- If one has neither merged nor such a line by 23:50 UTC on 25 December, ask Bob.

## What Port #19 does first

1. The steps of [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md). Tell the discussion session that you have taken over.
2. Take the runs over and set the limit on whole checks ("Where things are"), by a worker. Bring `later.md`, today's notes that `start.py` puts before each run, up to `main`: its first paragraph, before every start.
3. Look for new answers of Bob's (`canon questions answered`).
4. Start these with `python3 start.py <run>`, in this order as places come free, **at most eight workers at once** on your own machine:

| | Run | Waits for, and what to know |
|---|---|---|
| 1 | `reasons-1` (three units, `rw-1` to `rw-3`) | **First ask the discussion session** for its answer to Port #18's question of 20:46 UTC: whether `pv4be6`, which refuses a reason that begins with a web address, reaches acts on dates, people, offices and connections, or Bob is asked. `rw-1` closes what stands in the way of money's landing (`nr029gaa8`, `nheebkqav`), so it goes soon. `rw-3` lands after `claude/sp-6` |
| 2 | `obligation-forms-1-cut` | nothing to write it. It lands after the discussion session's fold, whose words it was given at 20:46 |
| 3 | `reason-2-listed`, then `reason-3-shown` | nothing; the second after the first. Each with `SAY="$(cat say-reason.txt)"` |
| 4 | `wave8-pieces-13-following`, `-14-watches`, `-15-following-family` | `claude/w8-follow-readings` finished; one after another. Then `reason-4-portal`, which is named and not written |
| 5 | `wave9-pieces-3-registers`, `-4-register-imports`, `-5-registers-family` | `claude/w9-registers-pieces` finished. **Look for Bob's answer to `qbvwmqbbs` first.** `-4` also after wave 8's following family is finished, `-5` after that family is on `main`; for `-5` the page of `claude/sp-5` says what `app/plane` passes on (the words of file names) |
| 6 | `file-safety-3-file-tools` | `claude/fs-safe-views` on `main`; not beside `claude/tc-screens`, since both change `src/ops.ts` of `ui/settings` |
| 7 | `wave9-pieces-6` and `-7` (import), `-9` to `-11` (contradiction), `wave13-pieces-1-marks` | `claude/w8-question-family` on `main`; then by the graph |
| 8 | `figures-4c`, `figures-4d`, then `-5`, then `-8` | both branches of money on `main` |

**Contradiction and money:** if money is on `main` when `wave9-pieces-9` starts, it uses `statesOf` at once. Otherwise it lands with today's test for the same payment, and a small unit after it, not written yet, switches it.

## Queued after those

By "The graph, 25 December 2026" in `todo-p17.md`; what stands there from "# Port #18" on is newer and governs.

| After | Then |
|---|---|
| `wave9-pieces-10` | the docket, `wave10-pieces-2` to `-6`. `wave10-pieces-2` also takes the court orders out of the code ([`court-orders.md`](../engineering/slices/port/owed/court-orders.md)) and what left a home visible (item 756), and lands with `wave10-pieces-6` in one pull request, before a first case is signed |
| the docket | `wave11-pieces-2`, then the rest of 11 to 14 with the six between them, each as the graph says |
| `wave12-pieces-2` | `six-pieces-9-answer-check` |

**Never start** a whole run (`waveNN-pieces.js`, `six-pieces.js`, `flaws-d.js`), anything named above as running or merged, `reason-build.py`, `reason-1-kept`, `small-p18-*` (766 did the second), `bob-late-*`, `record-forms-*`, `team-copy-*`, `file-safety-1`, `figures-1` to `-4b`, `-6`, `-7` and `-9`, `wave9-pieces-1`, `-1b`, `-8` and `-12`, `wave12-pieces-1-beneath`, `flaws-e-2-analysis`, `flaws-d-3-text`, `wave6-pieces-2-users`, `wave7-pieces-*`, nor any `*-contracts-*` of the waves, `small-flaws-*`, `flaws-b-*`, `flaws-c-*` or `capture-*`: they have run, or were replaced.

**After the waves:** the other screens (493), in the order of [`e-ui-port.md`](../engineering/slices/port/e-ui-port.md); the installer; the trial installation and its walks (454, 457); the full development release (457); real AIs (459). Nothing is installed while a flaw notice is open (531).

## Holds

None waits for an answer of Bob's.

- **`substrate/obligations` is free to be cut:** he approved it for when something has to be added there (item 770), and `nrh3zb8ea` is that. Nothing is added there but by `obligation-forms-1-cut`.
- **Court orders** (items [727](rulings/727.md), [731](rulings/731.md)): nothing new is built to remove, withhold or destroy something because a court orders it. One document that is illegal to possess can still be destroyed in a published case, as built (item [772](rulings/772.md)).
- **Nothing removes a whole follow, watch, request or sweep** (item [716](rulings/716.md)).
- **Two folds wait for code,** both for the pull request of `wave10-pieces-6`: `fold-529-w10-docket-2-pieces-WAITS.json` and `fold-734-court-orders-code-WAITS.json`. Ask the discussion session for them right before it lands, and never sooner. Tell it then that `71d1gb` goes, and with `wave14-pieces-4` that `8tgk19` is retired.
- **Packages near the limit of 100,000 bytes:** [`splits/README.md`](../engineering/slices/splits/README.md), "What is near the limit". Nothing goes into those without a cut, or a look first.
- **Pull requests 407 and 410,** the docket: they never merge, and are closed unmerged once `wave10-pieces-6` has landed. The branches stay.

## With Bob

**Three questions are open in the viewer. None holds work; each has what is done meanwhile.**

- `qbvwmqbbs`: may a member still remove, for good, a whole import from a public register, with its filter?
- `q82mhe2b5`: may a member see that a watch goes on, when that tells them that a source withheld from them is still named?
- `qp3e3yy3j`: may a finding rest anew on an edition that the team has withdrawn?

**Only he can do:** allow `www.fec.gov` in the environment's network settings, or give the file `indiv_header_file.csv` from there, for the headings of the federal bulk files. The rest is in [`OWED.md`](../engineering/slices/port/OWED.md), "Only Bob can do".

- **Waits for his go-ahead:** pushing Port #18's scratch ("Where things are"). And 14 pages of `port/owed/` whose rows are in `OWED.md`, since the permission check refused their removal: `p15-saves`, `p16-instance-lists`, `p16-subjects-lists`, `p14-subjects-needs`, the four `w3-ai-*`, `w3-time-contracts`, the three `w3-calendar*`, `w3-fetch-rest`, `w3-member-sign-ins`. They do no harm.
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.
- **Held by him:** no secret scanning (422); no search engine's results page is fetched (382); publishing at a set time waits until after the beta (82); the browser tool goes to no store until he confirms it (377); StepFun's, Xiaomi's and Warp's programs, and a key for Cursor, Devin and Tabnine, aren't offered before they are tried.

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. **Next free item: 790,** given out by the discussion session, which numbers the decisions in merged pull requests' descriptions |
| What is owed, and what only Bob can do | [`OWED.md`](../engineering/slices/port/OWED.md), and the pages in `port/owed/`, which the units still to come read |
| Flaws | [`faults-now.md`](../engineering/slices/port/faults-now.md), as held against `main` earlier that day; `canon notices` says which are open now |
| What every slice contract keeps; how a package is built; how units are run | [`RULES.md`](../engineering/slices/contracts/RULES.md); [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| **The runs: Port #18's scratch** | the branch `claude/p18-scratch`, never merged, under `scratch/p18/`, `runs/` first. It is pushed when Bob gives his word: **if the branch isn't there, ask him.** The older `claude/p17-scratch` lacks everything prepared since 18:01 UTC on 25 December |
| To take the runs over | Copy `scratch/p18/` to your scratchpad. With `sed`, in the `.json`, `.py`, `.md`, `.txt` and `.sh` files alike, replace the path `/tmp/claude-0/s/345130541451/scratchpad` by yours, the session `session_01RAN5eoGYMVF2A8QHhPiWjN` in the trailer and the link by yours, and the trailer's first line by the one your own instructions give. The `.js` files are made anew, by `start.py`. Worktrees too, each from its branch; a unit not begun makes its own |
| Its small programs, in `runs/` | `start.py`: starts a run, with `BASE` and `SAY` from the environment; `status.py`: who is at work (a row that has stood still for over an hour is an ended worker); `lands.py`: what each landing returned since last asked; `land.py <script> <unit> [from] [pr]` and `pieces-on.py`: a run of one unit that goes on (`mend <pr>` where `ci` failed or it conflicts); `stuck.sh`: tests that stand still. Inside `runs/`, run Python as `python3 -I` where a script imports `copy`: `runs/copy.py` hides Python's own |
| The limit on whole checks | [`pnpm-limit.sh`](../engineering/substrate/workflows/pnpm-limit.sh). Don't write it anew. Before the first run copy it to `/root/.local/bin/pnpm` and make it executable; that folder must come before pnpm's own in `PATH`, and its line `R=` must name the real pnpm. At most two `pnpm check` run at once, a third while 6 GB are free; everything else goes straight through. With more the memory ran out, and tests failed falsely or hung |
| After a landing | `bash docs/engineering/substrate/workflows/merged.sh <pr> <ids>` closes the notices that the description lists |
| After a restart of the container | the files stay and the workflows go on by themselves. A new container has none of it: only what is pushed |
| The checkers' findings on the docket's held code | `claude/p11-evidence`; the earlier docket's on `claude/p9-docket-evidence` |
| The discussion session | Arch #13, `session_01RAN5ek2GnpHxFtSSoXw2iB`. After your first message tell it only results and stops, and when code is about to land and wants its fold. Its handoff is [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md), its brief [`DISCUSSION.md`](DISCUSSION.md) |
