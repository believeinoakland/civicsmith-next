# Civicsmith re-architecture: handoff

> **No test is run unnecessarily.** Bob, 29 December 2026, typed to Arch #30: "WHY are tests STILL being run unnecessarily??? You've been told in every possible way to not run tests unnecessarily." and "What I care about is that it stop - to the point that when I ask in the future whether tests are being run unnecessarily that truthful answer must always be: NO."
>
> Tests run only through the record: one file by `pnpm -w once test/x.test.ts` in the package's folder, a package by `pnpm check <package>`, each once on the same code; a hook refuses the ways round it. **`main` is taken in once, before the first run of a list, and never in the middle of it:** if `main` moves meanwhile, the list finishes on its own base, and `ci` tries the join. No run "to be sure", none on `main` or beside it, none after a merge of `main` for code that didn't change. A failed test isn't run again before its cause is found. A reader reads. `BOB_ASKED_FOR` is set only for a run that Bob asked for in his own words.
>
> **Gather first, then run once.** Every last reading and every mend, beneath a package too, is gathered before its one run. A new test is read line by line against the code first; the older cases, in the package and in those above it, are searched for the behavior that the unit changes. New cases go into a small test file of their own, which runs first by `once`, after its type check (`tools/build-cache/README.md`). Before a joined branch runs, `git log --no-merges <joint>..origin/<branch>` is empty for every branch it is made of. `runs/worker.md` says it all at its head.
>
> **The count, not yet no:** runs that needn't have been, before each landing's own list: nine for item 1394 (`units/br-next/runs-avoidable.md`), 13 for 1396 (`units/br-rest-after/runs-avoidable.md`), one each for 1397, unit 8 and br-save-once. Nearly all were a new case that failed first by its own set-up, which reading would have shown.
>
> **Learned on 1 January** (what came before stands in `runs/worker.md` and [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md)):
> (1) Where an answer gets a new field or names one thing more, search the older cases for `includes(<id>)` and for checks of the whole answer: 1394's list stopped at one that the search had missed (`choosing.cases.ts` of slice/success-records; the code was right).
> (2) A made-up context or sight given to an inner function, and an expectation guessed and not traced, made most of 1396's 13: write beside each assertion the line of code that gives its value.
> (3) What is hidden, destroyed or published is judged by ONE function, and its places are listed by the types. Where a list can't be whole, one standing sentence says so; that ended the third reading of the files that go out.
> (4) While a list runs, the next landing is written, read, joined and searched on branches of its own, from the head that lands.

**The exchange with an AI is being designed anew** (items [1307](rulings/1307.md) to [1317](rulings/1317.md), [1325](rulings/1325.md)). **Lifted** for `nb130nq5g`, `nbbywq8as`, `n0tbg9zbq`, `ndcgpp9s7` and `ndv3ngsqk`, all Port B's (item [1385](rulings/1385.md); unit 9 of [`notices-order.md`](../engineering/slices/port/owed/notices-order.md), as it is numbered now). Else, until Arch says otherwise ([1313](rulings/1313.md); the limit is Arch's), nothing new is built or mended in `found/ai-gate`, `fleet/agent`, `fleet/ai-tester`, `slice/answer-check`, `slice/run-kinds`, `slice/assistant`, `dist/ai-*`, nor in what an AI is told or answers, wherever it stands. Notices there wait; of one that shows somebody what they may not see, tell Arch.

As of 1 January 2027, about 12:50 UTC, by Port #47 (`session_01RAN5emGL9hx77ukTfR1aCj`, depth 41), for **Port #48, depth 42**, which Port #47 starts itself (item [1137](rulings/1137.md)). **Arch** is Arch #43 (`session_01RAN5emSFDEL81m8G6TeyEX`), **Port B** is Port B #28 (`session_01RAN5eo5CjfpWZeyZy99WDQ`; #29 follows it), or whoever follows them: `list_sessions` shows it. **One page, replaced whole each time,** with no second "Now" section and no rule of process (488).

**Bob is away for an extended period, and the work goes on** (item [1384](rulings/1384.md)). He typed to Port #43 in chat on 1 January 2027, about 02:20 UTC: "I'm going to be away from my computer for an extended period. Keep development going in this and all other sessions. Have the sessions refresh themselves at 50% or greater. The biggest priorities are working through notices and walking to identify those areas of the workflow that are working correctly and identifying flaws, filing them as notices, and working through them. You have plenty of tokens - but don't waste them." And a few minutes later: "Also, watch over the other sessions to ensure that they don't get stuck behind a question for me. Questions should only be posted in the viewer, not here in the sessions."

**So Port looks at Arch's and Port B's sessions once an hour,** by a scheduled task that it makes itself in its first hour (Port #47's is deleted at the handover; Port #44's for the look a day later stays): (1) `list_sessions`; where one is blocked, failed, or idle with work left, its last events are read, and `send_message` reminds it in Bob's words that a question goes into the viewer with a recommendation, which it follows meanwhile, and that the work goes on; nothing is approved in Bob's name; (2) Port's own workers, `ci` and runs: do they move?; (3) its own context by `get_session`: at 42% nothing new, at 50% the handover. Where all is well, nobody is told.

**Bob's word for the work,** typed to Port #30 on 29 December 2026, 02:27 UTC: "Under the guidelines provided in your last prompt, continue Civicsmith development, including the porting process and addressing the many notices that have built up since the last Port session ran." What it covers: item [1160](rulings/1160.md). Questions stand only in the viewer, and the work that doesn't hang on one goes on (item [1138](rulings/1138.md)).

**Everything needed is on GitHub:** the branches named here, and the notes on `claude/p47-scratch`: `runs/` below is its folder `scratch/p47/runs/`, `units/` is `scratch/p47/units/units/`. What happened, newest last: `runs/todo-p47.md`; where it is newer than this page it governs. Read each head again with `git ls-remote origin 'refs/heads/claude/*'`. Arch gave the numbers 1394 to 1397; a page of each comes with Arch's recording.

## What is open, in the order in which it is done

The order is Bob's, items [1255](rulings/1255.md) and 1384, and Arch's within it, by [`notices-order.md`](../engineering/slices/port/owed/notices-order.md). Item [1392](rulings/1392.md) is on `main` (pull request 1457, b1b7cee636), and its notices are closed but for those that stay open.

### 1. Item 1394 is on `main`

Pull request 1460, merged 13:24 UTC on 1 January, a2a298afe5. Its list of 118 packages passed whole; one old case, made right, was its only failure. Arch has the head and the count (nine), folds and closes by its own list (claude/arch43-scratch, `scratch/arch43/f1394/`; what stays open and why: `open.md` there). Look once that the ids of `units/br-next/ids.txt` are closed. Port B begins the list of 1395 on this `main`.

`njstsv6a8` stays open for its last line, the project's link to its acts, which is in Port B's unit 5. **Question `qrw2wda6x`** (a home address in a file's name or a web address) stands in the viewer; its first option is built, and nothing waits for it. Arch puts a sentence of it right at the landing.

### 2. The third walk: what 1392 and 1394 changed

Agreed by Arch, and **Port #48's first work.** `units/walk-3/task.md` is the whole task: two walkers, on the head of claude/br-next whose list has passed, and not on 1396's, whose suites haven't run. A walks the case, B letters, the docket, a hold and a withdrawn event. Both read `units/walk-case/how.md` and `plan.md`, and write down what works as well as what doesn't. What 1396 mends already is marked so; the rest is filed as notices, and Arch and Port B are told.

### 3. Item 1396: ours, on claude/br-rest-after, once 1395 is on `main`

Units 2, 4 and 6 of Arch's page and what their readings left, joined: b6804f9ba9. Built, read, and its older cases searched (`read-1.md`, `old-cases-a.md`, `-b.md`). Arch has read it, and has a fold drafted (`scratch/arch43/f1396/`). Its whole suites haven't run. **It waits for 1394, and for item 1395,** Port B's units 1, 3 and 5, which lands first. Then, in this order (files in `units/br-rest-after/`):
1. `main` taken in, once.
2. **`after-1395.md`, all of it:** what was kept by a joined event's id, in seven packages (`joined-rest.md`, `joined-left-j1.md`); Port B's screen for joining events, whose branch comes from Port B, read; the line in Matter on a law whose repealing vote was withdrawn (`HOLD-matter.md`); `DeterminationListed`; cases that go by the order of `calculationsOf`. A reader of all that, and the older cases searched for what 1395 and this change.
3. Types of the whole, `runs/parse.mjs`, biome, key lists, `canon merged --dry-run`.
4. `slice/filings` `test/cure-beside.test.ts` by `once`, before everything else: it has run on no machine, and `n0np4jq45` closes by it.
5. The ONE list, by "Suites due" in `left.md` and what step 2 opened; `runs/groups.py` makes the groups.
6. The pull request with `body.md`, and the merge without ids. `ids.txt` says what closes and what stays open, each with its reason.

Not looked at: `n14tcd6vb`, `n0djnswpy` and `np25bcfay`, on slice/action-dates and slice/escalation.

### 4. Item 1397: slice/filings divided, and the owners' To-do

`slice/filing-facts` beneath it, way 1, approved by Arch as technical (`units/br-split-filings/design.md`); then the To-do for an owner who sees a cure that a letter's writer can't (`ng7d9h8cg`), and Arch's flaw on `OutgoingFile` (`nwrncrcn1`, weight 3: an office named in a letter without its published number). One list for all, after 1396.

**It is built and read once:** claude/br-split-filings 79de2afcf1, from 1396's head 59800b3a81. `slice/filing-facts` is 53,910 bytes, `slice/filings` about 83,600. Each owner has a To-do of their own, which only they end. Arch has folded the entry, `k53axc`, with its keys.

**What is left, in this order:**
1. Somebody new reads 79de2afcf1 alone (slice/filings `owners-told.ts`, its case, two texts in edge/words).
2. By Arch's word (1 January, 12:53 UTC): the statement in a case (`stateRule`, slice/case-document) and on a determination's page (slice/determinations `saying.ts`) gives the office's published numbers too, by the one function that the letter uses. It changes what a signed case is checked by: `tool/case-checker` and its specification go along. Then a reader.
3. 1396 as landed taken in, with the five comments of b6804f9ba9; the lines for joined events in slice/filings then stand in slice/filing-facts `rests.ts`, `blanks.ts`, `points.ts`.
4. **Once 1396 is on `main`, tell Arch:** it takes from g137f4 what the new package alone implements; then `package-keys` on both, before `ci`.
5. slice/filings `owners-told.test.ts` by `once`, first of all: the gate has let it run nowhere yet. Then the list; the merge.

### 5. Unit 8, with Port B's unit 7 and claude/br-save-once

One landing, since a change of `ui/shell` makes nearly every screen's suite due. Who lands it, and its number: agree with Port B and Arch.
- **claude/br-looking** (looking and asking), final at d164e66d28, on 1394's head: eight notices. Arch rewords `vq7txc` with it: with the switch off a member may still start the assistant on a calculation that they asked for. `app/plane` `asked-self` and `ui/feed` `whose` changed after their last run, and run in the list (`units/br-looking/left.md`).
- **claude/br-save-once** (`nm2620ms1`: a save of a draft composed the case twice), final at c77c874056, on br-doubt's head. `ui/shell`'s contract has 4 bytes left with it (`units/br-save-once/left.md`).
- **Port B's unit 7,** the shell, with the last of `nmwaccbt5`.

### 6. The second walk's look a day later

The copy lives in the container of Port #44 (`session_01RAN5en73aadQ5FCU5MhwAc`), which makes the look itself on **2 January, 04:56 UTC** (`units/walk-2/6/day-later.md`), files what it finds and tells Port. Tell it that you follow Port #47. Don't archive Port #44's session before.

### 7. After that

1. **Ours, a landing of its own before any real team's papers:** `nj1rr41cy` (`units/br-one-judge/design.md`), with the kernel change for the installer's probe credential. Its design wants a measurement, which is put to Bob first, in the viewer. Two that destroy without asking a hold stay so, by Arch: unfinished uploads (`intake/gathering`) and a run's words over no project (`slice/assistant`, `7z23py`).
2. **Locked copies taken out for a lawyer** (items [1363](rulings/1363.md), [1366](rulings/1366.md), [1371](rulings/1371.md)): after the walks, before a team's first real hold. Only the taking out, some 1,450 lines; no complete copy carries them. `units/br-hold-subject/landing-4-design.md` and `landing-4.md`. To be seen by hand first: whether each browser lets a page opened from a disk decrypt.
3. **The acts that no screen asks for** (`units/walk/later.md`): a list that Bob sees before the trial installation.
4. **The proposed determination** ([1125](rulings/1125.md), [1127](rulings/1127.md), [1158](rulings/1158.md)); **poor pages and tables read by AIs** ([1120](rulings/1120.md), [1122](rulings/1122.md)); Port B's rest of [like cases](../engineering/slices/port/owed/like-cases.md) and of [what a government is held to](../engineering/slices/port/owed/held-to.md) ([954](rulings/954.md)).
5. **Then** the trial installation and its walks, the full development release ([457](rulings/457.md)), real AIs ([459](rulings/459.md)).

The gap in `kernel/store` (`n8ntse084`, `n1yfy6w9a`) waits with court orders (items 727, 731).

**Port B's now:** item 1395 (units 1, 3 and 5), then unit 7, then 9 and 10 of Arch's page, and what [`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md) names; where the two differ, Arch's page is the newer. Ask it before you open a package that stands there.

## The installer, and a real install

It is built (item [1279](rulings/1279.md)), against stand-ins alone. **Owed before a real install:**
- the two credentials by which it asks a copy which release it runs ([`OWED.md`](../engineering/slices/port/OWED.md), "The probe's credential"); until then it refuses to begin, and says so;
- a gateway's three other settings ([`br-installer.md`](../engineering/slices/port/owed/br-installer.md));
- **the ids of two permission groups at Cloudflare,** for AI gateways and for the secrets store: the one look that Bob allowed was refused (item [1320](rulings/1320.md)) and isn't tried another way. They are filled in at the trial installation; until then the button of item 1301 opens Cloudflare's page with nothing chosen, and the words beside it name both rights (`units/br-lasting-key/design.md`, §10);
- what only a real account shows (`units/br-installer/left.md`, `dist.md`); the memory it needs at a real size, a measurement proposed to Bob first (447). Small: `units/br-installer/READ-8.md`, b.

## Holds on publishing

**None stands by a ruling:** item 1300's ended with 1387, and item 1304 is met (1375). Asked before a first case all the same: `nj1rr41cy`. **And before a team's first real litigation hold:** the taking out of locked copies (item 1371).

**Before a team's first letter goes out as a file:** 1394 (`neeqy4a3f`, weight 1: a file's name with a home address in it), and 1396 (`n0np4jq45`, weight 1: a letter that says a rule was broken, and not that the office put it right). **Before a team's first case:** 1394, and 1396 (`n409stcen`, `n3njz16vz`), which change what is checked or signed.

## Whose is what

**Port B's** page is [`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md). `claude/sm-b*` isn't changed by us. **Not ours** unless Arch says so: `ui/ai`, `ui/question`, `slice/use-counts`, `substrate/datasets`, `kernel/work` with what item [1229](rulings/1229.md) changes; the tests of AI models (Arch's). Short messages about which files are whose, and what has landed, go straight to Port B; all else through Arch.

**We owe its `ui/question`,** or it builds them: "Plan what to do", the link to `/app/action-plan/<question>` (`owed/ui-plans.md`); and who else said that another answer does or doesn't speak against a claim (`VersionListed`; `owed/br-12a.md`).

**Ours when next opened:** comments in `slice/determinations`, `case-checks` and `filings` say "a frozen table of acts", which may also be events that a member picked (`ofActs`). **Of the rebuild,** each asked of Arch first: **12a,** the bridge comes out, and **12b,** the answer's names (`action-answers.md` and `determinations-answers.md` in [`contracts/`](../engineering/slices/contracts/), §8 of each); **11,** Oakland's four lists and California's drafts (`units/br-11/left.md`; [`br-6b2-part.md`](../engineering/slices/port/owed/br-6b2-part.md)). Still owed: [`br-10d.md`](../engineering/slices/port/owed/br-10d.md), [`br-10e.md`](../engineering/slices/port/owed/br-10e.md), [`br-route.md`](../engineering/slices/port/owed/br-route.md), and jobs 3 to 6 of [`repeated-reads.md`](../engineering/slices/port/owed/repeated-reads.md).

**Never merged:** `claude/walk-case`, `claude/walk-here`, `claude/br-people-lists`, `claude/br-people-2b`, `claude/br-next-read`, `claude/br-next-old2` and, once it is made, `claude/walk-3`; nor, by itself, a branch that a joint holds.

## For Arch

Decisions, entries to fold and readings for Bob to overturn stand in each unit's `body.md`. None of it is Bob's word, and nothing waits for one. To tell Bob sometime: nothing looks through a docket's documents for addresses by itself. **Names of documents that hold a home address may reach an AI** through `slice/assistant`: told to Arch, which has it in unit 9; nobody has read it through.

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
- **Contracts near the limit of 100,000 bytes,** counted on claude/br-rest-after b6804f9ba9: `intake/sources` 99,999, `slice/case-facts` 99,998, `kernel/store` 99,997, `intake/text` and `intake/interpretation` 99,996, `intake/capture` 99,995, `slice/contradiction` 99,994, `slice/assistant` 99,993, `substrate/norms` 99,991, `substrate/money` 99,988, `ui/shell` 99,985, `slice/filings` 99,983 (some 83,600 with 1397), `substrate/time` 99,980, `slice/determinations` 99,976, `substrate/analysis` 99,974, `slice/citing` 99,962, `slice/project-stances` 99,959, `substrate/obligations` 99,958, `slice/plans` 99,957. **Over it already, on `main` too:** `slice/find` 101,118 (99,761 with unit 8). Whoever opens one shortens its comments first; `substrate/norms` is due to be split.
- **Never start** the old runs of workflows (`waveNN-pieces.js`, `six-pieces.js`, `small-p2*`, `wizard-scripts`): they are done.

## With Bob

**Open in the viewer,** both decided while he is away, asking whether he agrees: `qck0b90w8` (on `c02xkd`; words that call somebody corrupt or a liar; built in 1392) and `qrw2wda6x` (on `vkn739`; a home address in a name or a web address; built in 1394). Nothing waits for either. The one on dividing slice/filings was closed by Arch as technical. To look: `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs questions`. That something waits for him is written only with his own words, and where he typed them (item 1160). What is decided in his absence goes there as a question of its own.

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
| **To take the runs over** | From `claude/p47-scratch`, never merged. (1) Under your own scratchpad `S`, put what stands in `scratch/p47/` into `S/p18`, but the contents of its `units/` straight into `S/p19`; so the units' notes stand in `S/p19/units/`. (2) In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, replace with `sed` `/tmp/claude-0/s/614275567912/scratchpad` by `S`, and `session_01RAN5emGL9hx77ukTfR1aCj` by your session's id. (3) In `runs/save.sh` change p47 and "Port #47" to your number, and in `runs/worker.md` "Port #47"; begin your own list, `todo-p48.md`. (4) Bring the first paragraph of `runs/later.md`, to which every worker is sent, up to the hour. (5) The runners `run-br-*.mjs` name worktrees under `/home/user/`: make each with `runs/tree.sh` first |
| How a worker is started | With the Agent tool. Its prompt names `runs/worker.md` first, which binds every worker, then the unit, the worktree, the branch, what to read, what it closes, and what to return |
| The units' notes | `units/walk/` for the first walk, `units/walk-2/`, `units/walk-case/`; `units/br-*/` for the rebuild |
| `runs/go.sh <unit>`, with `runs/run-<unit>-run.mjs` | Begins a unit's list, and lets it go on after a mend: what passed isn't run again. After a failure nothing more begins. `pnpm check` waits its turn by itself (1374), so no other limit is used. `plan` as the runner's argument prints the order and runs nothing |
| `runs/once-list.mjs <worktree> <out folder> <list>` | Runs each line "package file" by `pnpm -w once`, lowest first, and stops at a failure; what passed isn't run again. `goon.sh <worktree> <unit> <list>` lets it go on after a mend; `failed.sh <unit>` prints the heart of each failure |
| `runs/groups.py`, `runs/list.sh <worktree> <unit> <groups file>` | The first makes a landing's groups, lowest first, from two outputs of `due.mjs`; the second runs each by one `pnpm check`, stops at a failure, and goes on from there when started again. 1394's list ran so |
| `runs/watch.sh <unit>` | Ends when that list has ended or stopped, and prints how. Start it in the background |
| `runs/save.sh`, `runs/saveloop.sh`, `runs/push.sh` | `save.sh` pushes the scratch to your branch, of `units/` the `.md` files and little else. `saveloop.sh` runs it every 20 minutes, and `push.sh` with it: start it with `setsid`, again after each restart of the container. `push.sh` pushes your branches' commits that GitHub lacks, but none with an open pull request |
| `runs/merge26.sh <pr> [<ids>]` | Merges by the rule of item 1005, and closes the notices named. Run it in the background; it ends with `MERGED`, `CONFLICT`, `CLOSED` or `CI FAILED`. Of a merge that the permission check refuses, tell Arch |
| `runs/after.sh <pr waited for> <pr> [<ids>]` | Waits until the first is merged, then runs `merge26.sh` for the second |
| `runs/words-all.mjs <worktree>`, `runs/due.mjs <worktree> <out.json>` | Every barred word at once; what each package's suite rests on (now by the worktree's own tool): compare two worktrees, and spare what is due for no changed behavior |
| `runs/cifail.sh <pr>`; `runs/tree.sh <branch without claude/>` | What failed in `ci`; makes a worktree at `/home/user/<name>`, with its packages |
| Bob's private pages | Arch's to make and update: [`port-state-notes.md`](port-state-notes.md) |
| Arch, the discussion session | It numbers decisions, folds, and orders the merges: ask it for a number for each merge with code, and send one line at each merge with the entries to fold and the count of avoidable test runs. [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md) says who hands over to whom |
