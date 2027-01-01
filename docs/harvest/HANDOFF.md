# Civicsmith re-architecture: handoff

> **No test is run unnecessarily.** Bob, 29 December 2026, typed to Arch #30: "WHY are tests STILL being run unnecessarily??? You've been told in every possible way to not run tests unnecessarily." and "What I care about is that it stop - to the point that when I ask in the future whether tests are being run unnecessarily that truthful answer must always be: NO."
>
> Tests run only through the record: one file by `pnpm -w once test/x.test.ts` in the package's folder, a package by `pnpm check <package>`, each once on the same code; a hook refuses the ways round it. **`main` is taken in once, before the first run of a list, and never in the middle of it:** if `main` moves meanwhile, the list finishes on its own base, and `ci` tries the join. No run "to be sure", none on `main` or beside it, none after a merge of `main` for code that didn't change. A failed test isn't run again before its cause is found. A reader reads. `BOB_ASKED_FOR` is set only for a run that Bob asked for in his own words.
>
> **Gather first, then run once.** Every last reading and every mend, beneath a package too, is gathered before its one run. A new test is read line by line against the code first; the older cases, in the package and in those above it, are searched for the behavior that the unit changes. New cases go into a small test file of their own, which runs first by `once`, after its type check (`tools/build-cache/README.md`). Before a joined branch runs, `git log --no-merges <joint>..origin/<branch>` is empty for every branch it is made of. `runs/worker.md` says it all at its head.
>
> **On Port #43's own account:** not yet no: 12 needn't have been: two at 1434, ten as 1442's new files ran (`runs-told.md` has each). Nearly all were made-up data in cases written and read six times, and never run.
>
> What was learned (more in `runs/worker.md`, "Learned 1 January", and `units/br-case-holds/runs-told.md`):
> 1. **Above all: 117 new test files had been written and read six times and never run,** and many failed by made-up data. So the test files of a package are run by their writer as soon as its own reading is done and nothing beneath it is open, not all at the end. This is Port #43's proposal to Arch, not a rule.
> 2. **A joint of two branches is started once as a program:** git joined without a conflict what then bound one package twice. `app/plane`'s `program.test.ts` shows it: it goes early in the list.
> 3. Each made-up argument is held, field by field, against the op's own parser in `src`, and each made-up paper against what the real reader makes of it. A new field, an optional one too: search the older cases that hold a whole answer. Where an op newly refuses somebody, every call of it in every case file is held against who calls it.
> 4. **What `main` changed beneath since** overtakes older cases (sums with their thousands apart, made-up names of places): search for it once `main` is in.
> 5. Before a list: `words-all.mjs`, `parse.mjs` (`git ls-files 'packages/**/*.ts' | grep -v /test/ | node --no-warnings runs/parse.mjs`), `due.mjs`. `once` comes last: a file that ran before its package changed again runs twice.
> 6. **A push cuts a running `ci` off:** wait for the last share, then push the mend.

**The exchange with an AI is being designed anew** (items [1307](rulings/1307.md) to [1317](rulings/1317.md), [1325](rulings/1325.md)). **Lifted** for units 1 and 8 of [`notices-order.md`](../engineering/slices/port/owed/notices-order.md) and for `ndv3ngsqk`, all Port B's (item [1385](rulings/1385.md)). Else, until Arch says otherwise ([1313](rulings/1313.md); the limit is Arch's), nothing new is built or mended in `found/ai-gate`, `fleet/agent`, `fleet/ai-tester`, `slice/answer-check`, `slice/run-kinds`, `slice/assistant`, `dist/ai-*`, nor in what an AI is told or answers, wherever it stands. Notices there wait; of one that shows somebody what they may not see, tell Arch.

As of 1 January 2027, about 04:00 UTC, by Port #43 (`session_01RAN5eojbYmvUNd3mXEx7W2`, depth 37), for **Port #44, depth 38**, which Port #43 starts itself (item [1137](rulings/1137.md)). **Arch** is Arch #41 (`session_01RAN5emhqZu7kEiEgXmz6Ed`), **Port B** is Port B #24 (`session_01RAN5ejp1rBEpHxM1LwXvZH`), or whoever follows them: `list_sessions` shows it. **One page, replaced whole each time,** with no second "Now" section and no rule of process (488).

**Bob is away for an extended period, and the work goes on** (item [1384](rulings/1384.md)). He typed to Port #43 in chat on 1 January 2027, about 02:20 UTC: "I'm going to be away from my computer for an extended period. Keep development going in this and all other sessions. Have the sessions refresh themselves at 50% or greater. The biggest priorities are working through notices and walking to identify those areas of the workflow that are working correctly and identifying flaws, filing them as notices, and working through them. You have plenty of tokens - but don't waste them." And a few minutes later: "Also, watch over the other sessions to ensure that they don't get stuck behind a question for me. Questions should only be posted in the viewer, not here in the sessions."

**So Port looks at Arch's and Port B's sessions once an hour,** by a scheduled task that it makes itself in its first hour (Port #43's is deleted at the handover): (1) `list_sessions`; where one is blocked, failed, or idle with work left, its last events are read, and `send_message` reminds it in Bob's words that a question goes into the viewer with a recommendation, which it follows meanwhile, and that the work goes on; nothing is approved in Bob's name; (2) Port's own workers, `ci` and runs: do they move?; (3) its own context by `get_session`: at 42% nothing new, at 50% the handover. Where all is well, nobody is told.

**Bob's word for the work,** typed to Port #30 on 29 December 2026, 02:27 UTC: "Under the guidelines provided in your last prompt, continue Civicsmith development, including the porting process and addressing the many notices that have built up since the last Port session ran." What it covers: item [1160](rulings/1160.md). Questions stand only in the viewer, and the work that doesn't hang on one goes on (item [1138](rulings/1138.md)).

**Everything needed is on GitHub:** the branches named here, and the notes on `claude/p43-scratch`: `runs/` below is its folder `scratch/p43/runs/`, `units/` is `scratch/p43/units/units/`. What happened, newest last: `runs/todo-p43.md` (its clock runs some minutes ahead); where it is newer than this page it governs. Read each head again with `git ls-remote origin 'refs/heads/claude/*'`.

## What is open, in the order in which it is done

The order is Bob's, items [1255](rulings/1255.md) and 1384, and Arch's within it.

### 1. The joint of the case, the holds and the undoing: `claude/br-case-holds` (item 1387)

**Where it stands:** its new and changed test files all passed (125, 04:17 UTC). It is [pull request 1442](https://github.com/believeinoakland/civicsmith-next/pull/1442), open and in `ci` since 04:22 UTC; Port #43 and the lander read every commit. `bash runs/cifail.sh 1442`, then `merge26.sh 1442` without ids. What `ci` shows is mended there; files that passed before a source beneath them changed are named at the end of `units/br-case-holds/runs-told.md`.

It holds the whole case (with item [1348](rulings/1348.md), an office's certificate), the litigation hold that goes by the subject of its dispute ([1349](rulings/1349.md)), and `claude/br-undo`: two events joined by mistake are parted, who took no part and a proceeding entered twice are withdrawn, and "filed" is a kind of date. It was read to its end before its list began; a mend made since is read by somebody else before the merge. 113 suites were due and more with the undoing (`units/br-case-holds/left.md`, `units/br-undo/left.md`).

**Left, in this order:**
1. What is open of its list `once-all.txt`, by `runs/goon.sh <worktree> br-case-holds once-all.txt`. What passed stands in `units/br-case-holds/runs/state.json`.
2. The pull request, from `units/br-case-holds/body.md` with the undoing (`units/br-undo/body.md`) as its third part. It says also that **the program didn't start:** `app/plane` bound the holds twice, which is mended, and `app/plane`'s `program.test.ts` would have shown it.
3. `ci`, then `runs/merge26.sh <pr>` **without ids.**
4. Tell Arch, which folds: the texts stand in `for-arch.md` and `body.md`. Give it the entries behind the text of `clearStanding` (`slice/standing`): its contract cites `5qbxm3` and `rtryvj`. With it the count of avoidable runs.
5. **Only after the fold,** since a fold raises new notices: `canon notices-done <ids> --by <pr>` with `units/br-case-holds/ids-joint.txt` (132 ids: section 2 of `notices-order.md` for the case, the holds and the undoing, with `nk1exhe9k`, `ny1av408t`, `nx56nczkc`).
6. The 15 citations of `84qp3v`, whose title changes, by `canon package-keys`.
7. Tell Port B: its units 1 to 7 stand on this joint and land after it.

### 2. The second walk: commit `c8aa3b89c5`, branch `claude/walk-2`, never merged

**Where it stands:** stories 1, 2 and 3 are walked (73 steps, one couldn't be made); 25 notices are new and 8 open ones have more (item 1388: all are Port B's). **Left: 4, 5 and 6, then the look a day later.** What works by area stands in `units/walk-2/notices.md`.

**Left: stories 4, 5 and 6,** by `units/walk-2/plan.md` and `how.md`; two walkers at most while suites run. Story 6 has a stand-in for the AI, and no AI is asked. The copies, the release and the seed are in Port #43's container: how.md says how they are made anew (some 4 minutes) from the branch. **A day later,** 20 minutes, not before 24 hours, on the copy of your own story 6. Each walker writes `steps.md` and `findings.md`; one gatherer raises a notice for each flaw and keeps `units/walk-2/notices.md`, which says of each id whose it is; at the end `summary.md` has the table of areas: works, works but, fails, not reached. Flaws in packages of our joint are ours, the rest Port B's. Weight 1 is raised within minutes.

### 3. The case's walk: `claude/walk-case`, never merged

Once 1387 is on `main`. Four walks, some 3 hours with two walkers, by `units/walk-case/plan.md` and `how.md`. First `main` is taken into the branch, and release, papers and seed are made anew (5 minutes). Not beside more than one other walker.

### 4. The notices

[`notices-order.md`](../engineering/slices/port/owed/notices-order.md) has every notice that was open on 1 January, 303 before 1437, and whose it is; `units/walk-2/notices.md` has the walk's, all Port B's (1388), which go first by the same rule: untrue or hidden, then blocked, then from the lowest layer up, each package opened once. Units 1 to 8 are Port B's. **Ours, before any team publishes:** `ngb2rr4r5` (weight 1: a case's sentence on two amounts says as the sources' own a figure they lack), built on `MoneyFact.inText` of claude/sm-b24-figures or after Port B's landing. **Ours too: unit 9,** `nj1rr41cy` (`units/br-one-judge/design.md`), with the kernel change for the installer's probe credential: after the case, before any real team's papers, a landing of its own. Its design wants a measurement, which is put to Bob first, in the viewer. Two that destroy without asking a hold stay so, by Arch: unfinished uploads (`intake/gathering`) and a run's words over no project (`slice/assistant`, `7z23py`).

### 5. After that

1. **Locked copies taken out for a lawyer** (items [1363](rulings/1363.md), [1366](rulings/1366.md), [1371](rulings/1371.md)): after the walks, before a team's first real hold. Only the taking out, some 1,450 lines; no complete copy carries them. `units/br-hold-subject/landing-4-design.md` and `landing-4.md`. To be seen by hand first: whether each browser lets a page opened from a disk decrypt.
2. **The acts that no screen asks for** (`units/walk/later.md`): a list that Bob sees before the trial installation.
3. **The proposed determination** ([1125](rulings/1125.md), [1127](rulings/1127.md), [1158](rulings/1158.md)); **poor pages and tables read by AIs** ([1120](rulings/1120.md), [1122](rulings/1122.md)); Port B's rest of [like cases](../engineering/slices/port/owed/like-cases.md) and of [what a government is held to](../engineering/slices/port/owed/held-to.md) ([954](rulings/954.md)).
4. **Then** the trial installation and its walks, the full development release ([457](rulings/457.md)), real AIs ([459](rulings/459.md)).

**Port B's now:** units 1 to 7 on `claude/sm-b24-*`, from our joint: `ui/subjects`, `ui/find`, `ui/home`, `ui/settings`, `ui/question`, `ui/ai`, `slice/export`, `slice/action-dates` and what else `notices-order.md` names there; by our leave files of `ui/action` and `ui/matter` too. Ask it before you open one of them.

## The installer, and a real install

It is built (item [1279](rulings/1279.md)), against stand-ins alone. **Owed before a real install:**
- the two credentials by which it asks a copy which release it runs ([`OWED.md`](../engineering/slices/port/OWED.md), "The probe's credential"); until then it refuses to begin, and says so;
- a gateway's three other settings ([`br-installer.md`](../engineering/slices/port/owed/br-installer.md));
- **the ids of two permission groups at Cloudflare,** for AI gateways and for the secrets store: the one look that Bob allowed was refused (item [1320](rulings/1320.md)) and isn't tried another way. They are filled in at the trial installation; until then the button of item 1301 opens Cloudflare's page with nothing chosen, and the words beside it name both rights (`units/br-lasting-key/design.md`, §10);
- what only a real account shows (`units/br-installer/left.md`, `dist.md`); the memory it needs at a real size, a measurement proposed to Bob first (447). Small: `units/br-installer/READ-8.md`, b.

## Holds on publishing

**One stands: item 1300 holds up publishing a first case,** until 1387 is on `main`. Item 1304 is met (1375). Asked before a first case too: `nj1rr41cy` and `n8qqnrppr`. **And before a team's first real litigation hold:** the taking out of locked copies (item 1371).

## Whose is what

**Port B's** page is [`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md). `claude/sm-b*` isn't changed by us. **Not ours** unless Arch says so: `ui/ai`, `ui/question`, `slice/use-counts`, `substrate/datasets`, `kernel/work` with what item [1229](rulings/1229.md) changes; the tests of AI models (Arch's). Short messages about which files are whose, and what has landed, go straight to Port B; all else through Arch.

**We owe its `ui/question`,** or it builds them: "Plan what to do", the link to `/app/action-plan/<question>` (`owed/ui-plans.md`); and who else said that another answer does or doesn't speak against a claim (`VersionListed`; `owed/br-12a.md`).

**Ours when next opened:** comments in `slice/determinations`, `case-checks` and `filings` say "a frozen table of acts", which may also be events that a member picked (`ofActs`). **Of the rebuild,** each asked of Arch first: **12a,** the bridge comes out, and **12b,** the answer's names (`action-answers.md` and `determinations-answers.md` in [`contracts/`](../engineering/slices/contracts/), §8 of each); **11,** Oakland's four lists and California's drafts (`units/br-11/left.md`; [`br-6b2-part.md`](../engineering/slices/port/owed/br-6b2-part.md)). Still owed: [`br-10d.md`](../engineering/slices/port/owed/br-10d.md), [`br-10e.md`](../engineering/slices/port/owed/br-10e.md), [`br-route.md`](../engineering/slices/port/owed/br-route.md), and jobs 3 to 6 of [`repeated-reads.md`](../engineering/slices/port/owed/repeated-reads.md).

**Never merged:** `claude/walk-here`, `claude/br-people-lists`, `claude/br-people-2b`; nor, by itself, a branch that a joint holds.

## For Arch

Decisions, entries to fold and readings for Bob to overturn stand in each unit's `body.md`. None of it is Bob's word, and nothing waits for one. To tell Bob sometime: nothing looks through a docket's documents for addresses by itself.

## What was learned

- **What is said of a government is read until a reading finds nothing that weighs;** a reader's own mend is read too.
- **`canon merged --dry-run`, once before each landing:** an owed page's "Must act" has one package to a line, `<package> <item>, ... -> none: why`; anything else reads as "not stated".
- **`merge26.sh` closes every id it is given,** commas between. The canon joins a new flaw notice into an open one on the same item, so look at its "from" lines first.

## Holds

- **No AI is asked,** of any provider (item [1135](rulings/1135.md): "So stop testing until the AI tests have themselves been fully tested and debugged, and corrected."). What Bob allowed since has ended (item [1303](rulings/1303.md)).
- **Who says that a rule was broken** (items [990](rulings/990.md), [991](rulings/991.md), [995](rulings/995.md)): the evidence decides, and Civicsmith states what it shows; never a member, and it is never written that Civicsmith or a list decides.
- **The report of a fault** is built just before the first general release (item [1113](rulings/1113.md)).
- **No list is shipped as it stands:** the twelve are drafts that no person has checked ([1049](rulings/1049.md)).
- **Court orders** (items [727](rulings/727.md), [731](rulings/731.md)): nothing new is built to remove, withhold or destroy something because a court orders it. One document that is illegal to possess can still be destroyed in a published case (item [772](rulings/772.md)).
- **Nothing removes a whole follow, watch, request or sweep** (item [716](rulings/716.md)), nor a whole import from a register (item [799](rulings/799.md)).
- **Contracts near the limit of 100,000 bytes,** counted on `claude/br-provision-out` at `9889eb09ca`: `slice/citing` 99,995, `substrate/analysis` 99,992, `substrate/obligations` 99,991, `intake/interpretation` and `intake/capture` 99,986, `substrate/money` 99,974, `intake/text` 99,973, `slice/contradiction` 99,970, `ui/shell` 99,965, `substrate/time` and `slice/filings` 99,964, `slice/assistant` 99,963, `substrate/norms` 99,899, `slice/determinations` 99,635, `slice/find` 99,519, `slice/plans` 99,331, `slice/project-stances` 99,180, `slice/docket` 99,147 (split by 1387), `slice/case-facts` 98,425 (99,151 with 1387). Whoever opens one shortens its comments first; `substrate/norms` is due to be split.
- **Never start** the old runs of workflows (`waveNN-pieces.js`, `six-pieces.js`, `small-p2*`, `wizard-scripts`): they are done.

## With Bob

**Open in the viewer:** `qj4b7pbe2` (on `g7b99s`): decided while he is away, asking whether he agrees; nothing waits for it. To look: `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs questions`. That something waits for him is written only with his own words, and where he typed them (item 1160). What is decided in his absence goes there as a question of its own.

- **Before the trial installation** he is told first (item 1160, reading 4); so before a real install, or anything else that item names.
- **Only he can do:** [`OWED.md`](../engineering/slices/port/OWED.md), "Only Bob can do". Item [1104](rulings/1104.md) is done.
- **Who keeps the rule lists,** that is, who writes, checks and defends them, isn't decided (item [994](rulings/994.md)).
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.
- **Reserved by him:** the browser tool: "shouldn't be listed in the browser stores until I've confirmed that it's ready for general release" (in the viewer, 22 December, item [377](rulings/377.md)). Secret scanning by GitHub: "Extensive experience indicates that no scanning is needed." (to Port #7, 23 December, item [422](rulings/422.md)).

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. Arch alone numbers them, from the pull requests' descriptions: ask it before you use a number. |
| What is owed; the job of each open flaw | [`OWED.md`](../engineering/slices/port/OWED.md) and the pages in `port/owed/`; [`faults-now.md`](../engineering/slices/port/faults-now.md), section 8 |
| How a contract, a package and a unit are made | [`RULES.md`](../engineering/slices/contracts/RULES.md); [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| **To take the runs over** | From `claude/p43-scratch`, never merged. (1) Under your own scratchpad `S`, put what stands in `scratch/p43/` into `S/p18`, but the contents of its `units/` straight into `S/p19`; so the units' notes stand in `S/p19/units/`. (2) In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, replace with `sed` `/tmp/claude-0/s/498530395421/scratchpad` by `S`, and `session_01RAN5eojbYmvUNd3mXEx7W2` by your session's id. (3) In `runs/save.sh` change p43 and "Port #43" to your number, and in `runs/worker.md` "Port #43"; begin your own list, `todo-p44.md`. (4) Bring the first paragraph of `runs/later.md`, to which every worker is sent, up to the hour. (5) The runners `run-br-*.mjs` name worktrees under `/home/user/`: make each with `runs/tree.sh` first |
| How a worker is started | With the Agent tool. Its prompt names `runs/worker.md` first, which binds every worker, then the unit, the worktree, the branch, what to read, what it closes, and what to return |
| The units' notes | `units/walk/` for the first walk, `units/walk-2/`, `units/walk-case/`; `units/br-*/` for the rebuild |
| `runs/go.sh <unit>`, with `runs/run-<unit>-run.mjs` | Begins a unit's list, and lets it go on after a mend: what passed isn't run again. After a failure nothing more begins. `pnpm check` waits its turn by itself (1374), so no other limit is used. `plan` as the runner's argument prints the order and runs nothing |
| `runs/once-list.mjs <worktree> <out folder> <list>` | New: runs each line "package file" by `pnpm -w once`, lowest first, and stops at a failure; what passed isn't run again. `goon.sh <worktree> <unit> <list>` lets it go on after a mend; `failed.sh <unit>` prints the heart of each failure |
| `runs/watch.sh <unit>` | Ends when that list has ended or stopped, and prints how. Start it in the background |
| `runs/save.sh`, `runs/saveloop.sh`, `runs/push.sh` | `save.sh` pushes the scratch to your branch, of `units/` the `.md` files and little else. `saveloop.sh` runs it every 20 minutes, and `push.sh` with it: start it with `setsid`, again after each restart of the container. `push.sh` pushes your branches' commits that GitHub lacks, but none with an open pull request |
| `runs/merge26.sh <pr> [<ids>]` | Merges by the rule of item 1005, and closes the notices named. Run it in the background; it ends with `MERGED`, `CONFLICT`, `CLOSED` or `CI FAILED`. Of a merge that the permission check refuses, tell Arch |
| `runs/after.sh <pr waited for> <pr> [<ids>]` | Waits until the first is merged, then runs `merge26.sh` for the second |
| `runs/words-all.mjs <worktree>`, `runs/due.mjs <worktree> <out.json>` | Every barred word at once; what each package's suite rests on (now by the worktree's own tool): compare two worktrees, and spare what is due for no changed behavior |
| `runs/cifail.sh <pr>`; `runs/tree.sh <branch without claude/>` | What failed in `ci`; makes a worktree at `/home/user/<name>`, with its packages |
| Bob's private pages | Arch's to make and update: [`port-state-notes.md`](port-state-notes.md) |
| Arch, the discussion session | It numbers decisions, folds, and orders the merges: ask it for a number for each merge with code, and send one line at each merge with the entries to fold and the count of avoidable test runs. [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md) says who hands over to whom |
