# Civicsmith re-architecture: handoff

> **Work is paused since 2 January, 02:43 UTC.** Bob, in chat to Arch #47: "We're at 98%. So don't start any new work, but let the work already run to completion - or at least until I tell you that we're at 99%." So no list and no worker is begun until he opens the work again, or the weekly usage has reset and he starts the next session. What stood before:
>
> **Work is open.** Bob, 1 January 2027, about 21:35 UTC, typed in chat to Arch #46 (item [1417](rulings/1417.md)): "I think that we're going to have enough tokens to last until the reset tomorrow. So return to the Porting sessions opening new items and working through the set of notices. But given the impact a change to a provider has on it's users, does it make sense to focus first on fixing flaws in lower level modules then those higher up to reduce the number of times a module is worked on?" The session answered yes.
>
> **The order within it is the session's,** that is, Arch's. Bob, the same day, about 22:25 UTC, in chat to Arch #46 (item [1419](rulings/1419.md)): "You decide the order based on our need to continue to refine the AP interface and the benefits of running fewer jobs for each module."

> **No test is run unnecessarily.** Bob, 29 December 2026, typed to Arch #30: "WHY are tests STILL being run unnecessarily??? You've been told in every possible way to not run tests unnecessarily." and "What I care about is that it stop - to the point that when I ask in the future whether tests are being run unnecessarily that truthful answer must always be: NO."
>
> Tests run only through the record: one file by `pnpm -w once test/x.test.ts` in the package's folder, a package by `pnpm check <package>`, each once on the same code. **Every reading and every mend is gathered first, `main` is taken in once, before the first run of a list and never in the middle of it, and then there is one list.** None "to be sure", none on `main` or beside it, none after a merge of `main` for code that didn't change; a failed test isn't run again before its cause is found; a reader reads. `BOB_ASKED_FOR` is set only for a run that Bob asked for in his own words. `runs/worker.md` says the rest.
>
> **The count: Port #52 made no needless run.** Its runs are P1's alone, each once. Before it, item 1399 had nine. **The lesson:** a new case is traced by hand before it runs: each act against its op's refusals, each id against what this test's world really registers, each expected answer against the contract of the call that gives it.

As of 2 January 2027, 02:50 UTC, by Port #52 (`session_01RAN5ejujdZNkv2b4WHZj8E`, depth 46), for **Port #53, depth 47.** **Arch** is Arch #47 (`session_01RAN5ejpJCyfW32LjFHQD8j`), or whoever follows. **Port B has no session now:** Port B #34 is archived at Bob's word, and what would go to it goes to Arch. **One page, replaced whole each time,** with no second "Now" section and no rule of process (488).

**A clean stop at 09:00 UTC on 2 January** (Arch #46): everything pushed by then, and no landing begun after about 07:30 that can't be finished.

**Bob's words of 2 January:**
- **Item [1429](rulings/1429.md),** typed in chat to Arch #47, on how AI models are used, from the cheap model to the member's own change: "Yes, there should be a concerted focus put on refining this set of capabilities, handoffs, flow, and trust." He then put a reading of it right: "Not the main focus, but a primary focus along with working to clear the notices". As Arch arranged it, we clear notices: P1, P2, then B2.
- **Item 1431,** typed in chat to Port #52, about 01:58 UTC: "qtfmgtd6r: Team members can know if there's a legal dispute, so long as no confidential information is exposed." P2 builds it, for a discarded message that a hold keeps.

**His words of 1 January that hold:**
- **Item [1401](rulings/1401.md),** about 15:02 UTC, in chat to Arch #44: "Let's not do any more walks. Let's turn today's focus instead on improving the interface to AI models and closing out notices to get s clean build." **So no walk is started.** The notices are ours.
- **Item [1402](rulings/1402.md),** about 15:14, in chat to Arch #44: "There are elements of investigations that require knowing addresses, phone numbers, and email addresses. That information is kept in the record with other information. However that information is not published unless it's already public and is material to the case." Nothing new is built on "never kept". Item [1411](rulings/1411.md), in the viewer, to each of three questions on it: "Do what most newsrooms do".
- **Items [1403](rulings/1403.md), [1404](rulings/1404.md) and [1405](rulings/1405.md),** in the viewer, each: "As recommended." 1405: a letter and a lawyer's packet don't count as published, and may give such a detail.
- **Item [1408](rulings/1408.md),** about 15:26, in chat to Arch #44: "If whoever lands a change already knows which packages it covers, then why aren't they just producing notices for the packages it knows the change covers? That should be a standard part of the notice generation process." So each landing's description names, for each entry that it changes, the packages that still owe something, or "none" (the canon takes a fold only with `owes`); each place that cites the entry (`canon cites <key>`) is looked at, and an untrue sentence is mended in the landing itself.
- **Item [1384](rulings/1384.md),** typed to Port #43 about 02:20 UTC and a few minutes later: "Have the sessions refresh themselves at 50% or greater." "You have plenty of tokens - but don't waste them." "Questions should only be posted in the viewer, not here in the sessions." On 2 January, about 02:15 UTC, he typed in chat to Port #52: "You have a low session depth. So you can refresh yourself once you're beyond 50%". Port looks at Arch's session once an hour, by a scheduled task of its own: is it blocked, failed or idle with work left; do Port's own workers, `ci` and runs move; how full is its context. It approves nothing in Bob's name, and tells nobody where all is well.
- **Items [1422](rulings/1422.md), [1423](rulings/1423.md) and [1425](rulings/1425.md),** what an AI and every member may read. 1423, about 23:56 UTC, in chat to Arch #46: "Again, a member’s AI can see everything the member can. A project’s AI can see everything the project can, and a team AI can see everything the team can." 1425, in the viewer, 23:53 UTC: "As recommended." That is: every member may read the work of a project that isn't hidden, and joins only to act. The landings S and T build it ([`ai-sight.md`](../engineering/slices/port/owed/ai-sight.md)). **We build nothing that closes an open project's work to members who haven't joined.** Item [1427](rulings/1427.md), in the viewer, 2 January, 00:31 UTC: "As recommended." What tells who a source is stays closed to every AI.
- **Item [1424](rulings/1424.md),** in the viewer, 23:06 UTC, on `qpsq4ak0q`: "As recommended." A lawyer's file of locked copies waits 24 hours after the administrator's yes; whoever placed the hold and every administrator are told at each step, and can stop it (P2).

**Bob's word for the work,** typed to Port #30 on 29 December 2026, 02:27 UTC: "Under the guidelines provided in your last prompt, continue Civicsmith development, including the porting process and addressing the many notices that have built up since the last Port session ran." What it covers: item [1160](rulings/1160.md). Questions stand only in the viewer, and the work that doesn't hang on one goes on (item [1138](rulings/1138.md)).

**Everything needed is on GitHub:** the branches named here, and the notes on `claude/p52-scratch`: `runs/` below is its folder `scratch/p52/runs/`, `units/` is `scratch/p52/units/units/`. What happened, newest last: `runs/todo-p52.md`, which governs where it is newer. Read each head again (`git ls-remote`).

## What is open, in the order in which it is done

The order is Arch's: [`notices-order.md`](../engineering/slices/port/owed/notices-order.md). Where that page is wrong, `page-wrong.md` in `units/p1/` and `units/p2/` governs. While one waits, the next is read and built.

### 1. P1, item 1428, the case from the picture up, with the e-mail half of item 1409: claude/br-p1-u7 c3cf519394

**Wholly read, by Arch's reader too; its one list has begun, and one new file failed.** It holds `main` as of 02:24 UTC and all of 1418, which is pull request 1506, in `ci` with auto-merge on. **Nothing more is merged into it before its list has ended.** P1 goes before item 1426.

| Part of the list | Where | State at 02:50 UTC |
|---|---|---|
| 14 of the 73 new files | Port #52 | passed, each at its first run |
| 5 of the other 59 new files: `slice/norm-answers` joined-behind, joined-lost, joined-word, told-joined, joined-named | Arch's machine | passed |
| `slice/norm-answers` named-by-papers | Arch's machine | **FAILED, and the list stopped there** |
| the 53 after it in `units/p1/first.txt` | nobody | not begun |
| 24 suites, `units/p1/groups-now.txt` | Port #52 | running; 143 files passed at 02:41, none failed |
| the other 35 of the 59 in `units/p1/groups.txt` | nobody yet | not begun; Arch takes half |

**The failure, first of all.** `test/named-by-papers.test.ts` (`test/workers/named-by-papers.cases.ts`) of `slice/norm-answers`, at c3cf519394, the case "a rule binds still by the paper that is left of the vote behind it, whether or not another project's attests it too": AssertionError "by the minutes alone", actual `'not_known'`, expected `'yes'`. **Its cause is found by reading alone, before anything runs again.** Arch's question: is it 1418's 7007eb29aa, by which what goes by a lost event stays undetermined, meeting a case of P1 written before it, or a true flaw? If `src` changes, look which of the passed suites rest on it, and say so to Arch. Then the 53 files, then the suites.

What passed is in the shared record and isn't run again, whoever goes on and on whatever machine. `runs/todo-p52.md` and Arch say how the running parts ended. **Then:** the 35 suites left; `canon package-keys --check --since origin/main`; `canon merged --dry-run`; the pull request with `units/p1/body.md` (its "Runs" is the lander's), once 1418 is on `main`; `merge26.sh`; a line to Arch. `folds.md` and `closes.md` (31 notices) are ready.

- **The shared record answers 429 when it is written too fast.** Look in each total how many passes didn't reach it, and tell Arch: `ci` runs those again.
- **The lockfile changes:** P1 doesn't land while anybody's list runs.
- **Open on purpose:** `ne7rw81b2`, which nobody has built; `ng976mh7s`, since on the way in whatever `contactFinder` finds is destroyed, against items 1402 and 1411: it goes with landing 2 of [`contact-details.md`](../engineering/slices/port/owed/contact-details.md), after P2. `n9kwmdb60`, a PDF's descriptions, is in no landing by Arch's word.

### 2. P2, item 1430, letters, lawyers and holds: claude/br-p2-joint f69fd1a81a

**Every unit is built, read and joined,** with P1's 977ebaacb9 and the last mends (claude/br-p2-m) in it. **No test of it has run.** What three readings of the last day found weighed: a name asked for wrongly by a screen (mended), and one person with two accounts who could take locked copies out unseen (now every member is told, and each may stop it once).

**The last reading** is of three commits that only their writer had read, 28a4dc2e4d, 661efd2b5e and efa53b2f57: begun at 02:28 UTC, `units/p2/read-m-2.md` if it ended. If that page isn't there, the reading is to be done again, with a look at **every name by which P2's screens ask for an op or a read,** since no type check holds them.

Decided by Arch, as sessions' readings that Bob may overturn: nobody but its member is told of a member's own file; who wasn't a member just before a thing went isn't told of it; whoever counts as another witness has 30 days' standing; a table of figures by race may be let out by a named member's word, and a small count in a packet is told to the owners who see it. **No real team takes a lawyer's file out before landing S is in.**

**By hand still owed:** the download through `app/plane`, Windows, a real Mac, other browsers than Chromium, a phone, a screen reader (`units/p2/byhand.md` has what was tried). 

**In this order:** the last reading; the settled head to Arch. After P1 is on `main`: `main` in, once (where `SUMMARY.md` line 136 conflicts, the joint's line holds); the types; what is due (44 suites over P1's, by reading); `units/p2/first.txt`, each file once; **one list.** The papers are in `units/p2/`: `body.md`, `folds.md`, `closes.md`, and on the branch `port/owed/p2-letters-holds.md`. The lockfile changes.

**Never tried by hand:** the download through `app/plane`, Windows, a Mac, Safari, Firefox, Edge, a phone, a screen reader. The lawyer's page works in Chromium on Linux, with 200 MB too (`units/p2/byhand.md`).

**What Arch decided on 2 January** (technical, none of it Bob's word; each tradeoff goes into the description):
- Nobody but the member is told of a member's own file. Who asked or agreed is told like any member. A project's own work on a source is in no file, and the lawyer's page says so.
- At each later download, members who can see the source by then and weren't told yet are told.
- "These are figures, and no list of people" is offered only where the whole table surely holds figures by groups; else they go into the letter's own words. A packet with a small count gives each owner who sees it a To-do.
- A project's "no" to a removal is heard for one minute.
- The file's fingerprint is compared by telephone. Noble cryptography is pinned at 2.4.0, and the description says why, and that no audit covers it (`noble.md`).

**What stays open:** `ng6mjddhk`, a list by race as a letter's exhibit, until B2 gives `headingsOf`; `ne7rw81b2`; `ncxmcpcwh` and `n5q042jw6` in part; beside them `nbdjf6v51`, `nvmz6sak3`, `n375y2e31` and `nv5agv80e` (`closes.md`, 3).

**No real team uses anything of the lawyer's file before landing S is in, and S isn't coming soon.** Until then an administrator can open a paper limited to an open project that they never joined (`nbdjf6v51`). The program doesn't enforce this.

### 3. B2, duties, tables, calculations, and the page that joins events

**Ours since 2 January, 01:41 UTC, by Arch. It begins once P2 is in its list, without a pause.** What it holds: [`notices-order.md`](../engineering/slices/port/owed/notices-order.md). Its papers, with each branch and what is read: `scratch/port-b34/units/b33-b2/HANDOVER-B2.md` on claude/port-b34-scratch. Four parts are built: claude/sm-b34-figure 913eff540a (**read by nobody**), claude/sm-b33-b2-rests 16385fc38b, claude/sm-b33-b2-suit 9a2e669cb5, claude/sm-b34-noticed 4e4be0fa97. Not built: who is told how a duty stood (`nj1rr41cy`), a duty's acts side by side, the pages, `headingsOf` (`left-f.md` says what it must give). The page that joins events comes last, and `substrate/time` is split first. S opens some of the same packages: `packages-s.txt` there. **Of landing S three small mends lie in our packages,** before S lands: `scratch/port-b34/units/b34-s/left-7.md` there, points 1 to 3; `slice/filings` weighs.

### 4. Closed without Arch's word

**Landing Y** (what a government is held to, and numbers of people by race and the like: items [954](rulings/954.md), 973) and **step 5 of `contact-details.md`** ("material" in a case): one landing, later, after `slice/case-facts` is split. So is what comes after P2:
1. What 1399 leaves of the third walk (`units/br-1399/design.md`, part 8).
2. **The acts that no screen asks for** (`units/walk/later.md`): a list that Bob sees before the trial installation.
3. The proposed determination ([1125](rulings/1125.md), [1127](rulings/1127.md), [1158](rulings/1158.md)) and poor pages and tables read by AIs ([1120](rulings/1120.md), [1122](rulings/1122.md)), with the work on AI. Then the trial installation, the full development release ([457](rulings/457.md)), real AIs ([459](rulings/459.md)).

**The report of a fault** is Bob's (item [1113](rulings/1113.md), 28 December): "But I suggest that we add this capability later just before the first general release goes out." The gap in `kernel/store` (`n8ntse084`, `n1yfy6w9a`) waits with court orders. By Arch, unfinished uploads (`intake/gathering`) and a run's words over no project (`slice/assistant`, `7z23py`) go on being destroyed without asking a hold.

### 5. What was Port B's

[`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md): items 1418 and 1426 with the answers (claude/sm-b34-ai); S, built and partly read; the AI flow with T ([`ai-flow.md`](../engineering/slices/port/owed/ai-flow.md)). **Who takes them up is Arch's to say;** we begin none of them unasked.

## The installer, and a real install

It is built (item [1279](rulings/1279.md)), against stand-ins alone. **Owed before a real install:**
- the two credentials by which it asks a copy which release it runs ([`OWED.md`](../engineering/slices/port/OWED.md), "The probe's credential"); until then it refuses to begin, and says so;
- a gateway's three other settings ([`br-installer.md`](../engineering/slices/port/owed/br-installer.md));
- **the ids of two permission groups at Cloudflare,** for AI gateways and for the secrets store: the one look that Bob allowed was refused (item [1320](rulings/1320.md)) and isn't tried another way. They are filled in at the trial installation (`units/br-lasting-key/design.md`, §10);
- what only a real account shows (`units/br-installer/left.md`); the memory it needs at a real size, a measurement proposed to Bob first (447).

## Holds on publishing

**None stands by a ruling:** item 1300's ended with 1387, and item 1304 is met (1375). All the same:
- **Before a team's first case:** P1, else the signed form needs a version 2; and `nj1rr41cy`, with B2.
- **Before a team's first letter goes out as a file:** P1 (`n39etd8ha`), P2 (`nrg1m2dr1`) and B2 (`ng6mjddhk`). `nvmz6sak3` stays open by Arch's word.
- **Before a team's first real litigation hold:** the taking out of locked copies (item [1371](rulings/1371.md)), with P2, and landing S.

## Whose is what

`claude/sm-b*` isn't changed by us: of B2's branches we take in what is built, on branches of our own. **Not ours** unless Arch says so: the exchange with an AI (`found/ai-*`, `fleet/agent`, `fleet/ai-tester`, `slice/answer-check`, `slice/run-kinds`, `slice/assistant`, `dist/ai-*`), `ui/ai`, `slice/use-counts`, `kernel/work` with what item [1229](rulings/1229.md) changes, all else that `notices-order.md` gives to B3; the tests of AI models (Arch's).

**With B2,** where `ui/question` is opened: "Plan what to do", the link to `/app/action-plan/<question>` ([`ui-plans.md`](../engineering/slices/port/owed/ui-plans.md)); and who else said that another answer does or doesn't speak against a claim (`VersionListed`; [`br-12a.md`](../engineering/slices/port/owed/br-12a.md)).

**Ours when next opened:** comments in `slice/determinations`, `case-checks` and `filings` say "a frozen table of acts", which may also be events that a member picked (`ofActs`). **Of the rebuild,** each asked of Arch first: **12a,** the bridge comes out, and **12b,** the answer's names (`action-answers.md` and `determinations-answers.md` in [`contracts/`](../engineering/slices/contracts/), §8 of each); **11,** Oakland's four lists and California's drafts (`units/br-11/left.md`; [`br-6b2-part.md`](../engineering/slices/port/owed/br-6b2-part.md)). Still owed: [`br-10d.md`](../engineering/slices/port/owed/br-10d.md), [`br-10e.md`](../engineering/slices/port/owed/br-10e.md), [`br-route.md`](../engineering/slices/port/owed/br-route.md), and jobs 3 to 6 of [`repeated-reads.md`](../engineering/slices/port/owed/repeated-reads.md).

**Never merged:** `claude/walk-case`, `claude/walk-here`, `claude/walk-3`, `claude/br-people-lists`, `claude/br-people-2b`, `claude/br-next-read`, `claude/br-next-old2`; nor, by itself, a branch that a joint holds.

## For Arch

Decisions, entries to fold and readings for Bob to overturn stand in each unit's `body.md` or `folds.md`. None of it is Bob's word. To tell him sometime: nothing looks through a docket's documents for addresses by itself. **Names of documents that hold a home address may reach an AI** through `slice/assistant`: told to Arch.

## What was learned

- **What is said of a government is read until a reading finds nothing that weighs;** a reader's own mend is read too. **Where reader after reader finds more of one kind,** first list every place that judges it, and make one of them (`units/p1/read-u1b-5.md`).
- **A label in the signed form costs least before a first case is signed:** after that it needs a new version of the form (`n631f75tw`).
- **A quote from a ruling is looked up before something is said to follow from it:** is it Bob's text, or a session's reading? So `qtfmgtd6r` came to be asked.
- **A landing needs its own page `port/owed/<unit>.md`, with "Must act", before its list begins.** 1399 had none, and nine items would have read as "not stated".
- **The groups of a list can be split over two machines,** since passes are kept in the shared record. A group counts as passed once the other machine says so.
- **`canon merged --dry-run`, once before each landing:** "Must act" has one package to a line, `<package> <item>, ... -> none: why`; anything else reads as "not stated".
- **The canon joins a new flaw notice into an open one on the same item:** look at its "from" lines first.

## Holds

- **No AI is asked,** of any provider (item [1135](rulings/1135.md): "So stop testing until the AI tests have themselves been fully tested and debugged, and corrected."). What Bob allowed since has ended (item [1303](rulings/1303.md)).
- **Who says that a rule was broken** (items [990](rulings/990.md), [991](rulings/991.md), [995](rulings/995.md)): the evidence decides, and Civicsmith states what it shows; never a member, and it is never written that Civicsmith or a list decides.
- **No list is shipped as it stands:** the twelve are drafts that no person has checked ([1049](rulings/1049.md)).
- **Court orders** (items [727](rulings/727.md), [731](rulings/731.md)): nothing new is built to remove, withhold or destroy something because a court orders it. One document that is illegal to possess can still be destroyed in a published case (item [772](rulings/772.md)).
- **Nothing removes a whole follow, watch, request or sweep** (item [716](rulings/716.md)), nor a whole import from a register (item [799](rulings/799.md)).
- **Contracts near the limit of 100,000 bytes,** counted on claude/br-p2-joint debce138d0: `slice/citing` 99,999, `kernel/store` and `slice/case-facts` 99,997, `intake/text`, `intake/interpretation` and `slice/plans` 99,996, `intake/capture`, `intake/sources` and `slice/contradiction` 99,995, `slice/project-stances` 99,994, `slice/determinations` 99,978, `ui/shell` 99,973, `slice/find` 99,911, `substrate/obligations` 99,814, `substrate/time` 99,627, `substrate/analysis` 99,617. Whoever opens one shortens its comments first; `slice/case-facts`, `ui/shell` and `substrate/time` are split before they grow.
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
| **To take the runs over** | From `claude/p52-scratch`, never merged. (1) Under your own scratchpad `S`, put what stands in `scratch/p52/` into `S/p18`, but the contents of its `units/` straight into `S/p19`; so the units' notes stand in `S/p19/units/`. (2) In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, replace with `sed` `/tmp/claude-0/s/591888927212/scratchpad` by `S`, and `session_01RAN5ejujdZNkv2b4WHZj8E` by your session's id. (3) In `runs/save.sh` change p52 and "Port #52" to your number, and in `runs/worker.md` "Port #52"; begin your own list, `todo-p53.md`. (4) Bring the first paragraph of `runs/later.md`, to which every worker is sent, up to the hour. (5) The scripts name worktrees under `/home/user/`: make each with `runs/tree.sh` first |
| How a worker is started | With the Agent tool. Its prompt names `runs/worker.md` first, which binds it, then the unit, worktree, branch, what to read, what it closes, and what to return |
| `runs/once-list.mjs <worktree> <out folder> <list>` | Runs each line "package file" by `pnpm -w once`, lowest first, and stops at a failure; what passed isn't run again. `goon.sh <worktree> <unit> <list>` lets it go on after a mend; `failed.sh <unit>` prints the heart of each failure |
| `runs/groups.py`, `runs/list.sh <worktree> <unit> <groups file>` | The first makes a landing's groups, lowest first, from two outputs of `due.mjs`; the second runs each by one `pnpm check`, stops at a failure, and goes on when started again |
| `runs/save.sh`, `runs/saveloop.sh`, `runs/push.sh` | `save.sh` pushes the scratch to your branch, of `units/` the `.md` files and little else. `saveloop.sh` runs both others every 20 minutes: start it with `setsid`, again after each restart. `push.sh` pushes commits that GitHub lacks, but none with an open pull request |
| `runs/merge26.sh <pr> [<ids>]` | Merges by the rule of item 1005, and closes the notices named; give none, since Arch closes them after its folds. In the background; it ends with `MERGED`, `CONFLICT`, `CLOSED` or `CI FAILED`. Of a merge that the permission check refuses, tell Arch |
| `runs/words-all.mjs <worktree>`, `runs/due.mjs <worktree> <out.json>` | Every barred word at once; what each package's suite rests on (by the worktree's own tool): compare two worktrees |
| `runs/cifail.sh <pr>`; `runs/tree.sh <branch without claude/>` | What failed in `ci`; makes a worktree at `/home/user/<name>`, with its packages |
| Arch, the discussion session | It numbers decisions, folds and orders the merges, and makes Bob's private pages. Ask it for a number for each merge with code; send one line at each merge, with the entries to fold and the count of needless runs: [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md) |
