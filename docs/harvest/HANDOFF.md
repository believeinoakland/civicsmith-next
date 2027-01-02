# Civicsmith re-architecture: handoff

> **Work is open,** again since 2 January, 13:05 UTC, when Bob started Arch #48, Port #53 and Port B #35. Bob, 1 January 2027, about 21:35 UTC, typed in chat to Arch #46 (item [1417](rulings/1417.md)): "I think that we're going to have enough tokens to last until the reset tomorrow. So return to the Porting sessions opening new items and working through the set of notices. But given the impact a change to a provider has on it's users, does it make sense to focus first on fixing flaws in lower level modules then those higher up to reduce the number of times a module is worked on?" The session answered yes.
>
> **The order within it is the session's,** that is, Arch's. Bob, the same day, about 22:25 UTC, in chat to Arch #46 (item [1419](rulings/1419.md)): "You decide the order based on our need to continue to refine the AP interface and the benefits of running fewer jobs for each module."

> **No test is run unnecessarily.** Bob, 29 December 2026, typed to Arch #30: "WHY are tests STILL being run unnecessarily??? You've been told in every possible way to not run tests unnecessarily." and "What I care about is that it stop - to the point that when I ask in the future whether tests are being run unnecessarily that truthful answer must always be: NO."
>
> Tests run only through the record: one file by `pnpm -w once test/x.test.ts` in the package's folder, a package by `pnpm check <package>`, each once on the same code. **Every reading and every mend is gathered first, `main` is taken in once, before the first run of a list and never in the middle of it, and then there is one list.** None "to be sure", none on `main` or beside it, none after a merge of `main` for code that didn't change; a failed test isn't run again before its cause is found; a reader reads. `BOB_ASKED_FOR` is set only for a run that Bob asked for in his own words. `runs/worker.md` says the rest.
>
> **The count: two needless runs on P1,** both of cases that were wrong and not the code: the first of `slice/breach-effects` act-gone (Port #53: its made-up paper) and the first of `slice/success-records` withdrawn (Port #54: the order of two lines; counted so by Arch). Item [1442](rulings/1442.md) says that the counts given to Bob were too low all the same: they left out whole suites that the runner called due by a changed contract.

As of 2 January 2027, 15:35 UTC, by Port #54 (`session_018BhcefXe5k1coniM7KJVsq`, depth 48), for **Port #55, depth 49.** **Arch** is Arch #49 (`session_018BhcedYkVacgbvCxYQkMjc`), perhaps its successor by now. **Port B** is Port B #37, which Bob starts: its id is found by `list_sessions`. **One page, replaced whole each time,** with no second "Now" section and no rule of process (488).

**Bob's words of 2 January:**
- **Item [1442](rulings/1442.md),** typed in chat to Arch #49, for every job and every worker: "lower layer notices should be prioritized over those in higher layers so that notices related to contract changes in these lower layer modules are all in place before jobs for higher layer modules are even started, thus maximizing the efficiency of a job and minimizing the running of tests". And: "when there is a contract change, the notice to user modules should result in the running of only those texts related to the notices handled by a job - not every test of the module". So `canon notices --below <packages>` comes before a job, contract commits come before all others, from the lowest up, and **no list runs before Arch's tool of this item is in `tools/build-cache`.** He had asked before (item [1441](rulings/1441.md)) whether jobs above run again because lower notices wait; Arch answered with the one joint below.
- **Item [1444](rulings/1444.md),** about 15:30 UTC, typed in chat to Arch #49: "We need to understand why the rule that module jobs address all notices is not being followed. You right - this is a huge inefficiency that results in jobs being opened again and again because each job leaves more notices open. Why is the rule not being followed and what do we need to do to ensure that it will be going forward?" By it (a session's reading, for him to overturn) **a job takes every open notice of each package that it opens,** and reading (2) of item [533](rulings/533.md) has ended. Only three things let one wait: a real AI or a trial; an answer or a hold of Bob's; a contract beneath that can't go first. The description names each one left, with its reason. A job's brief begins with these notices; what is raised on an open package goes into the job until its list runs; and what the folds will ask is worked out before the list.
- **Item [1429](rulings/1429.md),** typed in chat to Arch #47, on how AI models are used, from the cheap model to the member's own change: "Yes, there should be a concerted focus put on refining this set of capabilities, handoffs, flow, and trust." He then put a reading of it right: "Not the main focus, but a primary focus along with working to clear the notices". As Arch arranged it, we clear the notices.
- **Item [1431](rulings/1431.md),** typed in chat to Port #52, about 01:58 UTC: "qtfmgtd6r: Team members can know if there's a legal dispute, so long as no confidential information is exposed." P2, in the joint, builds it for a discarded message that a hold keeps.
- **Item [1439](rulings/1439.md),** in the viewer, on sources whom somebody only named in their own words: "As recommended." One sentence of it is in P2; the question at every removal is the small landing claude/br-removal-question (`nascd1dx1`).

**His words of 1 January that hold:**
- **Item [1401](rulings/1401.md),** about 15:02 UTC, in chat to Arch #44: "Let's not do any more walks. Let's turn today's focus instead on improving the interface to AI models and closing out notices to get s clean build." **So no walk is started.** The notices are ours.
- **Item [1402](rulings/1402.md),** about 15:14, in chat to Arch #44: "There are elements of investigations that require knowing addresses, phone numbers, and email addresses. That information is kept in the record with other information. However that information is not published unless it's already public and is material to the case." Nothing new is built on "never kept". Item [1411](rulings/1411.md), in the viewer, to each of three questions on it: "Do what most newsrooms do".
- **Items [1403](rulings/1403.md), [1404](rulings/1404.md) and [1405](rulings/1405.md),** in the viewer, each: "As recommended." 1405: a letter and a lawyer's packet don't count as published, and may give such a detail.
- **Item [1408](rulings/1408.md),** about 15:26, in chat to Arch #44: "If whoever lands a change already knows which packages it covers, then why aren't they just producing notices for the packages it knows the change covers? That should be a standard part of the notice generation process." So each landing's description names, for each entry that it changes, the packages that still owe something, or "none" (the canon takes a fold only with `owes`); each place that cites the entry (`canon cites <key>`) is looked at, and an untrue sentence is mended in the landing itself.
- **Item [1384](rulings/1384.md),** typed to Port #43 about 02:20 UTC and a few minutes later: "Have the sessions refresh themselves at 50% or greater." "You have plenty of tokens - but don't waste them." "Questions should only be posted in the viewer, not here in the sessions." On 2 January, about 02:15 UTC, he typed in chat to Port #52: "You have a low session depth. So you can refresh yourself once you're beyond 50%". Port looks at Arch's session once an hour, by a scheduled task of its own: is it blocked, failed or idle with work left; do Port's own workers, `ci` and runs move; how full is its context. It approves nothing in Bob's name, and tells nobody where all is well.
- **Items [1422](rulings/1422.md), [1423](rulings/1423.md) and [1425](rulings/1425.md),** what an AI and every member may read. 1423, about 23:56 UTC, in chat to Arch #46: "Again, a member’s AI can see everything the member can. A project’s AI can see everything the project can, and a team AI can see everything the team can." 1425, in the viewer, 23:53 UTC: "As recommended." That is: every member may read the work of a project that isn't hidden, and joins only to act. The landings S and T build it ([`ai-sight.md`](../engineering/slices/port/owed/ai-sight.md)). **We build nothing that closes an open project's work to members who haven't joined.** Item [1427](rulings/1427.md), in the viewer, 2 January, 00:31 UTC: "As recommended." What tells who a source is stays closed to every AI.
- **Item [1424](rulings/1424.md),** in the viewer, 23:06 UTC, on `qpsq4ak0q`: "As recommended." A lawyer's file of locked copies waits 24 hours after the administrator's yes; whoever placed the hold and every administrator are told at each step, and can stop it (P2, in the joint).

**Bob's word for the work,** typed to Port #30 on 29 December 2026, 02:27 UTC: "Under the guidelines provided in your last prompt, continue Civicsmith development, including the porting process and addressing the many notices that have built up since the last Port session ran." What it covers: item [1160](rulings/1160.md). Questions stand only in the viewer, and the work that doesn't hang on one goes on (item [1138](rulings/1138.md)).

**Everything needed is on GitHub:** the branches named here, and the notes on `claude/p54-scratch`: `runs/` below is its folder `scratch/p54/runs/`, `units/` is `scratch/p54/units/units/`. What happened, newest last: `runs/todo-p54.md`, which governs where it is newer. Read each head again (`git ls-remote`).

## What is open, in the order in which it is done

The order is Arch's ([1441](rulings/1441.md), [1442](rulings/1442.md)); for what comes after step 4 see [`notices-order.md`](../engineering/slices/port/owed/notices-order.md). No branch below has run a test but P1's.

### 1. P1, item 1428, the case from the picture up, with the e-mail half of item 1409: MERGED

**[PORT #54 FILLS IN: pull request 1527, claude/br-p1-u7 7a541065e3, merged at __:__ UTC as __________.]** Its list passed whole, `dist/installer` in `ci`. Arch folds it and closes its 33 notices (claude/arch48-p1-drafts). Nothing of it is ours any more. Open on purpose: `ng976mh7s`, `ne7rw81b2`, `n9kwmdb60`.

### 2. THE ONE JOINT: claude/br-joint 62f0de3901

P2 (item 1430), B2, landing S (item 1434), 1426 and the published cases (item 1421), since what rests on a changed kernel is tested once. **It stands whole and type checked, not tested; `main` isn't in it.** `units/joint/left.md` says what is left, `join.md` what the joining wrote; `lists.md` holds `first.txt` and `due.txt`, which the scratch branch doesn't keep by themselves. `body.md`, `closes.md`, `ids.txt` (83 notices) and `folds.md` are ready; `body.md` has 64,990 characters of the 65,536 that GitHub takes, so what is added to it takes the place of something.

| In it | Head | Read by | Its papers |
|---|---|---|---|
| P2, letters, lawyers and holds | claude/br-p2-joint 31b69559ed | wholly, and its new cases against the traps | `units/p2/`; `traps.md` |
| B2, duties, tables, calculations, with the low notices `n8y9nwfe3`, `n2fzp5khc`, `n4qnr2qc6`, `nqc1my2ee`, `n04bwzq9w` | claude/br-b2-joint b39e2fb084 | wholly; the last commits by Port #54 | `units/b2/`, `units/low-into-joint/` |
| Landing S | claude/sm-b35-s 16e6402ca3 | Port B, every commit | `b34-s/` on claude/port-b36-scratch |
| The published cases | claude/sm-b34-cases 42edf4f1ce | Port B, every commit | `b36-cases/`, the same |
| 1426, the AI part | claude/arch48-ai e22e2ae5ec | Arch | Arch's |
| What the joining wrote: e7cebcdd66, 0fe9c0363f, 75ac806e10, 62f0de3901 | | **nobody but its writer** | `units/joint/join.md` |

**In this order, and no suite before step 6:**
1. **Port #55 starts here: the notices left on the joint's packages** (item 1444). Some 90 are open on its 81 packages. Arch's worker sorts them: `scratch/arch49/left-notices.md` on claude/arch49-scratch (not there yet at 15:35 UTC; ask Arch). What is ready goes in before the list runs, the lowest contracts first, each mend read by somebody else. What waits is named in `body.md` with its reason.
2. `main` in, **once,** when P1 is on it. Then the types of what changed, `canon package-keys --check --since origin/main`, and `due.txt` made again.
3. **The two small landings, each whole and only if it is settled by then** (Arch); what isn't lands later, `nascd1dx1` first. Both stand over B2's b39e2fb084.

| Branch, head | What | State |
|---|---|---|
| claude/br-limit-confirm b21deae59b | a member says that they read a target's limit; a rule is entered with its target (`nvcdx4787`, `ntmz1qedf`) | built whole, its lower part read. The upper part was read by a second reader, whose own mends, **b21deae59b, nobody else has read.** `units/limit-confirm/left.md` (its point 3: look whether b21deae59b meets it), `closes.md`: of `n3x6ybnyc` the last report is kept when B2 closes it |
| claude/br-removal-question 63940d5edb | the question at every removal, "Does this tell who a source is?" (`nascd1dx1`, item 1439) | the lower part is read up to c9481a9fee. **All since is read by nobody:** 8c796ae62a (a text that names two removed documents), and the upper part, 984676fc9d, f531fb069c, 63940d5edb (`edge/words`, `ui/shell`, `ui/document`, `ui/intake`, and a flagged place kept out of the lawyer's file, by Arch). **`app/plane` isn't built yet, and till it is, every locked copy is held back.** `units/removal-question/left.md` says what is left |

4. **Two readers, one of Arch's and one of Port B #37's,** read what the joining wrote, that of the small landings too. Arch has the head. Its answer on a flagged place's kind and the AI's reason in a lawyer's file (`join.md`, the last section) is built on claude/br-removal-question: **if that branch stays out of the joint, its commit 63940d5edb is settled on its own.** **Port B #37 is still to be told,** once it is started.
5. Every mend of theirs gathered; then the types.
6. **The list, once, over three machines,** by Arch's tool of item 1442 in `tools/build-cache` (being built by a worker of Arch; **ask whether it is on `main`**): first the files of `first.txt` (133), each once, with those that steps 1 and 3 added, then what the tool calls due. `due.txt` has 166 packages by the old rule; `ui/interface` isn't in it, though due.
7. By hand before the merge: the lawyer's file whole through the door (`units/p2/byhand.md`). Then `canon merged --dry-run`, the pull request, `merge26.sh`, and a line to Arch with the count. The lockfile changes: nobody's list may be running. Still owed by hand, later: Windows, a real Mac, other browsers than Chromium, a phone, a screen reader.

**`closes.md` keeps open:** `n47rpg6gh`, `nkzcjq4c2`, `nh4n3902f`, `nbdjf6v51`, `n5q042jw6`, `ncxmcpcwh`, `ne7rw81b2`, `ndv3ngsqk`, `nd9mchpzk`, `nvmz6sak3`, `n2mks89sz` (before any real team sends letters), `npy1zj6rj`, and others. It was written before item 1444: each is looked at again in step 1.

### 3. Landing L: the lower contracts that are still to change

**Before any other job on a slice or a screen.** Designs in `units/landing-l/`; all four were read blind and can be built as corrected (`read-designs.md`; Arch's answers stand in each). **Nothing is built, and there is no branch yet:** it goes over the joint's head. **First every open notice of its packages, and of `substrate/analysis` and `substrate/money`, is looked at whole** (item 1444): the designs cover only those below. Then the contract commits, from the lowest package up, read before anything above is written.

| Package | Designed so far | Paper |
|---|---|---|
| `substrate/time` | `nc9pcamq5`, `ntp0jstd3` | `time.md`; the contract is at 99,627 bytes, so its comments are shortened first, as §4 says |
| `substrate/entities` | `nwswq7q4f` (somebody entered by mistake) | `entities.md`; five packages go before the screens |
| `substrate/obligations` | `n2wjpvba6`, and case 2 of `n47rpg6gh` | `obligations.md`, `obligations-contract.md` (the diff) |
| `substrate/money-sums` | `nc9fkgwnq` | `money-sums.md`; no contract changes |

**It must not close** `ngmcxzp3d`, `n47rpg6gh`, `nkzcjq4c2` or `nh4n3902f`. The contract notices of `time.md` §6 and `entities.md` §6 are raised at its merge, not before.

### 4. The splits of substrate/money and substrate/analysis

**A job of its own, right after L and before any job on a slice that uses either** (Arch). Money has 5 bytes left and analysis, with the small landing, 3. `nqsh977ry` is weighed there: `units/landing-l/analysis.md` holds that it may need no split but a third frozen table of `substrate/datasets`, which is a question for Arch. Cases 1 and 3 of `n47rpg6gh` come with money's split; only then can `nkzcjq4c2` and `nh4n3902f` close.

### 5. Then the jobs above, by Arch's order

Before each: `canon notices --below <packages>`, and every open notice of the packages that it opens. The page that joins events comes last of all. **Only on a word from Arch:** **landing Y** (what a government is held to, and numbers of people by race and the like: items [954](rulings/954.md), 973) and **step 5 of `contact-details.md`** ("material" in a case), one landing, after `slice/case-facts` is split. Then:
1. What 1399 leaves of the third walk (`units/br-1399/design.md`, part 8).
2. **The acts that no screen asks for** (`units/walk/later.md`): a list that Bob sees before the trial installation.
3. The proposed determination ([1125](rulings/1125.md), [1127](rulings/1127.md), [1158](rulings/1158.md)) and poor pages and tables read by AIs ([1120](rulings/1120.md), [1122](rulings/1122.md)), with the work on AI. Then the trial installation, the full development release ([457](rulings/457.md)), real AIs ([459](rulings/459.md)).

**The report of a fault** is Bob's (item [1113](rulings/1113.md), 28 December): "But I suggest that we add this capability later just before the first general release goes out." The gap in `kernel/store` (`n8ntse084`, `n1yfy6w9a`) waits with court orders. By Arch, unfinished uploads (`intake/gathering`) and a run's words over no project (`slice/assistant`, `7z23py`) go on being destroyed without asking a hold.

### 6. What is Port B's

[`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md). A reader for the joint, and every mend in S or the cases that the list asks for; the AI flow with T ([`ai-flow.md`](../engineering/slices/port/owed/ai-flow.md)), after the joint. **Given to it by us, for after the joint:** `nv5rba03s` and `nd9mchpzk` (`slice/understanding`), `nhwz20pm2` (`slice/citing`, `slice/case-preparation`); and, once the joint is on `main`, `nb37g643z` and `nayna2wx2` (item 1436). We begin none of it.

## The installer, and a real install

It is built (item [1279](rulings/1279.md)), against stand-ins alone. **Owed before a real install:**
- the two credentials by which it asks a copy which release it runs ([`OWED.md`](../engineering/slices/port/OWED.md), "The probe's credential"); until then it refuses to begin, and says so;
- a gateway's three other settings ([`br-installer.md`](../engineering/slices/port/owed/br-installer.md));
- **the ids of two permission groups at Cloudflare,** for AI gateways and for the secrets store: the one look that Bob allowed was refused (item [1320](rulings/1320.md)) and isn't tried another way. They are filled in at the trial installation (`units/br-lasting-key/design.md`, §10);
- what only a real account shows (`units/br-installer/left.md`); the memory it needs at a real size, a measurement proposed to Bob first (447).

## Holds on publishing

**None stands by a ruling:** item 1300's ended with 1387, and item 1304 is met (1375). All the same:
- **Before a team's first case:** `nj1rr41cy`, with the joint.
- **Before a team's first letter goes out as a file:** the joint (`nrg1m2dr1`, `ng6mjddhk`). `nvmz6sak3` stays open by Arch's word.
- **Before a team's first real litigation hold:** the taking out of locked copies (item [1371](rulings/1371.md)), with the joint. **Before a real team takes a lawyer's file out,** the question at the removal too (`nascd1dx1`).

## Whose is what

`claude/sm-b*` isn't changed by us: we take in what is built, on branches of our own. **Not ours** unless Arch says so: the exchange with an AI (`found/ai-*`, `fleet/agent`, `fleet/ai-tester`, `slice/answer-check`, `slice/run-kinds`, `slice/assistant`, `dist/ai-*`), `ui/ai`, `slice/use-counts`, `kernel/work` with what item [1229](rulings/1229.md) changes, all else that `notices-order.md` gives to B3; the tests of AI models (Arch's).

**Where `ui/question` is next opened:** "Plan what to do", the link to `/app/action-plan/<question>` ([`ui-plans.md`](../engineering/slices/port/owed/ui-plans.md)); and who else said that another answer does or doesn't speak against a claim (`VersionListed`; [`br-12a.md`](../engineering/slices/port/owed/br-12a.md)).

**Ours when next opened:** comments in `slice/determinations`, `case-checks` and `filings` say "a frozen table of acts", which may also be events that a member picked (`ofActs`). **Of the rebuild,** each asked of Arch first: **12a,** the bridge comes out, and **12b,** the answer's names (`action-answers.md` and `determinations-answers.md` in [`contracts/`](../engineering/slices/contracts/), §8 of each); **11,** Oakland's four lists and California's drafts (`units/br-11/left.md`; [`br-6b2-part.md`](../engineering/slices/port/owed/br-6b2-part.md)). Still owed: [`br-10d.md`](../engineering/slices/port/owed/br-10d.md), [`br-10e.md`](../engineering/slices/port/owed/br-10e.md), [`br-route.md`](../engineering/slices/port/owed/br-route.md), and jobs 3 to 6 of [`repeated-reads.md`](../engineering/slices/port/owed/repeated-reads.md).

**Never merged:** `claude/walk-case`, `claude/walk-here`, `claude/walk-3`, `claude/br-people-lists`, `claude/br-people-2b`, `claude/br-next-read`, `claude/br-next-old2`; nor, by itself, a branch that a joint holds.

## For Arch

Decisions, entries to fold and readings for Bob to overturn stand in each unit's `body.md` or `folds.md`. None of it is Bob's word. To tell him sometime: nothing looks through a docket's documents for addresses by itself. **Names of documents that hold a home address may reach an AI** through `slice/assistant`: told to Arch.

## What was learned

- **A case's expected order mustn't rest on a listing that another landing changes** (2 January, withdrawn).
- **Where reader after reader finds more ways round, one plain rule takes the place of many** (2 January): for "Anybody can get it" it is who wrote a letter, and a writer is whoever gave any version of it.
- **Port #54's context was at half after about an hour and a half,** mostly by reading long outputs and diffs itself. Read less: a worker reads, and returns three lines.
- **What readers of traced cases missed in P1:** an answer that also holds what was removed, from which ids are gathered; `typeof x === "object"`, true of `null`; a guard two packages beneath; what is told where the record has no time; a made-up paper that the rules read otherwise than its writer thought. Each new case is held against these before it runs.
- **What is said of a government is read until a reading finds nothing that weighs;** a reader's own mend is read too.
- **A label in the signed form costs least before a first case is signed:** after that it needs a new version of the form (`n631f75tw`).
- **A quote from a ruling is looked up before something is said to follow from it:** is it Bob's text, or a session's reading? So `qtfmgtd6r` came to be asked.
- **A landing needs its own page `port/owed/<unit>.md`, with "Must act", before its list begins.** 1399 had none, and nine items would have read as "not stated".
- **The groups of a list can be split over several machines,** since passes are kept in the shared record. A group counts as passed once the other machine says so.
- **`canon merged --dry-run`, once before each landing:** "Must act" has one package to a line, `<package> <item>, ... -> none: why`; anything else reads as "not stated".
- **The canon joins a new flaw notice into an open one on the same item:** look at its "from" lines first.

## Holds

- **No AI is asked,** of any provider (item [1135](rulings/1135.md): "So stop testing until the AI tests have themselves been fully tested and debugged, and corrected."). What Bob allowed since has ended (item [1303](rulings/1303.md)).
- **Who says that a rule was broken** (items [990](rulings/990.md), [991](rulings/991.md), [995](rulings/995.md)): the evidence decides, and Civicsmith states what it shows; never a member, and it is never written that Civicsmith or a list decides.
- **No list is shipped as it stands:** the twelve are drafts that no person has checked ([1049](rulings/1049.md)).
- **Court orders** (items [727](rulings/727.md), [731](rulings/731.md)): nothing new is built to remove, withhold or destroy something because a court orders it. One document that is illegal to possess can still be destroyed in a published case (item [772](rulings/772.md)).
- **Nothing removes a whole follow, watch, request or sweep** (item [716](rulings/716.md)), nor a whole import from a register (item [799](rulings/799.md)).
- **Contracts near the limit of 100,000 bytes,** counted on claude/br-joint 62f0de3901: `slice/contradiction` 100,000, `slice/citing` 99,999, `kernel/store` and `slice/case-facts` 99,997, `intake/text` and `slice/plans` 99,996, `intake/capture`, `intake/sources` and `substrate/money` 99,995, `slice/project-stances` 99,987, `intake/interpretation` and `slice/determinations` 99,978, `ui/shell` 99,973, `substrate/obligations` 99,965, `substrate/analysis` 99,915 (99,997 on claude/br-limit-confirm), `slice/find` 99,911, `slice/filings` 99,790, `substrate/time` 99,627. Whoever opens one shortens its comments first; `slice/case-facts` and `ui/shell` are split before they grow, and `substrate/time` and `substrate/obligations` at their next opening after L.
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
| **To take the runs over** | From `claude/p54-scratch`, never merged. (1) Under your own scratchpad `S`, put what stands in `scratch/p54/` into `S/p18`, but the contents of its `units/` straight into `S/p19`; so the units' notes stand in `S/p19/units/`. (2) In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, replace with `sed` `/tmp/claude-0/s/176718746820/scratchpad` by `S`, and `session_018BhcefXe5k1coniM7KJVsq` by your session's id. (3) In `runs/save.sh` change p54 and "Port #54" to your number, and in `runs/worker.md` "Port #54"; begin your own list, `todo-p55.md`. (4) Bring the first paragraph of `runs/later.md`, to which every worker is sent, up to the hour. (5) The scripts name worktrees under `/home/user/`: make each with `runs/tree.sh` first |
| How a worker is started | With the Agent tool. Its prompt names `runs/worker.md` first, which binds it, then the unit, worktree, branch, what to read, what it closes, and what to return |
| `runs/once-list.mjs <worktree> <out folder> <list>` | Runs each line "package file" by `pnpm -w once`, lowest first, and stops at a failure; what passed isn't run again. `goon.sh <worktree> <unit> <list>` lets it go on after a mend; `failed.sh <unit>` prints the heart of each failure |
| `runs/groups.py`, `runs/list.sh <worktree> <unit> <groups file>` | The first makes a landing's groups, lowest first, from two outputs of `due.mjs`; the second runs each by one `pnpm check`, stops at a failure, and goes on when started again |
| `runs/save.sh`, `runs/saveloop.sh`, `runs/push.sh` | `save.sh` pushes the scratch to your branch, of `units/` the `.md` files and little else. `saveloop.sh` runs both others every 20 minutes: start it with `setsid`, again after each restart. `push.sh` pushes commits that GitHub lacks, but none with an open pull request |
| `runs/merge26.sh <pr> [<ids>]` | Merges by the rule of item 1005, and closes the notices named; give none, since Arch closes them after its folds. In the background; it ends with `MERGED`, `CONFLICT`, `CLOSED` or `CI FAILED`. Of a merge that the permission check refuses, tell Arch |
| `runs/words-all.mjs <worktree>`, `runs/due.mjs <worktree> <out.json>` | Every barred word at once; what each package's suite rests on (by the worktree's own tool): compare two worktrees |
| `runs/cifail.sh <pr>`; `runs/tree.sh <branch without claude/>` | What failed in `ci`; makes a worktree at `/home/user/<name>`, with its packages |
| Arch, the discussion session | It numbers decisions, folds and orders the merges, and makes Bob's private pages. Ask it for a number for each merge with code; send one line at each merge, with the entries to fold and the count of needless runs: [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md) |
