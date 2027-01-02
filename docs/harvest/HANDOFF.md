# Civicsmith re-architecture: handoff

> **Work is open.** Bob, 1 January 2027, about 21:35 UTC, typed in chat to Arch #46 (item [1417](rulings/1417.md)): "I think that we're going to have enough tokens to last until the reset tomorrow. So return to the Porting sessions opening new items and working through the set of notices. But given the impact a change to a provider has on it's users, does it make sense to focus first on fixing flaws in lower level modules then those higher up to reduce the number of times a module is worked on?" The session answered yes.
>
> **The order within it is the session's,** that is, Arch's. Bob, the same day, about 22:25 UTC, in chat to Arch #46 (item [1419](rulings/1419.md)): "You decide the order based on our need to continue to refine the AP interface and the benefits of running fewer jobs for each module."

> **No test is run unnecessarily.** Bob, 29 December 2026, typed to Arch #30: "WHY are tests STILL being run unnecessarily??? You've been told in every possible way to not run tests unnecessarily." and "What I care about is that it stop - to the point that when I ask in the future whether tests are being run unnecessarily that truthful answer must always be: NO."
>
> Tests run only through the record: one file by `pnpm -w once test/x.test.ts` in the package's folder, a package by `pnpm check <package>`, each once on the same code. **Every reading and every mend is gathered first, `main` is taken in once, before the first run of a list and never in the middle of it, and then there is one list.** None "to be sure", none on `main` or beside it, none after a merge of `main` for code that didn't change; a failed test isn't run again before its cause is found; a reader reads. `BOB_ASKED_FOR` is set only for a run that Bob asked for in his own words. `runs/worker.md` says the rest.
>
> **The count, not yet no: nine needless runs for item 1399,** (`runs/todo-p49.md`, `todo-p50.md`), nearly all from badly built tests. **The lesson:** a new case is traced by hand before it runs: each act against its op's refusals, each id against what this test's world really registers, each expected answer against the contract of the call that gives it.

As of 2 January 2027, 01:00 UTC, by Port #51 (`session_01RAN5ekP8QvPUuTff3RBBSD`, depth 45), for **Port #52, depth 46.** **Arch** is Arch #47 (`session_01RAN5ejpJCyfW32LjFHQD8j`). **Port B** is Port B #34 (`session_01RAN5eoTVfjPvCs958tStae`), or whoever follows either. **One page, replaced whole each time,** with no second "Now" section and no rule of process (488).

**A clean stop at 09:00 UTC on 2 January** (Arch #46): everything pushed by then, and no landing begun after about 07:30 that can't be finished.

**Bob's words of 1 January that hold:**
- **Item [1401](rulings/1401.md),** about 15:02 UTC, in chat to Arch #44: "Let's not do any more walks. Let's turn today's focus instead on improving the interface to AI models and closing out notices to get s clean build." **So no walk is started.** The work on AI is Port B's; the notices are ours too.
- **Item [1402](rulings/1402.md),** about 15:14, in chat to Arch #44: "There are elements of investigations that require knowing addresses, phone numbers, and email addresses. That information is kept in the record with other information. However that information is not published unless it's already public and is material to the case." Nothing new is built on "never kept". Item [1411](rulings/1411.md), in the viewer, to each of three questions on it: "Do what most newsrooms do".
- **Items [1403](rulings/1403.md), [1404](rulings/1404.md) and [1405](rulings/1405.md),** in the viewer, each: "As recommended." 1405: a letter and a lawyer's packet don't count as published, and may give such a detail.
- **Item [1408](rulings/1408.md),** about 15:26, in chat to Arch #44: "If whoever lands a change already knows which packages it covers, then why aren't they just producing notices for the packages it knows the change covers? That should be a standard part of the notice generation process." So each landing's description names, for each entry that it changes, the packages that still owe something, or "none"; each place that cites the entry (`canon cites <key>`) is looked at, and an untrue sentence is mended in the landing itself. The canon takes a fold only with `owes`.
- **Item [1384](rulings/1384.md),** typed to Port #43 about 02:20 UTC and a few minutes later: "Have the sessions refresh themselves at 50% or greater." "You have plenty of tokens - but don't waste them." "Questions should only be posted in the viewer, not here in the sessions." Port looks at Arch's and Port B's sessions once an hour, by a scheduled task of its own: is one blocked, failed or idle with work left; do Port's own workers, `ci` and runs move; how full is its context. It approves nothing in Bob's name, and tells nobody where all is well.
- **Items [1422](rulings/1422.md), [1423](rulings/1423.md) and [1425](rulings/1425.md),** what an AI and every member may read. 1423, about 23:56 UTC, in chat to Arch #46: "Again, a member’s AI can see everything the member can. A project’s AI can see everything the project can, and a team AI can see everything the team can." 1425, in the viewer, 23:53 UTC: "As recommended." That is: every member may read the work of a project that isn't hidden, and joins only to act. Port B builds it, as its landings S and T ([`ai-sight.md`](../engineering/slices/port/owed/ai-sight.md)). **For us: P1 and P2 build nothing that closes an open project's work to members who haven't joined.**
- **Item [1424](rulings/1424.md),** in the viewer, 23:06 UTC, on `qpsq4ak0q`: "As recommended." A lawyer's file of locked copies waits 24 hours after the administrator's yes; whoever placed the hold and every administrator are told at each step, and each can stop it. So L1 to L3 of P2 may be built.

**Bob's word for the work,** typed to Port #30 on 29 December 2026, 02:27 UTC: "Under the guidelines provided in your last prompt, continue Civicsmith development, including the porting process and addressing the many notices that have built up since the last Port session ran." What it covers: item [1160](rulings/1160.md). Questions stand only in the viewer, and the work that doesn't hang on one goes on (item [1138](rulings/1138.md)).

**Everything needed is on GitHub:** the branches named here, and the notes on `claude/p51-scratch`: `runs/` below is its folder `scratch/p51/runs/`, `units/` is `scratch/p51/units/units/`. What happened, newest last: `runs/todo-p51.md`, which governs where it is newer. Read each head again (`git ls-remote`).

## What is open, in the order in which it is done

The order is Arch's: [`notices-order.md`](../engineering/slices/port/owed/notices-order.md). Where that page is wrong, `page-wrong.md` in `units/p1/` and `units/p2/` governs. While one waits, the next is read and built.

### 1. Item 1399: claude/br-joint-1399 d96d41fe13

@@1399@@

**If it isn't merged:**
- It is read. Its list goes on from the record by `runs/chain-1399.sh`, in a worktree made by `runs/tree.sh br-joint-1399`, in which no file is changed and into which `main` isn't taken again. What passed isn't run again, in any container. `first.txt` and `groups.txt` stand in `units/br-1399/runs/` on the scratch branch, and have to lie in `units/br-1399/`. The 38 new files and groups 1, 4, 5 and 6 have passed, the last three on Arch's machine.
- After a failure: the cause first, by reading the whole case; the mend, its reader, and the list goes on. Where `src` changes, tell Arch at once.
- **Once the list has ended, not before:** `units/br-1399/looked-at.md` becomes `docs/engineering/slices/port/owed/looked-at.md`; `canon merged --dry-run`; the pull request with `units/br-1399/body.md`, its count of needless runs raised if one more came; `runs/merge26.sh <pr>` without ids; a line to Arch with the count, and to Port B, whose 1418 waits for it.

### 2. P1, the case from the picture up, with the e-mail half of item 1409: claude/br-p1-u7 f702af736b

**Built and wholly read; no list has run.** It holds 1399 (d96d41fe13), claude/br-1409 (6f075a8094), claude/br-p1 (dbf1b77738) with `-u1` (460b7a67e7), `-u2`, `-u4` and `-u5`, 1418 as it stood at c07a8d5b03, and H's askings in the case's packages. Nothing more goes in but `main`. **It waits for 1418 on `main`** (Port B's claude/sm-b32-joint, which has gone on since c07a8d5b03). Then, in this order:
1. `main` in, once; the types; `canon package-keys --check --since origin/main`. What 1418 changed since c07a8d5b03 is held against P1 by reading (`units/p1/account-lost.md`, 1).
2. The list of suites due, by `due.mjs`: `slice/counsel-packets` is among them by P1's own change. **`ne7rw81b2`,** one line of `tools/world-stances` that makes 12 more suites due, goes in only if those are due there anyway (Arch).
3. First, one by one by `once`: `edge/words` `test/bound.test.ts` and `test/say.test.ts`, then P1's new and changed files, by `units/p1/never-run.md`, sections 1, 2, 6 and 7 (section 3 is Port B's, and has run with 1418). Then **one list for all;** offer Arch half of its groups.
4. The papers are ready: `units/p1/body.md` (its "Runs" is the lander's), `folds.md`, `closes.md` (29 notices; why the others stay open), and on the branch `port/owed/p1-picture-up.md`. Then `canon merged --dry-run`, the pull request, `merge26.sh`, and a line to Arch and to Port B.

- **The lockfile changes:** P1 doesn't land while anybody's list runs.
- **`ng976mh7s` stays open on purpose:** on the way in, whatever `contactFinder` finds is destroyed, against items 1402 and 1411. It goes with the keeping half of 1409 (landing 2 of [`contact-details.md`](../engineering/slices/port/owed/contact-details.md)), after P2. `n9kwmdb60`, a PDF's descriptions, is in no landing by Arch's word.

### 3. P2, letters, lawyers and holds

Drawn in `units/p2/design.md`. Beside it, for each unit, `account-`, `left-`, `folds-` and `read-`; a reading governs over the drawing. **No test of it has run.** The branches stand on earlier heads of P1's joint.

| Unit | Branch, head | Read | Still to do |
|---|---|---|---|
| **L1**, locked copies, two acts (`slice/held-copies`) | claude/br-p2-l1 09f7b88db3 | b75569c9de by one | **a second, fresh reader:** 09f7b88db3, which mended two of weight 2; then its part of the fingerprint |
| **B**, whose a paper is (`np7aqkctv`) | claude/br-p2-b a8deaa0330 | nobody | **a reader for all three commits,** who first decides on finding 3, below |
| **F**, letters and packets | claude/br-p2-f 020cd0df3f | its first four commits by one | **a second reader:** f0c44ed94f, e2cb8c6c84, 020cd0df3f; then Arch's two points, below |
| **L2**, the lawyer's file and its page (`found/lawyer-file`) | claude/br-p2-l2 c4448a6285 | up to ec5b3436ad | **a reader:** e78b1f8b6b (the versions), c4448a6285 (what L1 asked, the fingerprint) |
| **H**, a hold is asked with its ground | claude/br-p2-h 3f9e1cd938 | whole | nothing; not to land before L1 |
| **S**, Matter and a document | claude/br-p2-s 0818b028e1 | whole | one sentence, with the lawyer's file (`left-s.md`, 3) |
| **L3**, whoever may see a source | not begun | | after L1, in the same package |
| **J**, the joining (`app/plane`, `dist/bundler`) | not begun | | after F, L2, L3 |
| **A**, the screens (`ui/action`) | not begun | | after F, L3 |

**In this order:**
1. **The four readings of the table.**
   - **B's finding 3, "another paper's words tell nothing",** overturned what seven cases of P1 with a hidden paper expected (`account-b.md`, "beyond", 1). Is that right by `vs0tsj`, or does it take away what P1 guards? Guarding code is left almost without use (`left-b.md`, 5; there too, 4 and 6, a branch without a case and the words of `order_untold`).
2. **What Arch decided on 2 January, built and then read by somebody else:**
   - **00:04 UTC:** whoever placed the hold and every administrator are told at each step, a stop and each later download too, and the asker may stop it as well. L1's second reader holds it against this. The entries `yeq2a5` and `91ph0h` are folded; P2 closes their ten notices.
   - **00:36, the lawyer's file:** it is handed over in person or on a stick, and its fingerprint stands on the members' screen for a comparison by telephone. L2's part is built; L1's, J's and A's stand in `fingerprint.md`. **Noble cryptography:** the last releases before the rewriting of December 2026, pinned exactly, unless a flaw was made known in them: so 2.4.0 for all three. Which and why, and that no audit covers 2.4.0 itself, stands in the description (`noble.md`).
   - **00:40, on F:** (1) whoever approves may say "it lists nobody", with a reason, kept with their name beside the approval, **only** where a heading alone told it. They are shown the heading and the first few values under it beside the act. Not offered where the values themselves name a race, a sex or the like ("Hispanic", "Female"), or where a member marked it. The description says that a true list whose values are codes ("1", "W") can so be waved through by a named member. (2) In P2, a packet tells the owners who see the small count (drawn in `read-f.md`, 3), by the **same** function and words as a letter; if it can't share them, tell Arch before building.
3. **L3,** which also gives `making` (`left-l2.md`, 4). It looks first whether `OwnerLocked.seen` still answers for a source whose own rows went.
4. **J and A,** beside each other, by `left-f.md`, `left-l1.md`, `left-l2.md` and `fingerprint.md`. **J doesn't open the door to the file before L3 is in** (item [1366](rulings/1366.md)). `ui/action` doesn't compile until A, and until A draws `unnamed`, a name that an approver took out would go out. A takes `nr9vxjrzq` along. J asks Port B for `headingsOf` of `substrate/datasets` (its B2); until then `ng6mjddhk` stays open. Before A ends, somebody opens the lawyer's page by hand in a browser, on Windows and on a Mac, once with 200 MB (`left-l2.md`, 2).
5. **The joint** on `main` with P1, its reader, who also traces each case that has never run; each unit's "Must act" on one page in `port/owed/`; then `main` once and **one list.** H's 957ac8a57c is in P1 already, as 40db08d04e. L2 and S change the lockfile.

### 4. Closed without Arch's word

**Landing Y** (what a government is held to, and numbers of people by race and the like: items [954](rulings/954.md), 973) and **step 5 of `contact-details.md`** ("material" in a case): one landing, later, after `slice/case-facts` is split. So is what comes after P2:
1. What 1399 leaves of the third walk (`units/br-1399/design.md`, part 8).
2. **The acts that no screen asks for** (`units/walk/later.md`): a list that Bob sees before the trial installation.
3. The proposed determination ([1125](rulings/1125.md), [1127](rulings/1127.md), [1158](rulings/1158.md)) and poor pages and tables read by AIs ([1120](rulings/1120.md), [1122](rulings/1122.md)), with the work on AI. Then the trial installation, the full development release ([457](rulings/457.md)), real AIs ([459](rulings/459.md)).

**The report of a fault** is Bob's (item [1113](rulings/1113.md), 28 December): "But I suggest that we add this capability later just before the first general release goes out." The gap in `kernel/store` (`n8ntse084`, `n1yfy6w9a`) waits with court orders. By Arch, unfinished uploads (`intake/gathering`) and a run's words over no project (`slice/assistant`, `7z23py`) go on being destroyed without asking a hold.

### 5. Port B's now

[`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md): item 1418 (claude/sm-b32-joint), which lands after 1399; the AI part of B3; S; B2, with who is told how a duty stood (`nj1rr41cy`) and **the page that joins events,** which lands only after P1 is on `main`; T last. S may add `own_work` to `declareBundleType` in six of our packages, after P1: agreed by Arch. Tell it when 1399 is merged, and when P1 is.

## The installer, and a real install

It is built (item [1279](rulings/1279.md)), against stand-ins alone. **Owed before a real install:**
- the two credentials by which it asks a copy which release it runs ([`OWED.md`](../engineering/slices/port/OWED.md), "The probe's credential"); until then it refuses to begin, and says so;
- a gateway's three other settings ([`br-installer.md`](../engineering/slices/port/owed/br-installer.md));
- **the ids of two permission groups at Cloudflare,** for AI gateways and for the secrets store: the one look that Bob allowed was refused (item [1320](rulings/1320.md)) and isn't tried another way. They are filled in at the trial installation (`units/br-lasting-key/design.md`, §10);
- what only a real account shows (`units/br-installer/left.md`); the memory it needs at a real size, a measurement proposed to Bob first (447).

## Holds on publishing

**None stands by a ruling:** item 1300's ended with 1387, and item 1304 is met (1375). All the same:
- **Before a team's first case:** P1, else the signed form needs a version 2; and `nj1rr41cy`, with Port B's B2.
- **Before a team's first letter goes out as a file:** 1399, then P1 (`n39etd8ha`), and P2's unit F (`ng6mjddhk`, `nrg1m2dr1`). `nvmz6sak3` stays open by Arch's word.
- **Before a team's first real litigation hold:** the taking out of locked copies (item [1371](rulings/1371.md)), with P2.

## Whose is what

`claude/sm-b*` isn't changed by us. **Not ours** unless Arch says so: the exchange with an AI (`found/ai-*`, `fleet/agent`, `fleet/ai-tester`, `slice/answer-check`, `slice/run-kinds`, `slice/assistant`, `dist/ai-*`), `ui/ai`, `ui/question`, `slice/use-counts`, `substrate/time` and `substrate/datasets`, `kernel/work` with what item [1229](rulings/1229.md) changes, all else that `notices-order.md` gives to B1, B2 and B3; the tests of AI models (Arch's). Which files are whose, and what has landed, goes straight to Port B; all else through Arch.

**We owe its `ui/question`,** or it builds them: "Plan what to do", the link to `/app/action-plan/<question>` ([`ui-plans.md`](../engineering/slices/port/owed/ui-plans.md)); and who else said that another answer does or doesn't speak against a claim (`VersionListed`; [`br-12a.md`](../engineering/slices/port/owed/br-12a.md)).

**Ours when next opened:** comments in `slice/determinations`, `case-checks` and `filings` say "a frozen table of acts", which may also be events that a member picked (`ofActs`). **Of the rebuild,** each asked of Arch first: **12a,** the bridge comes out, and **12b,** the answer's names (`action-answers.md` and `determinations-answers.md` in [`contracts/`](../engineering/slices/contracts/), §8 of each); **11,** Oakland's four lists and California's drafts (`units/br-11/left.md`; [`br-6b2-part.md`](../engineering/slices/port/owed/br-6b2-part.md)). Still owed: [`br-10d.md`](../engineering/slices/port/owed/br-10d.md), [`br-10e.md`](../engineering/slices/port/owed/br-10e.md), [`br-route.md`](../engineering/slices/port/owed/br-route.md), and jobs 3 to 6 of [`repeated-reads.md`](../engineering/slices/port/owed/repeated-reads.md).

**Never merged:** `claude/walk-case`, `claude/walk-here`, `claude/walk-3`, `claude/br-people-lists`, `claude/br-people-2b`, `claude/br-next-read`, `claude/br-next-old2`; nor, by itself, a branch that a joint holds.

## For Arch

Decisions, entries to fold and readings for Bob to overturn stand in each unit's `body.md` or `folds.md`. None of it is Bob's word. To tell him sometime: nothing looks through a docket's documents for addresses by itself. **Names of documents that hold a home address may reach an AI** through `slice/assistant`: told to Arch.

## What was learned

- **What is said of a government is read until a reading finds nothing that weighs;** a reader's own mend is read too. **Where reader after reader finds more of one kind,** first list every place that judges it, and make one of them (`units/p1/read-u1b-5.md`).
- **A landing needs its own page `port/owed/<unit>.md`, with "Must act", before its list begins.** 1399 had none: nine items read as "not stated" while its list ran.
- **The groups of a list can be split over two machines,** since passes are kept in the shared record. A group counts as passed once the other machine says so.
- **`canon merged --dry-run`, once before each landing:** "Must act" has one package to a line, `<package> <item>, ... -> none: why`; anything else reads as "not stated".
- **The canon joins a new flaw notice into an open one on the same item:** look at its "from" lines first.

## Holds

- **No AI is asked,** of any provider (item [1135](rulings/1135.md): "So stop testing until the AI tests have themselves been fully tested and debugged, and corrected."). What Bob allowed since has ended (item [1303](rulings/1303.md)).
- **Who says that a rule was broken** (items [990](rulings/990.md), [991](rulings/991.md), [995](rulings/995.md)): the evidence decides, and Civicsmith states what it shows; never a member, and it is never written that Civicsmith or a list decides.
- **No list is shipped as it stands:** the twelve are drafts that no person has checked ([1049](rulings/1049.md)).
- **Court orders** (items [727](rulings/727.md), [731](rulings/731.md)): nothing new is built to remove, withhold or destroy something because a court orders it. One document that is illegal to possess can still be destroyed in a published case (item [772](rulings/772.md)).
- **Nothing removes a whole follow, watch, request or sweep** (item [716](rulings/716.md)), nor a whole import from a register (item [799](rulings/799.md)).
- **Contracts near the limit of 100,000 bytes,** counted on claude/br-p1-u7 f702af736b: `intake/sources` 99,999, `slice/case-facts` 99,998, `kernel/store` 99,997, `intake/text` and `intake/interpretation` 99,996, `intake/capture` and `slice/contradiction` 99,995, `slice/plans` and `slice/project-stances` 99,994, `slice/citing` 99,985, `slice/determinations` 99,978, `ui/shell` 99,973, `slice/find` 99,911, `substrate/obligations` 99,671, `substrate/time` 99,627, `substrate/analysis` 99,617. Whoever opens one shortens its comments first; `slice/case-facts`, `ui/shell` and `substrate/time` are split before they grow.
- **Never start** the old runs of workflows (`waveNN-pieces.js`, `six-pieces.js`, `small-p2*`, `wizard-scripts`): they are done.

## With Bob

To look: `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs questions`. What is decided in his absence goes there as a question of its own.

- **Before the trial installation** he is told first (item 1160, reading 4); so before a real install, or anything else that item names.
- **Only he can do:** [`OWED.md`](../engineering/slices/port/OWED.md), "Only Bob can do".
- **Who keeps the rule lists,** that is, who writes, checks and defends them, isn't decided (item [994](rulings/994.md)).
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.
- **Reserved by him:** the browser tool: "shouldn't be listed in the browser stores until I've confirmed that it's ready for general release" (in the viewer, 22 December, item [377](rulings/377.md)). Secret scanning by GitHub: "Extensive experience indicates that no scanning is needed." (to Port #7, 23 December, item [422](rulings/422.md)).

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. |
| What is owed; the job of each open flaw | [`OWED.md`](../engineering/slices/port/OWED.md) and the pages in `port/owed/`; [`faults-now.md`](../engineering/slices/port/faults-now.md), section 8 |
| How a contract, a package and a unit are made | [`RULES.md`](../engineering/slices/contracts/RULES.md); [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| **To take the runs over** | From `claude/p51-scratch`, never merged. (1) Under your own scratchpad `S`, put what stands in `scratch/p51/` into `S/p18`, but the contents of its `units/` straight into `S/p19`; so the units' notes stand in `S/p19/units/`. (2) In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, replace with `sed` `/tmp/claude-0/s/654016858079/scratchpad` by `S`, and `session_01RAN5ekP8QvPUuTff3RBBSD` by your session's id. (3) In `runs/save.sh` change p51 and "Port #51" to your number, and in `runs/worker.md` "Port #51"; begin your own list, `todo-p52.md`. (4) Bring the first paragraph of `runs/later.md`, to which every worker is sent, up to the hour. (5) The scripts name worktrees under `/home/user/`: make each with `runs/tree.sh` first |
| How a worker is started | With the Agent tool. Its prompt names `runs/worker.md` first, which binds it, then the unit, worktree, branch, what to read, what it closes, and what to return |
| `runs/once-list.mjs <worktree> <out folder> <list>` | Runs each line "package file" by `pnpm -w once`, lowest first, and stops at a failure; what passed isn't run again. `goon.sh <worktree> <unit> <list>` lets it go on after a mend; `failed.sh <unit>` prints the heart of each failure |
| `runs/groups.py`, `runs/list.sh <worktree> <unit> <groups file>` | The first makes a landing's groups, lowest first, from two outputs of `due.mjs`; the second runs each by one `pnpm check`, stops at a failure, and goes on when started again |
| `runs/save.sh`, `runs/saveloop.sh`, `runs/push.sh` | `save.sh` pushes the scratch to your branch, of `units/` the `.md` files and little else. `saveloop.sh` runs both others every 20 minutes: start it with `setsid`, again after each restart. `push.sh` pushes commits that GitHub lacks, but none with an open pull request |
| `runs/merge26.sh <pr> [<ids>]` | Merges by the rule of item 1005, and closes the notices named; give none, since Arch closes them after its folds. In the background; it ends with `MERGED`, `CONFLICT`, `CLOSED` or `CI FAILED`. Of a merge that the permission check refuses, tell Arch |
| `runs/words-all.mjs <worktree>`, `runs/due.mjs <worktree> <out.json>` | Every barred word at once; what each package's suite rests on (by the worktree's own tool): compare two worktrees |
| `runs/cifail.sh <pr>`; `runs/tree.sh <branch without claude/>` | What failed in `ci`; makes a worktree at `/home/user/<name>`, with its packages |
| Arch, the discussion session | It numbers decisions, folds and orders the merges, and makes Bob's private pages. Ask it for a number for each merge with code; send one line at each merge, with the entries to fold and the count of needless runs: [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md) |
