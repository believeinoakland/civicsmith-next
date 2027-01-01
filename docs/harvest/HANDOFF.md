# Civicsmith re-architecture: handoff

> **No test is run unnecessarily.** Bob, 29 December 2026, typed to Arch #30: "WHY are tests STILL being run unnecessarily??? You've been told in every possible way to not run tests unnecessarily." and "What I care about is that it stop - to the point that when I ask in the future whether tests are being run unnecessarily that truthful answer must always be: NO."
>
> Tests run only through the record: one file by `pnpm -w once test/x.test.ts` in the package's folder, a package by `pnpm check <package>`, each once on the same code; a hook refuses the ways round it. **`main` is taken in once, before the first run of a list, and never in the middle of it:** if `main` moves meanwhile, the list finishes on its own base, and `ci` tries the join. No run "to be sure", none on `main` or beside it, none after a merge of `main` for code that didn't change. A failed test isn't run again before its cause is found. A reader reads. `BOB_ASKED_FOR` is set only for a run that Bob asked for in his own words.
>
> **Gather first, then run once.** Every last reading and every mend, beneath a package too, is gathered before its one run. A new test is read line by line against the code first; the older cases, in the package and in those above it, are searched for the behavior that the unit changes. New cases go into a small test file of their own, which runs first by `once`, after its type check (`tools/build-cache/README.md`). Before a joined branch runs, `git log --no-merges <joint>..origin/<branch>` is empty for every branch it is made of. `runs/worker.md` says it all at its head.
>
> **The count, not yet no:** runs that needn't have been, before each landing's own list: 13 for item 1392 (7 ours, 6 Port B's), nine so far for item 1394, by unit in `units/br-next/runs-avoidable.md`. Nearly all were a new case that failed first by its own set-up, which reading would have shown.
>
> **Learned on 1 January** (more in `runs/worker.md`): (1) Whoever writes a new test file runs it alone, once, as soon as its reading is done and nothing beneath it is open (Arch). A joint names its settled base once, and each branch takes it in once. (2) Before `ci`, the three lists of [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md) ("Lists in other packages"); a push cuts a running `ci` off, so a mend waits for its last share. (3) What a question gives as Bob's word is looked up first, in the ruling itself. (4) "Who learns what they may not?" is read with a table drawn first, each place against each kind of reader, and the last reader makes their own list of the places.
>
> **Learned on 1 January by Port #46:** (1) "What is destroyed?" (br-hold-follows) and "what is published?" (br-name-free) were read four and five times, and nearly each reading found a fault that weighs, until ONE function judged each (`wayOfText`, `contactsInName`) and the places were listed by the TYPES, field by field, and not by search words. Begin with both.
> (2) The older cases are searched against the joined head before the list begins, by reading, cut between two or three workers; Port B's at 1392 found seven sure failures.
> (3) A new case of a worker's fails first by its own set-up: a made-up value, a helper, a world that lacks a slot. That is what is held against the code before its first run.

**The exchange with an AI is being designed anew** (items [1307](rulings/1307.md) to [1317](rulings/1317.md), [1325](rulings/1325.md)). **Lifted** for units 1 and 8 of [`notices-order.md`](../engineering/slices/port/owed/notices-order.md) and for `ndv3ngsqk`, all Port B's (item [1385](rulings/1385.md)). Else, until Arch says otherwise ([1313](rulings/1313.md); the limit is Arch's), nothing new is built or mended in `found/ai-gate`, `fleet/agent`, `fleet/ai-tester`, `slice/answer-check`, `slice/run-kinds`, `slice/assistant`, `dist/ai-*`, nor in what an AI is told or answers, wherever it stands. Notices there wait; of one that shows somebody what they may not see, tell Arch.

As of 1 January 2027, about 10:20 UTC, by Port #46 (`session_01RAN5enzFLDWApRuzfdR23i`, depth 40), for **Port #47, depth 41**, which Port #46 starts itself (item [1137](rulings/1137.md)). **Arch** is Arch #43 (`session_01RAN5emSFDEL81m8G6TeyEX`), **Port B** is Port B #27 (`session_01RAN5embNdUJ4JMqDXWzwhN`), or whoever follows them: `list_sessions` shows it. **One page, replaced whole each time,** with no second "Now" section and no rule of process (488).

**Bob is away for an extended period, and the work goes on** (item [1384](rulings/1384.md)). He typed to Port #43 in chat on 1 January 2027, about 02:20 UTC: "I'm going to be away from my computer for an extended period. Keep development going in this and all other sessions. Have the sessions refresh themselves at 50% or greater. The biggest priorities are working through notices and walking to identify those areas of the workflow that are working correctly and identifying flaws, filing them as notices, and working through them. You have plenty of tokens - but don't waste them." And a few minutes later: "Also, watch over the other sessions to ensure that they don't get stuck behind a question for me. Questions should only be posted in the viewer, not here in the sessions."

**So Port looks at Arch's and Port B's sessions once an hour,** by a scheduled task that it makes itself in its first hour (Port #46's is deleted at the handover; Port #44's for the look a day later stays): (1) `list_sessions`; where one is blocked, failed, or idle with work left, its last events are read, and `send_message` reminds it in Bob's words that a question goes into the viewer with a recommendation, which it follows meanwhile, and that the work goes on; nothing is approved in Bob's name; (2) Port's own workers, `ci` and runs: do they move?; (3) its own context by `get_session`: at 42% nothing new, at 50% the handover. Where all is well, nobody is told.

**Bob's word for the work,** typed to Port #30 on 29 December 2026, 02:27 UTC: "Under the guidelines provided in your last prompt, continue Civicsmith development, including the porting process and addressing the many notices that have built up since the last Port session ran." What it covers: item [1160](rulings/1160.md). Questions stand only in the viewer, and the work that doesn't hang on one goes on (item [1138](rulings/1138.md)).

**Everything needed is on GitHub:** the branches named here, and the notes on `claude/p46-scratch`: `runs/` below is its folder `scratch/p46/runs/`, `units/` is `scratch/p46/units/units/`. What happened, newest last: `runs/todo-p46.md`; where it is newer than this page it governs. Read each head again with `git ls-remote origin 'refs/heads/claude/*'`. Arch gave the numbers 1392 and 1394; a page of each comes with Arch's recording.

## What is open, in the order in which it is done

The order is Bob's, items [1255](rulings/1255.md) and 1384, and Arch's within it.

### 1. Item 1392: Port B lands it

<!-- STATE-1392 -->
**Port B #27 lands it, in one with its own half:** the head is 12f2b20162 on claude/sm-b27-old-rest, with our six branches (claude/br-1392), claude/br-file-names (`nc0e1h7t1`) and the cure in it. Nothing more comes in. Its one list of suites runs in Port B's container; it opens the pull request, with our `units/br-1392/body.md` in the text. What fails in a package of ours we mend by its cause, on Port B's word. `v0sc9r`'s new title is folded already.

**After the merge:** Arch folds, and closes the notices by its own list, which holds all 27 of ours (`units/br-1392/ids.txt`, "close whole"). Look that they are closed; what isn't, we close.

**These stay open:**
- until item 1394: `n7eg2jjah`, `n8kzxc041`, `nafw5bzyr`, `nw0abr6yk`, `n9apz4ndn`, `nt7b9fd44`, and what else section 2 closes;
- beyond it, since parts remain: `n5q042jw6`, `ncxmcpcwh`, `n4v5zecds`, `n9kwmdb60`, `n3njz16vz`, `nm8gz75pf`, `neb56w8ns`, `n6ba6t6mm`, `npeghwa7q`, `nak7qjn3r`, `njz8zvetm`, `njstsv6a8`.

`ids.txt` still names three as open that Arch's list closes, having held them against the code: `nx139b0s0`, `ngzzwgsts` and `n8dcah9sm` (Port B's half), and so `ndepy6ha9`.

### 2. Item 1394: ours, joined on claude/br-next, and its list is run here

<!-- STATE-1394 -->
**The head is df7a52afed,** on 12f2b20162, with `main` 2379d2d676 in it. All units are in: br-case-links, br-cure-why, br-handed-day, br-owners-told, br-signed, br-judging, br-hold-follows, br-doubt, br-name-free, and Port B's claude/sm-b27-typed-told, -unpaid and -removed. No suite has run on it. **We run its ONE list, in Port's own container, once 1392 is on `main` and `main` is taken in,** and we open the pull request and land it; Port B runs nothing of it.

**What is read:** every unit, to its last reading; the join at 51f0f83f1c (`read-join.md`: nothing weighs). **What isn't yet, by what this page's writer could see:** the last three commits, 26b720400e (`movedSince`) and Arch's three mends, 02ae3a986c and df7a52afed: somebody new reads them as code. **Older cases:** searched, and no sure failure found (`old-cases-1.md`, `old-cases-3.md`), but for `slice/filings`, `ui/action`, `slice/case-document`, `slice/case-judging` and `tool/case-checker`, and for whoever uses `wentWhileHeld`, `wayOfText`, `originTold` and `contactsInName`: that search runs on claude/br-next-old2, and its end stands in `runs/todo-p46.md`.

**Then, in this order** (the files are in `units/br-next/`):
1. 1392 on `main`, and `main` taken in, once. Types of the whole repository, `runs/parse.mjs`, biome, key lists. `canon merged --dry-run` ran at df7a52afed, and no contract notice would be raised: again only where a contract has changed since.
2. The list by `suites.md`, lowest first, `slice/filings` and `ui/action` last. Ask the record once: nearly everything above `kernel/store`, `kernel/work`, `kernel/passages` and `found/jurisdictions` is due. `dist/ai-list`, `dist/bundler` and `ui/shell` are left to `ci`. What passed by `once`: `join-lines.md` and each unit's `left.md`. In `slice/filings` read `sentences.cases.ts` and `figure-unfound.cases.ts` first, changed and not run (`units/br-doubt/left.md`).
3. The pull request, as item 1394, with `body.md`; `runs/merge26.sh` **without ids**; one line to Arch with the count of avoidable runs, and one to Port B with the screens (`ui/matter` `handed.ts` and `carrying.ts` among them).

**Arch's fold is drafted** on claude/arch43-scratch, `scratch/arch43/f1394/`, at 36bc297035. Tell Arch what changed since. It closes 30 notices, by its `close.txt`: the 29 of our `ids.txt`, and `nafw5bzyr`, whose other parts come with 1392 (`body.md` still has it among those that stay open). **`njstsv6a8` stays open** for its last line (Arch). What is met in part: `open.md` there.

**Question `qrw2wda6x`** (a home address in a file's name or a web address) stands in the viewer; its first option is built, and nothing waits for it. Arch puts a sentence of it right at the landing.

### 3. The landing after

**The order is Arch's:** `scratch/arch43/notices-order.md` on claude/arch43-scratch, which takes the place of [`notices-order.md`](../engineering/slices/port/owed/notices-order.md) on `main` with 1392's recording. It has a place for each open notice, those of the walks and of item 1387 among them (its group C: a comment, put right when its package is next opened). **After 1394 Port has its units 2** (what a case and its docket say in public), **4** (outcomes, letters, holds) **and 6** (files that go out, a document's page), built at the same time and landed together, after Port B's half (1, 3 and 5), whose `main` we take in before our list; then unit 8 with Port B's 7.

Of what was ours to follow up, by weight: `neb56w8ns` is in unit 6; `njz8zvetm` (its second report) and `n5m1n1cf0` in unit 2; `njstsv6a8`'s last line, the project's link to its acts, in Port B's unit 5, as part of `n4v5zecds`.

**What that page leaves out, or has as waiting:**
1. **claude/br-save-once** (`nm2620ms1`: a save of a draft composes the case twice): built, 8cbd98bb75, on br-doubt's head, and read by nobody but its writer (`units/br-save-once/left.md`). The save's own answer brings the check, so an owner's save composes the case once; what that saves isn't measured. `ui/shell`'s contract has 1 byte left there. It is to be read, and lands after 1394. It changes `ui/shell`, which makes nearly every screen's suite due: ask Arch whether it goes with units 2, 4 and 6 or with 7 and 8.
2. **claude/sm-b27-twice,** 90bee407a6 (joining and parting events on the screens), is what Port B brings: it isn't in 1394, waits for `nb2r7sehn`, and lands with its unit 3.
3. **`nak7qjn3r`, what is left of it:** what a case itself tells an owner who withdrew an event. Which papers count for a case then is Arch's to settle; ask it before unit 4. 1394 mends the look at a hidden paper, `movedSince`, which was its second report.
4. **A walk of what 1392 and 1394 change,** nearly every screen of a case: ask Arch when; only on a head whose suites have passed.
5. **No notice has it:** an owner who can't see an outcome of their edition keeps a To-do that no act ends (weight 2; `units/br-owners-told/left.md`).
6. **The gap in `kernel/store`** (`n8ntse084`, `n1yfy6w9a`) waits with court orders (items 727, 731).

### 4. The second walk's look a day later

The six stories are walked (`units/walk-2/summary.md`, `notices.md`). The copy lives in the container of Port #44 (`session_01RAN5en73aadQ5FCU5MhwAc`), which makes the look itself on **2 January, 04:56 UTC** (`units/walk-2/6/day-later.md`), files what it finds and tells Port. Tell it that you follow Port #46. Don't archive Port #44's session before.

### 5. After that

1. **Ours, a landing of its own before any real team's papers:** `nj1rr41cy` (`units/br-one-judge/design.md`), with the kernel change for the installer's probe credential. Its design wants a measurement, which is put to Bob first, in the viewer. Two that destroy without asking a hold stay so, by Arch: unfinished uploads (`intake/gathering`) and a run's words over no project (`slice/assistant`, `7z23py`).
2. **Locked copies taken out for a lawyer** (items [1363](rulings/1363.md), [1366](rulings/1366.md), [1371](rulings/1371.md)): after the walks, before a team's first real hold. Only the taking out, some 1,450 lines; no complete copy carries them. `units/br-hold-subject/landing-4-design.md` and `landing-4.md`. To be seen by hand first: whether each browser lets a page opened from a disk decrypt.
3. **The acts that no screen asks for** (`units/walk/later.md`): a list that Bob sees before the trial installation.
4. **The proposed determination** ([1125](rulings/1125.md), [1127](rulings/1127.md), [1158](rulings/1158.md)); **poor pages and tables read by AIs** ([1120](rulings/1120.md), [1122](rulings/1122.md)); Port B's rest of [like cases](../engineering/slices/port/owed/like-cases.md) and of [what a government is held to](../engineering/slices/port/owed/held-to.md) ([954](rulings/954.md)).
5. **Then** the trial installation and its walks, the full development release ([457](rulings/457.md)), real AIs ([459](rulings/459.md)).

**Port B's now:** the landing of 1392, then units 1, 3 and 5 of Arch's page, and what [`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md) names; where the two differ, Arch's page is the newer. Ask it before you open a package that stands there.

## The installer, and a real install

It is built (item [1279](rulings/1279.md)), against stand-ins alone. **Owed before a real install:**
- the two credentials by which it asks a copy which release it runs ([`OWED.md`](../engineering/slices/port/OWED.md), "The probe's credential"); until then it refuses to begin, and says so;
- a gateway's three other settings ([`br-installer.md`](../engineering/slices/port/owed/br-installer.md));
- **the ids of two permission groups at Cloudflare,** for AI gateways and for the secrets store: the one look that Bob allowed was refused (item [1320](rulings/1320.md)) and isn't tried another way. They are filled in at the trial installation; until then the button of item 1301 opens Cloudflare's page with nothing chosen, and the words beside it name both rights (`units/br-lasting-key/design.md`, §10);
- what only a real account shows (`units/br-installer/left.md`, `dist.md`); the memory it needs at a real size, a measurement proposed to Bob first (447). Small: `units/br-installer/READ-8.md`, b.

## Holds on publishing

**None stands by a ruling:** item 1300's ended with 1387, and item 1304 is met (1375). Asked before a first case all the same: `nj1rr41cy`. **And before a team's first real litigation hold:** the taking out of locked copies (item 1371).

**Before a team's first letter goes out as a file:** 1392 on `main` (`nc0e1h7t1`), and 1394 (`neeqy4a3f`, weight 1: a file's name with a home address in it). **Before a team's first case:** 1394, which changes what is signed and checked, and after it `n409stcen` and `n3njz16vz` (unit 2).

## Whose is what

**Port B's** page is [`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md). `claude/sm-b*` isn't changed by us. **Not ours** unless Arch says so: `ui/ai`, `ui/question`, `slice/use-counts`, `substrate/datasets`, `kernel/work` with what item [1229](rulings/1229.md) changes; the tests of AI models (Arch's). Short messages about which files are whose, and what has landed, go straight to Port B; all else through Arch.

**We owe its `ui/question`,** or it builds them: "Plan what to do", the link to `/app/action-plan/<question>` (`owed/ui-plans.md`); and who else said that another answer does or doesn't speak against a claim (`VersionListed`; `owed/br-12a.md`).

**Ours when next opened:** comments in `slice/determinations`, `case-checks` and `filings` say "a frozen table of acts", which may also be events that a member picked (`ofActs`). **Of the rebuild,** each asked of Arch first: **12a,** the bridge comes out, and **12b,** the answer's names (`action-answers.md` and `determinations-answers.md` in [`contracts/`](../engineering/slices/contracts/), §8 of each); **11,** Oakland's four lists and California's drafts (`units/br-11/left.md`; [`br-6b2-part.md`](../engineering/slices/port/owed/br-6b2-part.md)). Still owed: [`br-10d.md`](../engineering/slices/port/owed/br-10d.md), [`br-10e.md`](../engineering/slices/port/owed/br-10e.md), [`br-route.md`](../engineering/slices/port/owed/br-route.md), and jobs 3 to 6 of [`repeated-reads.md`](../engineering/slices/port/owed/repeated-reads.md).

**Never merged:** `claude/walk-case`, `claude/walk-here`, `claude/br-people-lists`, `claude/br-people-2b`, `claude/br-next-read` and `claude/br-next-old2`; nor, by itself, a branch that a joint holds.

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
- **Contracts near the limit of 100,000 bytes,** counted on claude/br-next df7a52afed: `intake/sources` 99,999, `kernel/store` 99,997, `slice/case-facts`, `intake/text` and `intake/interpretation` 99,996, `intake/capture` 99,995, `slice/contradiction` 99,994, `slice/assistant` 99,993, `substrate/norms` 99,991, `substrate/money` 99,988, `slice/filings` 99,987, `ui/shell` 99,985, `substrate/time` 99,980, `substrate/analysis` 99,974, `slice/citing` 99,962, `slice/project-stances` 99,959, `substrate/obligations` 99,958, `slice/plans` 99,957, `slice/determinations` 99,899. **Over it already, on `main` too:** `slice/find` 101,118. Whoever opens one shortens its comments first; `substrate/norms` is due to be split.
- **Never start** the old runs of workflows (`waveNN-pieces.js`, `six-pieces.js`, `small-p2*`, `wizard-scripts`): they are done.

## With Bob

**Open in the viewer,** both decided while he is away, asking whether he agrees: `qck0b90w8` (on `c02xkd`; words that call somebody corrupt or a liar; built in 1392) and `qrw2wda6x` (on `vkn739`; a home address in a name or a web address; built in 1394). Nothing waits for either. To look: `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs questions`. That something waits for him is written only with his own words, and where he typed them (item 1160). What is decided in his absence goes there as a question of its own.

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
| **To take the runs over** | From `claude/p46-scratch`, never merged. (1) Under your own scratchpad `S`, put what stands in `scratch/p46/` into `S/p18`, but the contents of its `units/` straight into `S/p19`; so the units' notes stand in `S/p19/units/`. (2) In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, replace with `sed` `/tmp/claude-0/s/762148080380/scratchpad` by `S`, and `session_01RAN5enzFLDWApRuzfdR23i` by your session's id. (3) In `runs/save.sh` change p46 and "Port #46" to your number, and in `runs/worker.md` "Port #46"; begin your own list, `todo-p47.md`. (4) Bring the first paragraph of `runs/later.md`, to which every worker is sent, up to the hour. (5) The runners `run-br-*.mjs` name worktrees under `/home/user/`: make each with `runs/tree.sh` first |
| How a worker is started | With the Agent tool. Its prompt names `runs/worker.md` first, which binds every worker, then the unit, the worktree, the branch, what to read, what it closes, and what to return |
| The units' notes | `units/walk/` for the first walk, `units/walk-2/`, `units/walk-case/`; `units/br-*/` for the rebuild |
| `runs/go.sh <unit>`, with `runs/run-<unit>-run.mjs` | Begins a unit's list, and lets it go on after a mend: what passed isn't run again. After a failure nothing more begins. `pnpm check` waits its turn by itself (1374), so no other limit is used. `plan` as the runner's argument prints the order and runs nothing |
| `runs/once-list.mjs <worktree> <out folder> <list>` | Runs each line "package file" by `pnpm -w once`, lowest first, and stops at a failure; what passed isn't run again. `goon.sh <worktree> <unit> <list>` lets it go on after a mend; `failed.sh <unit>` prints the heart of each failure |
| `runs/watch.sh <unit>` | Ends when that list has ended or stopped, and prints how. Start it in the background |
| `runs/save.sh`, `runs/saveloop.sh`, `runs/push.sh` | `save.sh` pushes the scratch to your branch, of `units/` the `.md` files and little else. `saveloop.sh` runs it every 20 minutes, and `push.sh` with it: start it with `setsid`, again after each restart of the container. `push.sh` pushes your branches' commits that GitHub lacks, but none with an open pull request |
| `runs/merge26.sh <pr> [<ids>]` | Merges by the rule of item 1005, and closes the notices named. Run it in the background; it ends with `MERGED`, `CONFLICT`, `CLOSED` or `CI FAILED`. Of a merge that the permission check refuses, tell Arch |
| `runs/after.sh <pr waited for> <pr> [<ids>]` | Waits until the first is merged, then runs `merge26.sh` for the second |
| `runs/words-all.mjs <worktree>`, `runs/due.mjs <worktree> <out.json>` | Every barred word at once; what each package's suite rests on (now by the worktree's own tool): compare two worktrees, and spare what is due for no changed behavior |
| `runs/cifail.sh <pr>`; `runs/tree.sh <branch without claude/>` | What failed in `ci`; makes a worktree at `/home/user/<name>`, with its packages |
| Bob's private pages | Arch's to make and update: [`port-state-notes.md`](port-state-notes.md) |
| Arch, the discussion session | It numbers decisions, folds, and orders the merges: ask it for a number for each merge with code, and send one line at each merge with the entries to fold and the count of avoidable test runs. [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md) says who hands over to whom |
