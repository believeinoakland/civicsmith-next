# Civicsmith re-architecture: handoff

As of 25 December 2026, 19:03 UTC, by Port #18 (`session_01RAN5eoGYMVF2A8QHhPiWjN`, depth 12). **This is one page, replaced whole each time.** Never add a second "Now" section; git keeps the older ones. It carries where the work stands, what runs and the queue, and no rule of process (488): that goes in a skill, `BUILDERS.md` or the workflows' README, a rule of Bob's in its ruling too, and what one package owes another in [`OWED.md`](../engineering/slices/port/OWED.md).

**For whoever follows Port #18:** that would be Port #19, at depth 13, and only by Bob's word. The prompt stands at the end of [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md). Port #18 still works as this is written, so what has moved since is read from GitHub. Port #17 has nothing left.

**Bob has answered every question.** None is open in the viewer (looked at 19:00 UTC). What his answers of that day ask of code and papers: [`bob-25-dec-late.md`](../engineering/slices/port/owed/bob-25-dec-late.md), items 753 to 776.

## Where the work stands

**Every package whose contract passes 100 KB is split before the first installation** (528, 529), in 14 waves: [`splits/ORDER.md`](../engineering/slices/splits/ORDER.md). Every contract of the waves, and of the six packages beside them, is on `main`, on paper or in code. What is left is code. `main` is at pull request 749; 748 is open.

| Wave, family | Code on `main` | Not there yet |
|---|---|---|
| 1 to 7 | all; wave 7 ended with 746 and 747 | |
| 8 `slice/inquiry`, `slice/following` | `slice/question-keeping` (710), started only with its family; the starts and users of both; `found/row-changes` | three pieces of each, being written |
| 9 `slice/case-drafts` | all, with `slice/review-copies` (707) | |
| 9 `slice/registers` | `found/register-files` (673) | three pieces |
| 9 `slice/contradiction`, `slice/import` | the start and users of the first (652) | two pieces; four pieces |
| 10 docket | its users and `slice/docket-inbox`'s start (684) | three pieces |
| 11 to 14 | what was asked of `money`, `obligations` and `calendar` (660) | all |
| The six: `case-signing`, `determinations`, `escalation`, `filings`, `plans`, `assistant` | what they need of the packages beneath (651, 698) | all |

**Beside the waves:**

- *The complete copy* ([`tc-contracts.md`](../engineering/slices/port/owed/tc-contracts.md)): signing, sealing and putting one back, the warning afterward, and the key by which sources are known (732) are in. Left: words that may name a giver, locked; the program; the screens. Nobody can take one before those.
- *Bob's rule on figures* (items 713 to 715, [`rulings-figures.md`](../engineering/slices/port/owed/rulings-figures.md)): `found/civil-time`, `found/calc`, a case that carries either method (731), `substrate/datasets` (718, 742) and what a document says of its data (739) are in. Left: money, analysis, and the reason for a lesser document (715).
- *Three cuts:* `kernel/record` is built (748, lands by itself); of `intake/file-safety` the contracts are in (740); of `substrate/money` they are being written.

**Flaws:** 101 are open, each in [`faults-now.md`](../engineering/slices/port/faults-now.md) with its job, but for two that have none yet: `nxg0s1r7p` (`intake/review`) and `nkdyj18w9` (`found/civil-time`). Nearly all are of packages still to be written.

**The critical path** is wave 8: the rest of 9, and 10 to 14 after it, wait for it.

## Running

On Port #18's machine. A worktree is `/home/user/<unit>`, a branch `claude/<unit>`; `status.py` shows who is at work.

| Unit | Script | State |
|---|---|---|
| `w8-inquiry`, `w8-question-reading`, `w8-citing` | `wave8-pieces-7`, `-8`, `-9` | being written on the ground, `claude/w8-question-pieces` (finished). None lands alone: `wave8-pieces-10-question-family` joins them. `w8-citing` isn't pushed yet |
| `w8-follow-pieces` | `wave8-pieces-11-follow-ground` | the ground of `slice/following`, just begun; not pushed yet |
| `tc-names-beneath` | `team-copy-6-names`, the first of four | being landed; then `tc-names-notes`, `-words`, `-copy` |
| `bl-link-fingerprint` | `bob-late-2-link-fingerprint` | being landed; closes `nqw6n8g1n` |
| `bl-match-withdrawn` | `land-bl-match-withdrawn` | being landed, 739 and 747 being in; closes `nertrs32t`, `nnkdsm40d` |
| `fg-money-contracts` | `figures-4a-money-contracts` | both contracts of money, on paper; not pushed yet. Once on `main`, the discussion session folds them |
| `cut-record` | `record-forms-1-cut` | 748, auto-merge on; closes no notice |

How a unit ended, as GitHub shows it:

- **Its pull request is merged,** or open with auto-merge on: it lands by itself once `ci` passes. Its notices are then closed by `bash docs/engineering/substrate/workflows/merged.sh <pr> <ids>`, with the ids that the description lists.
- **Its pull request is open and `ci` failed, or it conflicts:** `python3 land.py <script> <unit> mend <pr>`, in `runs/`.
- **There is a branch and no pull request:** it goes on from its branch, by `python3 land.py <script> <unit> <from>`. Read its `left.md` in the scratch first, if you have it.
- **There is no branch:** it is begun anew, by its script.

## What the next session does first

1. The steps of [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md). Tell the discussion session that you have taken over.
2. Take the runs over and set the limit on whole checks ("Where things are"), by a worker.
3. See how the units under "Running" ended, and take up what hasn't merged.
4. Look for new answers of Bob's (`canon questions answered`), then start what the queue has ready: at most eight workers at once.

## Queued, by the graph

**The whole of it stands in `todo-p17.md`:** "The graph, 25 December 2026" for the waves and the six, and from "# Port #18" on what is newer and governs. Each script is made and tried dry; run only the names there, each once, by `python3 start.py <run>`, which puts today's notes (`later.md`) before it.

| After | Then |
|---|---|
| nothing | `file-safety-2-safe-views`, then `-3-file-tools`; `wave12-pieces-1-beneath` (`slice/operations`) |
| `bl-match-withdrawn` | item 715: `reason-1-kept`, then `-2-listed`, then `-3-shown`, each started with `SAY="$(cat say-reason.txt)"` |
| `w8-inquiry`, `w8-question-reading`, `w8-citing` | `wave8-pieces-10-question-family`; then wave 9's contradiction (`wave9-pieces-9` to `-11`) and import (`-6`, `-7`), and `wave13-pieces-1-marks` |
| `w8-follow-pieces` | `wave8-pieces-12` to `-14`, one after another, then `-15-following-family` |
| that family | the registers (`wave9-pieces-2` to `-5`). First the scripts are brought up to [`fg-registers-papers.md`](../engineering/slices/port/owed/fg-registers-papers.md), and the line in `start.py` that still refuses them goes |
| money's two contracts, and their fold | `figures-4b-money`, then `-4c`, `-4d` and `figures-5-analysis`; `figures-8-determinations-papers` once the last has its contract |
| all of `team-copy-6-names`, and `bl-link-fingerprint` | `team-copy-7-program-screens` |
| `wave9-pieces-10` | the docket, `wave10-pieces-2` to `-6`; then waves 11 to 14 with the six between them, each as the graph says |

**`wave10-pieces-2` also takes the court orders out of the code** ([`court-orders.md`](../engineering/slices/port/owed/court-orders.md)) and what left a home visible (item 756), and lands with `wave10-pieces-6` in one pull request, before a first case is signed.

**Contradiction doesn't wait for money:** it lands with today's test for the same payment (decided by the session), and a small unit after `figures-4b-money`, not written yet, brings it to the new one.

**Never start** a whole run (`waveNN-pieces.js`, `six-pieces.js`, `flaws-d.js`), `flaws-e-2-analysis`, `flaws-d-3-text`, `wave6-pieces-2-users`, `wave7-pieces-1-looks`, `wave7-pieces-5-content-worlds`, `wave9-pieces-8`, nor any `*-contracts-*` of the waves, `small-flaws-*`, `flaws-b-*`, `flaws-c-*` or `capture-*`: they have run, or were replaced.

**After the waves:** the other screens (493), in the order of [`e-ui-port.md`](../engineering/slices/port/e-ui-port.md); the installer; the trial installation and its walks (454, 457); the full development release (457); real AIs (459). Nothing is installed while a flaw notice is open (531).

## Holds

None waits for an answer of Bob's. Money, the registers, court orders, the record, file safety and the complete copy are released.

- **`substrate/obligations`** isn't cut until something has to be added there: so he approved it (item 770). Then `obligation-forms-1-cut` goes first, and the discussion session folds its entry. Nothing is added before.
- **Court orders** (items [727](rulings/727.md), [731](rulings/731.md)): nothing new is built to remove, withhold or destroy something because a court orders it. One document that is illegal to possess can still be destroyed in a published case, as built (item [772](rulings/772.md)).
- **Nothing removes a whole follow, watch, request or sweep** (item [716](rulings/716.md)).
- **Two folds wait for code,** both for the pull request of `wave10-pieces-6`: `fold-529-w10-docket-2-pieces-WAITS.json` and `fold-734-court-orders-code-WAITS.json`. Ask the discussion session for them right before it lands, and never sooner. Tell it then that `71d1gb` goes, and with `wave14-pieces-4` that `8tgk19` is retired.
- **Packages near the limit of 100,000 bytes:** [`splits/README.md`](../engineering/slices/splits/README.md), "What is near the limit". Nothing goes into those without a cut, or a look first.
- **Pull requests 407 and 410,** the docket: they never merge, and are closed unmerged once `wave10-pieces-6` has landed. The branches stay.

## With Bob

- **Waits for his go-ahead:** 14 pages of `port/owed/` whose rows are in `OWED.md`, since the permission check refused their removal: `p15-saves`, `p16-instance-lists`, `p16-subjects-lists`, `p14-subjects-needs`, the four `w3-ai-*`, `w3-time-contracts`, the three `w3-calendar*`, `w3-fetch-rest`, `w3-member-sign-ins`. They do no harm. And pushing Port #18's scratch ("Where things are").
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.
- **Held by him:** no secret scanning (422); no search engine's results page is fetched (382); publishing at a set time waits until after the beta (82); the browser tool goes to no store until he confirms it (377); StepFun's, Xiaomi's and Warp's programs, and a key for Cursor, Devin and Tabnine, aren't offered before they are tried.

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. **Next free item: 779,** given out by the discussion session, which numbers the decisions in merged pull requests' descriptions |
| What is owed, and what only Bob can do | [`OWED.md`](../engineering/slices/port/OWED.md), and the pages in `port/owed/`, which the units still to come read |
| What every slice contract keeps; how a package is built; how units are run | [`RULES.md`](../engineering/slices/contracts/RULES.md); [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| **Port #17's runs** | the branch `claude/p17-scratch`, never merged, under `scratch/p17/`, pushed last at 18:01 UTC on 25 December. The graph and most scripts are there |
| **Port #18's own scratch** | on its machine alone, at `/tmp/claude-0/s/345130541451/scratchpad`, `runs/` first. **It isn't pushed: that needs Bob's word,** and another machine can't reach it. Without it these are made again, from their pages: the scripts of file safety, the record's and obligations' cuts, item 715 (`reason-*`) and Bob's late answers (`bob-late-*`); what `team-copy-6`, `-7` and `wave10-pieces-2`, `-6` gained; and `todo-p17.md` from "# Port #18" on |
| To take the runs over | Copy `scratch/p17/` to your scratchpad. With `sed`, in the `.json`, `.py`, `.md` and `.sh` files alike, replace the path `/tmp/claude-0/s/429246476114/scratchpad` by yours, the session `session_01RAN5eo6uRf2uHgmdezUQLw` in the trailer and the link by yours, and the trailer's first line by the one your own instructions give. The `.js` files are made anew, by `start.py`. The worktrees too, each from its branch; a unit not begun makes its own |
| Its small programs, in `runs/` | `start.py`: starts a run, with `BASE` and `SAY` from the environment; `status.py`: who is at work (a row that has stood still for over an hour is an ended worker); `lands.py`: what each landing returned since last asked; `land.py <script> <unit> [from] [pr]` and `pieces-on.py`: a run of one unit that goes on; `stuck.sh`: tests that stand still |
| The limit on whole checks | On this machine alone, `/root/.local/bin/pnpm`: at most two `pnpm check` at once, a third while 6 GB are free, by a lock (`flock`); everything else goes straight through. With more the memory ran out, and tests failed falsely or hung. A new container needs its like before the first run |
| After a restart of the container | the files stay and the workflows go on by themselves. A new container has none of it: only what is pushed |
| The checkers' findings on the docket's held code | `claude/p11-evidence`; the earlier docket's on `claude/p9-docket-evidence` |
| The discussion session | Arch #13, `session_01RAN5ek2GnpHxFtSSoXw2iB`. After your first message tell it only results and stops, and when code is about to land and wants its fold. Its handoff is [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md), its brief [`DISCUSSION.md`](DISCUSSION.md) |
