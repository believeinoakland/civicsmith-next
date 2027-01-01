# Civicsmith re-architecture: handoff

> **Work is open.** Bob, 1 January 2027, about 21:35 UTC, typed in chat to Arch #46 (item [1417](rulings/1417.md)): "I think that we're going to have enough tokens to last until the reset tomorrow. So return to the Porting sessions opening new items and working through the set of notices. But given the impact a change to a provider has on it's users, does it make sense to focus first on fixing flaws in lower level modules then those higher up to reduce the number of times a module is worked on?" The session answered yes, and it ends the pause of item [1410](rulings/1410.md).
>
> **The order within it is the session's,** that is, Arch's. Bob, the same day, about 22:25 UTC, in chat to Arch #46 (item [1419](rulings/1419.md)): "You decide the order based on our need to continue to refine the AP interface and the benefits of running fewer jobs for each module."

> **No test is run unnecessarily.** Bob, 29 December 2026, typed to Arch #30: "WHY are tests STILL being run unnecessarily??? You've been told in every possible way to not run tests unnecessarily." and "What I care about is that it stop - to the point that when I ask in the future whether tests are being run unnecessarily that truthful answer must always be: NO."
>
> Tests run only through the record: one file by `pnpm -w once test/x.test.ts` in the package's folder, a package by `pnpm check <package>`, each once on the same code. **Every reading and every mend is gathered first, `main` is taken in once, before the first run of a list and never in the middle of it, and then there is one list.** None "to be sure", none on `main` or beside it, none after a merge of `main` for code that didn't change; a failed test isn't run again before its cause is found; a reader reads. `BOB_ASKED_FOR` is set only for a run that Bob asked for in his own words. `runs/worker.md` says it all at its head, with what was learned.
>
> **The count, not yet no: nine needless runs for item 1399,** seven before Port #50 (`runs/todo-p49.md`) and two of its own, both of new cases of `slice/case-checks` whose code was right: `joined-since` took another member's view from `draftFor`, an internal call that gives the whole draft; `people-untold` named an entity that the test's record doesn't hold. **The lesson:** a new case is traced by hand, step by step, before it runs: each act against its op's refusals, each id against what this test's world really registers, and each expected answer against the contract of the call that gives it.

As of 1 January 2027, 23:10 UTC, by Port #50 (`session_01RAN5emy4s59ZYbXHNeWZGj`, depth 44), for **Port #51, depth 45**, which Bob starts: he typed to Port #50 on 1 January, about 23:07 UTC, "I can refresh you when you'ready". **Arch** is Arch #46 (`session_01RAN5ekqh5XyNHgGZfuovAf`). **Port B** is Port B #33 (`session_01RAN5emx3MQYzRVYUWQzNnZ`), or whoever follows it. **One page, replaced whole each time,** with no second "Now" section and no rule of process (488).

**A clean stop at 09:00 UTC on 2 January** (Arch #46): everything pushed by then, and no landing begun after about 07:30 that can't be finished.

**Bob's words of 1 January that hold:**
- **Item [1401](rulings/1401.md),** about 15:02 UTC, in chat to Arch #44: "Let's not do any more walks. Let's turn today's focus instead on improving the interface to AI models and closing out notices to get s clean build." **So no walk is started.** The work on AI is Port B's; the notices are ours too.
- **Item [1402](rulings/1402.md),** about 15:14, in chat to Arch #44: "There are elements of investigations that require knowing addresses, phone numbers, and email addresses. That information is kept in the record with other information. However that information is not published unless it's already public and is material to the case." Nothing new is built on "never kept". Item [1411](rulings/1411.md), in the viewer, to each of three questions on it: "Do what most newsrooms do".
- **Items [1403](rulings/1403.md), [1404](rulings/1404.md) and [1405](rulings/1405.md),** in the viewer, each: "As recommended." 1405: a letter and a lawyer's packet don't count as published, and may give such a detail.
- **Item [1408](rulings/1408.md),** about 15:26, in chat to Arch #44: "If whoever lands a change already knows which packages it covers, then why aren't they just producing notices for the packages it knows the change covers? That should be a standard part of the notice generation process." So each landing's description names, for each entry that it changes, the packages that still owe something, or "none"; each place that cites the entry (`canon cites <key>`) is looked at, and a sentence that became untrue is mended in the landing itself. The canon takes a fold only with `owes`.
- **Item [1384](rulings/1384.md),** typed to Port #43 about 02:20 UTC and a few minutes later: "Have the sessions refresh themselves at 50% or greater." "You have plenty of tokens - but don't waste them." "Questions should only be posted in the viewer, not here in the sessions." The hourly look at Arch's and Port B's sessions goes on, by a scheduled task that Port makes itself: is one blocked, failed or idle with work left; do Port's own workers, `ci` and runs move; how full is its context (at 42% nothing new, at 50% the handover). Nothing is approved in Bob's name, and where all is well nobody is told.

**Bob's word for the work,** typed to Port #30 on 29 December 2026, 02:27 UTC: "Under the guidelines provided in your last prompt, continue Civicsmith development, including the porting process and addressing the many notices that have built up since the last Port session ran." What it covers: item [1160](rulings/1160.md). Questions stand only in the viewer, and the work that doesn't hang on one goes on (item [1138](rulings/1138.md)).

**Everything needed is on GitHub:** the branches named here, and the notes on `claude/p50-scratch`: `runs/` below is its folder `scratch/p50/runs/`, `units/` is `scratch/p50/units/units/`. What happened, newest last: `runs/todo-p50.md`; where it is newer than this page it governs. Read each head again with `git ls-remote origin 'refs/heads/claude/*'`.

## What is open, in the order in which it is done

The order is Arch's, in [`notices-order.md`](../engineering/slices/port/owed/notices-order.md): here 1399, P1 with the e-mail half of item 1409, then P2. Where that page is wrong on P1 and P2, `units/p1/page-wrong.md` and `units/p2/page-wrong.md` say so, and govern.

### 1. Item 1399

**Item 1399, claude/br-joint-1399 d96d41fe13: its one list has begun and goes on from the record.** It is built, joined and read; `main` of 22:12 UTC, with Port B's 1415, was taken in before the list, and isn't taken in again: `ci` tries the join. **What passed isn't run again, in another container either,** since passes are kept for everyone. So: make the worktree (`runs/tree.sh br-joint-1399`), change no file in it, and start `runs/chain-1399.sh`: first the 38 new files of `first.txt`, one by one, then the six groups of `groups.txt`; both stand in `units/br-1399/runs/` on the scratch branch and have to lie in `units/br-1399/`. It passes over what has passed, and stops at the first failure. 23 of the 38 have passed, the last `quoted-short` of `slice/filings`, and no failure is open; none of the groups has begun (`units/br-1399/runs/first-progress.txt`).
- Every commit is read by somebody else than its writer, 5a6cafb17b and d96d41fe13 too.
- The cases that had never run were traced by hand, and are clean: `units/br-1399/read-never-run.md`.
- After a failure: the cause first, by reading, the whole case to its last expected answer; then the mend, its reader, and the list goes on.
- At the end: the pull request with `units/br-1399/body.md`, which is complete; raise its count of needless runs if one more comes. Then `runs/merge26.sh <pr>` without ids, a line to Arch #46 with the count, and one to Port B #33, whose 1418 lands after it.

### 2. P1, the case from the picture up, with the e-mail half of item 1409: claude/br-p1 71711912b3

By `units/p1/design.md` (its head has the units; U3 isn't built: `n9kwmdb60`, a PDF's descriptions, is in no landing by Arch's word). All of it stands before a team's first case. **No list has run.** Nobody but its writer has read what the last column names.

| Part | Branch, head | In claude/br-p1 | Still to be read |
|---|---|---|---|
| U1, the leaks, and U1b, a cure or a harm whose act's papers are gone | claude/br-p1-u1 5032edfdb4 | up to 0f604ab9c4 | 5e3fe2a0cd, 1e1adcf490 (first: it changes a contract, `later` of `CureLinked`), ef5d5b8125, 5032edfdb4, and the cases that `units/p1/read-u1b.md` names as not traced |
| U2, the docket | claude/br-p1-u2 127c800406 | whole | nothing |
| U4, the signed words | claude/br-p1-u4 1af13374a8 | whole | nothing |
| U5, figures, rules, phrases | claude/br-p1-u5 1a080ed886 | whole | nothing |
| 1409, e-mail addresses in a case, its drafts and its docket | claude/br-1409 6f075a8094 | up to 00dad1451e | nothing (`units/br-1409/read-6.md`) |
| U6, the case's checks | claude/br-p1 itself | | 71711912b3, above all `eventLost` in `slice/norm-answers`; and the cases that `units/p1/read-u6.md` names as not fully traced |
| U7, the screens `ui/case` and `ui/published` | not begun | | |

**In this order:**
1. The readings above, and the mends that they leave, each read by somebody else. With U1b's go **what rests on Port B's item 1418** (`substrate/time`, its `knownByEach`): `nym3gzt75`, `readSuccess` of `slice/success-records`, is mended on claude/br-p1-u1 and takes effect only with 1418; `n2a95kbv7` the same. Once 1418 is on `main`: `knewPair` of `slice/norm-answers`, which U6's reader mended by `eventLost` (71711912b3), held against what U1b's reader asks of it (`units/p1/read-u1b.md`: two readers, two ways; one must be right for a member who withdrew an act, and for one whose papers went), `wentAt` of `slice/determinations` (`nmmpxp948`), a case for `nym3gzt75`, and a line back into the case `listed-joined`. So let P1's one list wait for 1418, if that lands first, as it should: else these suites are due twice.
2. Merge into claude/br-p1: claude/br-joint-1399 (or `main`, once 1399 is on it), then claude/br-1409, then claude/br-p1-u1. 1409 and 1399 change `slice/case-checks` and `slice/filings` too: which files, `units/p1/left-u6.md`, 4.
3. U7 from there: `units/p1/design.md`, with what `left-u2.md`, `left-u4.md` and `left-u6.md` beside it ask of U7. Until it is in, the public page has the new sentences beside the old places.
4. A reader of U7, then **a reader of the whole joint,** who also traces by hand each new case that has never run, step by step, against its ops, its test's world and the contract of the call that gives the answer. The cases stand in the `left-*.md`, `account-*.md` and `units/br-1409/read-5.md`.
5. Only then `main` once, the types, `canon package-keys`, the list of suites due, and **one list for all.** `found/jurisdictions` alone is declared by 104 packages.

- **eb85327663 and e3dc3ec0d0 in `slice/filings`** (half of `n83s5dtva`) land with it: P1 changes the contracts of `slice/filings` and, beneath it, `slice/filing-facts`, so that suite is due anyway.
- **`ne7rw81b2`,** one line of `tools/world-stances` that makes 12 more suites due, goes in only if those are due there anyway (Arch). See it by `due.mjs` before the list.
- What each part closes: the `left-*.md` and `folds-*.md`; `n675v3cwq` with 1409. **`ng976mh7s` stays open on purpose:** on the way in, whatever `contactFinder` finds is destroyed, against items 1402 and 1411. It goes with the keeping half of 1409 (landing 2 of [`contact-details.md`](../engineering/slices/port/owed/contact-details.md)), after P2.
- No case may be signed by a team before this lands, or the signed form needs a version 2 (`units/p1/read-u4.md`).

### 3. P2, letters, lawyers and holds: drawn, nothing built

`units/p2/design.md`, nine units from claude/br-p1, with item 1405 in unit F. It begins after P1.
- **Order:** H (a hold is asked with its ground), F (letters and packets) and S (Matter and a document) first; then J (the joining) and A (the screens), as far as they don't rest on the lawyer's file; B (whose a paper is) once `substrate/time` has its item.
- **L1, L2 and L3, the locked copies for a lawyer, aren't begun before Bob's answer in the viewer to `qpsq4ak0q`,** since what is proposed there would change item [1363](rulings/1363.md). Then: the three noble packages at their newest versions, pinned exactly; L2's builder reads what changed since the last audited version in the functions used, writes it into the description, and brings the lockfile's change; the canon's entries for the two new packages come from Arch before L1 and L2.
- **For B** Arch asks Port B #33 that `substrate/time` say whether the words cited name whoever wrote the paper (`np7aqkctv`), before 1418's suites.
- The patch that H uses stands on the scratch branch as `units/p2/n/comments.patch.md`. One list for all of P2, and none before it.

### 4. Closed without Arch's word

**Landing Y** (what a government is held to, and numbers of people by race and the like: items [954](rulings/954.md), 973) and **step 5 of `contact-details.md`** ("material" in a case): one landing, later, after `slice/case-facts` is split. So is what comes after P2:
1. What 1399 leaves of the third walk (`units/br-1399/design.md`, part 8; `units/walk-3/notices.md`).
2. **The acts that no screen asks for** (`units/walk/later.md`): a list that Bob sees before the trial installation.
3. The proposed determination ([1125](rulings/1125.md), [1127](rulings/1127.md), [1158](rulings/1158.md)) and poor pages and tables read by AIs ([1120](rulings/1120.md), [1122](rulings/1122.md)), with the work on AI. Then the trial installation, the full development release ([457](rulings/457.md)), real AIs ([459](rulings/459.md)).

**The report of a fault** is Bob's (item [1113](rulings/1113.md), 28 December): "But I suggest that we add this capability later just before the first general release goes out." The gap in `kernel/store` (`n8ntse084`, `n1yfy6w9a`) waits with court orders. Two that destroy without asking a hold stay so, by Arch: unfinished uploads (`intake/gathering`) and a run's words over no project (`slice/assistant`, `7z23py`).

### 5. Port B's now

[`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md): item 1418 (claude/sm-b32-joint), which lands after 1399; then the AI part of B3; then B2, with who is told how a duty stood (`nj1rr41cy`), the table of a duty's acts, and **the page that joins events.** That page lands only after P1 is on `main`. Tell it when 1399 is merged, and when P1 is.

## The installer, and a real install

It is built (item [1279](rulings/1279.md)), against stand-ins alone. **Owed before a real install:**
- the two credentials by which it asks a copy which release it runs ([`OWED.md`](../engineering/slices/port/OWED.md), "The probe's credential"); until then it refuses to begin, and says so;
- a gateway's three other settings ([`br-installer.md`](../engineering/slices/port/owed/br-installer.md));
- **the ids of two permission groups at Cloudflare,** for AI gateways and for the secrets store: the one look that Bob allowed was refused (item [1320](rulings/1320.md)) and isn't tried another way. They are filled in at the trial installation; until then the button of item 1301 opens Cloudflare's page with nothing chosen, and the words beside it name both rights (`units/br-lasting-key/design.md`, §10);
- what only a real account shows (`units/br-installer/left.md`); the memory it needs at a real size, a measurement proposed to Bob first (447). Small: `units/br-installer/READ-8.md`, b.

## Holds on publishing

**None stands by a ruling:** item 1300's ended with 1387, and item 1304 is met (1375). All the same:
- **Before a team's first case:** P1, and `nj1rr41cy` with Port B's B2.
- **Before a team's first letter goes out as a file:** 1399, then P1 (`n39etd8ha`), and from P2 the list sent as an exhibit and a packet's own words (`ng6mjddhk`, `nrg1m2dr1`). `nvmz6sak3` stays open by Arch's word.
- **Before a team's first real litigation hold:** the taking out of locked copies (item [1371](rulings/1371.md)).

## Whose is what

`claude/sm-b*` isn't changed by us. **Not ours** unless Arch says so: the exchange with an AI (`found/ai-*`, `fleet/agent`, `fleet/ai-tester`, `slice/answer-check`, `slice/run-kinds`, `slice/assistant`, `dist/ai-*`), `ui/ai`, `ui/question`, `slice/use-counts`, `substrate/time` and `substrate/datasets`, `kernel/work` with what item [1229](rulings/1229.md) changes, all else that `notices-order.md` gives to B1, B2 and B3; the tests of AI models (Arch's). Short messages about which files are whose, and what has landed, go straight to Port B; all else through Arch.

**We owe its `ui/question`,** or it builds them: "Plan what to do", the link to `/app/action-plan/<question>` ([`ui-plans.md`](../engineering/slices/port/owed/ui-plans.md)); and who else said that another answer does or doesn't speak against a claim (`VersionListed`; [`br-12a.md`](../engineering/slices/port/owed/br-12a.md)).

**Ours when next opened:** comments in `slice/determinations`, `case-checks` and `filings` say "a frozen table of acts", which may also be events that a member picked (`ofActs`). **Of the rebuild,** each asked of Arch first: **12a,** the bridge comes out, and **12b,** the answer's names (`action-answers.md` and `determinations-answers.md` in [`contracts/`](../engineering/slices/contracts/), §8 of each); **11,** Oakland's four lists and California's drafts (`units/br-11/left.md`; [`br-6b2-part.md`](../engineering/slices/port/owed/br-6b2-part.md)). Still owed: [`br-10d.md`](../engineering/slices/port/owed/br-10d.md), [`br-10e.md`](../engineering/slices/port/owed/br-10e.md), [`br-route.md`](../engineering/slices/port/owed/br-route.md), and jobs 3 to 6 of [`repeated-reads.md`](../engineering/slices/port/owed/repeated-reads.md).

**Never merged:** `claude/walk-case`, `claude/walk-here`, `claude/walk-3`, `claude/br-people-lists`, `claude/br-people-2b`, `claude/br-next-read`, `claude/br-next-old2`; nor, by itself, a branch that a joint holds.

## For Arch

Decisions, entries to fold and readings for Bob to overturn stand in each unit's `body.md` or `folds.md`. None of it is Bob's word. To tell Bob sometime: nothing looks through a docket's documents for addresses by itself. **Names of documents that hold a home address may reach an AI** through `slice/assistant`: told to Arch.

## What was learned

- **What is said of a government is read until a reading finds nothing that weighs;** a reader's own mend is read too.
- **`canon merged --dry-run`, once before each landing:** an owed page's "Must act" has one package to a line, `<package> <item>, ... -> none: why`; anything else reads as "not stated".
- **`merge26.sh` closes every id it is given,** commas between. The canon joins a new flaw notice into an open one on the same item, so look at its "from" lines first.
- **A fresh checkout is shallow and may stand on an old `main`:** `git fetch --unshallow`, then `git reset --keep origin/main`, before anything is merged or compared.

## Holds

- **No AI is asked,** of any provider (item [1135](rulings/1135.md): "So stop testing until the AI tests have themselves been fully tested and debugged, and corrected."). What Bob allowed since has ended (item [1303](rulings/1303.md)).
- **Who says that a rule was broken** (items [990](rulings/990.md), [991](rulings/991.md), [995](rulings/995.md)): the evidence decides, and Civicsmith states what it shows; never a member, and it is never written that Civicsmith or a list decides.
- **No list is shipped as it stands:** the twelve are drafts that no person has checked ([1049](rulings/1049.md)).
- **Court orders** (items [727](rulings/727.md), [731](rulings/731.md)): nothing new is built to remove, withhold or destroy something because a court orders it. One document that is illegal to possess can still be destroyed in a published case (item [772](rulings/772.md)).
- **Nothing removes a whole follow, watch, request or sweep** (item [716](rulings/716.md)), nor a whole import from a register (item [799](rulings/799.md)).
- **Contracts near the limit of 100,000 bytes,** counted on claude/br-p1 71711912b3: `intake/sources` 99,999, `slice/case-facts` 99,998, `kernel/store` 99,997, `intake/text` and `intake/interpretation` 99,996, `intake/capture` and `slice/contradiction` 99,995, `slice/plans` and `slice/project-stances` 99,994, `substrate/norms` 99,991 (split by 1418), `slice/citing` 99,985, `ui/shell` 99,973, `slice/determinations` 99,956, `slice/find` 99,911, `substrate/money` 99,841, `substrate/obligations` 99,671, `substrate/analysis` 99,617. Whoever opens one shortens its comments first; `slice/case-facts` and `ui/shell` are split before they grow.
- **Never start** the old runs of workflows (`waveNN-pieces.js`, `six-pieces.js`, `small-p2*`, `wizard-scripts`): they are done.

## With Bob

To look: `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs questions`. That something waits for him is written only with his own words, and where he typed them (item 1160). What is decided in his absence goes there as a question of its own.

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
| **To take the runs over** | From `claude/p50-scratch`, never merged. (1) Under your own scratchpad `S`, put what stands in `scratch/p50/` into `S/p18`, but the contents of its `units/` straight into `S/p19`; so the units' notes stand in `S/p19/units/`. (2) In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, replace with `sed` `/tmp/claude-0/s/020761950015/scratchpad` by `S`, and `session_01RAN5emy4s59ZYbXHNeWZGj` by your session's id. (3) In `runs/save.sh` change p50 and "Port #50" to your number, and in `runs/worker.md` "Port #50"; begin your own list, `todo-p51.md`. (4) Bring the first paragraph of `runs/later.md`, to which every worker is sent, up to the hour. (5) The runners `run-br-*.mjs` name worktrees under `/home/user/`: make each with `runs/tree.sh` first |
| How a worker is started | With the Agent tool. Its prompt names `runs/worker.md` first, which binds every worker, then the unit, the worktree, the branch, what to read, what it closes, and what to return |
| The units' notes | `units/walk/` for the first walk, `units/walk-2/`, `units/walk-case/`, `units/walk-3/`; `units/br-*/` for the rebuild |
| `runs/go.sh <unit>`, with `runs/run-<unit>-run.mjs` | Begins a unit's list, and lets it go on after a mend: what passed isn't run again. After a failure nothing more begins. `pnpm check` waits its turn by itself (1374), so no other limit is used. `plan` as the runner's argument prints the order and runs nothing |
| `runs/once-list.mjs <worktree> <out folder> <list>` | Runs each line "package file" by `pnpm -w once`, lowest first, and stops at a failure; what passed isn't run again. `goon.sh <worktree> <unit> <list>` lets it go on after a mend; `failed.sh <unit>` prints the heart of each failure |
| `runs/groups.py`, `runs/list.sh <worktree> <unit> <groups file>` | The first makes a landing's groups, lowest first, from two outputs of `due.mjs`; the second runs each by one `pnpm check`, stops at a failure, and goes on from there when started again. 1396's list ran so |
| `runs/watch.sh <unit>` | Ends when that list has ended or stopped, and prints how. Start it in the background |
| `runs/save.sh`, `runs/saveloop.sh`, `runs/push.sh` | `save.sh` pushes the scratch to your branch, of `units/` the `.md` files and little else. `saveloop.sh` runs it every 20 minutes, and `push.sh` with it: start it with `setsid`, again after each restart of the container. `push.sh` pushes your branches' commits that GitHub lacks, but none with an open pull request |
| `runs/merge26.sh <pr> [<ids>]` | Merges by the rule of item 1005, and closes the notices named; give none, since Arch closes them after its folds. Run it in the background; it ends with `MERGED`, `CONFLICT`, `CLOSED` or `CI FAILED`. Of a merge that the permission check refuses, tell Arch |
| `runs/after.sh <pr waited for> <pr> [<ids>]` | Waits until the first is merged, then runs `merge26.sh` for the second |
| `runs/words-all.mjs <worktree>`, `runs/due.mjs <worktree> <out.json>` | Every barred word at once; what each package's suite rests on (now by the worktree's own tool): compare two worktrees, and spare what is due for no changed behavior |
| `runs/cifail.sh <pr>`; `runs/tree.sh <branch without claude/>` | What failed in `ci`; makes a worktree at `/home/user/<name>`, with its packages |
| Bob's private pages | Arch's to make and update: [`port-state-notes.md`](port-state-notes.md) |
| Arch, the discussion session | It numbers decisions, folds, and orders the merges: ask it for a number for each merge with code, and send one line at each merge with the entries to fold and the count of avoidable test runs. [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md) says who hands over to whom |
