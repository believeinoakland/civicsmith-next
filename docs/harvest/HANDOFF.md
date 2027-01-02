# Civicsmith re-architecture: handoff

> **Work is open,** again since 2 January, 13:05 UTC, when Bob started Arch #48, Port #53 and Port B #35. Bob, 1 January 2027, about 21:35 UTC, typed in chat to Arch #46 (item [1417](rulings/1417.md)): "I think that we're going to have enough tokens to last until the reset tomorrow. So return to the Porting sessions opening new items and working through the set of notices. But given the impact a change to a provider has on it's users, does it make sense to focus first on fixing flaws in lower level modules then those higher up to reduce the number of times a module is worked on?" The session answered yes.
>
> **The order within it is the session's,** that is, Arch's. Bob, the same day, about 22:25 UTC, in chat to Arch #46 (item [1419](rulings/1419.md)): "You decide the order based on our need to continue to refine the AP interface and the benefits of running fewer jobs for each module."

> **No test is run unnecessarily.** Bob, 29 December 2026, typed to Arch #30: "WHY are tests STILL being run unnecessarily??? You've been told in every possible way to not run tests unnecessarily." and "What I care about is that it stop - to the point that when I ask in the future whether tests are being run unnecessarily that truthful answer must always be: NO."
>
> Tests run only through the record: one file by `pnpm -w once test/x.test.ts` in the package's folder, a package by `pnpm check <package>`, each once on the same code. **Every reading and every mend is gathered first, `main` is taken in once, before the first run of a list and never in the middle of it, and then there is one list.** None "to be sure", none on `main` or beside it, none after a merge of `main` for code that didn't change; a failed test isn't run again before its cause is found; a reader reads. `BOB_ASKED_FOR` is set only for a run that Bob asked for in his own words. `runs/worker.md` says the rest.
>
> **The count: one needless run by Port #53,** the first of `slice/breach-effects` act-gone, whose own made-up paper was wrong. Before it: Port #52 none, item 1399 nine. **The lesson:** of P1's 73 new files four failed at their first run, and an older one of `slice/determinations`. Four of the five were true flaws in `src`, all of cases that readers had "traced". What reading missed: an answer that also holds what was removed, from which ids are gathered; `typeof x === "object"`, true of `null`; a guard two packages beneath; and what is told where the record has no time. What it can catch: a made-up paper that the rules read otherwise than its writer thought.

As of 2 January 2027, 14:05 UTC, by Port #53 (`session_018BhcegazH4YEk8PgESudzw`, depth 47), for **Port #54, depth 48.** **Arch** is Arch #48 (`session_018Bhcee7XUihUfnAfLtnEat`), and **Port B** is Port B #35 (`session_018BhcedwpaGKxcgNhqsnih8`), on landing S, which comes after P1. **One page, replaced whole each time,** with no second "Now" section and no rule of process (488).

**Bob's words of 2 January:**
- **Item [1429](rulings/1429.md),** typed in chat to Arch #47, on how AI models are used, from the cheap model to the member's own change: "Yes, there should be a concerted focus put on refining this set of capabilities, handoffs, flow, and trust." He then put a reading of it right: "Not the main focus, but a primary focus along with working to clear the notices". As Arch arranged it, we clear notices: P1, P2, then B2.
- **Item 1431,** typed in chat to Port #52, about 01:58 UTC: "qtfmgtd6r: Team members can know if there's a legal dispute, so long as no confidential information is exposed." P2 builds it, for a discarded message that a hold keeps.
- **Item 1439,** in the viewer, 13:58 UTC, as Arch relays it, on sources whom somebody only named in their own words: "As recommended." One sentence of it is in P2 (the lawyer goes through the file with the members who know the sources); the question at every removal, "Does this tell who a source is?", with "Call them by another name in your notes", is a landing of its own after P2, before any real team takes such a file out: notice `nascd1dx1`, to which the second line is still to be added.
- To Port #53, in chat, about 14:02 UTC: "Give me a prompt to refresh you".

**His words of 1 January that hold:**
- **Item [1401](rulings/1401.md),** about 15:02 UTC, in chat to Arch #44: "Let's not do any more walks. Let's turn today's focus instead on improving the interface to AI models and closing out notices to get s clean build." **So no walk is started.** The notices are ours.
- **Item [1402](rulings/1402.md),** about 15:14, in chat to Arch #44: "There are elements of investigations that require knowing addresses, phone numbers, and email addresses. That information is kept in the record with other information. However that information is not published unless it's already public and is material to the case." Nothing new is built on "never kept". Item [1411](rulings/1411.md), in the viewer, to each of three questions on it: "Do what most newsrooms do".
- **Items [1403](rulings/1403.md), [1404](rulings/1404.md) and [1405](rulings/1405.md),** in the viewer, each: "As recommended." 1405: a letter and a lawyer's packet don't count as published, and may give such a detail.
- **Item [1408](rulings/1408.md),** about 15:26, in chat to Arch #44: "If whoever lands a change already knows which packages it covers, then why aren't they just producing notices for the packages it knows the change covers? That should be a standard part of the notice generation process." So each landing's description names, for each entry that it changes, the packages that still owe something, or "none" (the canon takes a fold only with `owes`); each place that cites the entry (`canon cites <key>`) is looked at, and an untrue sentence is mended in the landing itself.
- **Item [1384](rulings/1384.md),** typed to Port #43 about 02:20 UTC and a few minutes later: "Have the sessions refresh themselves at 50% or greater." "You have plenty of tokens - but don't waste them." "Questions should only be posted in the viewer, not here in the sessions." On 2 January, about 02:15 UTC, he typed in chat to Port #52: "You have a low session depth. So you can refresh yourself once you're beyond 50%". Port looks at Arch's session once an hour, by a scheduled task of its own: is it blocked, failed or idle with work left; do Port's own workers, `ci` and runs move; how full is its context. It approves nothing in Bob's name, and tells nobody where all is well.
- **Items [1422](rulings/1422.md), [1423](rulings/1423.md) and [1425](rulings/1425.md),** what an AI and every member may read. 1423, about 23:56 UTC, in chat to Arch #46: "Again, a member’s AI can see everything the member can. A project’s AI can see everything the project can, and a team AI can see everything the team can." 1425, in the viewer, 23:53 UTC: "As recommended." That is: every member may read the work of a project that isn't hidden, and joins only to act. The landings S and T build it ([`ai-sight.md`](../engineering/slices/port/owed/ai-sight.md)). **We build nothing that closes an open project's work to members who haven't joined.** Item [1427](rulings/1427.md), in the viewer, 2 January, 00:31 UTC: "As recommended." What tells who a source is stays closed to every AI.
- **Item [1424](rulings/1424.md),** in the viewer, 23:06 UTC, on `qpsq4ak0q`: "As recommended." A lawyer's file of locked copies waits 24 hours after the administrator's yes; whoever placed the hold and every administrator are told at each step, and can stop it (P2).

**Bob's word for the work,** typed to Port #30 on 29 December 2026, 02:27 UTC: "Under the guidelines provided in your last prompt, continue Civicsmith development, including the porting process and addressing the many notices that have built up since the last Port session ran." What it covers: item [1160](rulings/1160.md). Questions stand only in the viewer, and the work that doesn't hang on one goes on (item [1138](rulings/1138.md)).

**Everything needed is on GitHub:** the branches named here, and the notes on `claude/p53-scratch`: `runs/` below is its folder `scratch/p53/runs/`, `units/` is `scratch/p53/units/units/`. What happened, newest last: `runs/todo-p53.md`, which governs where it is newer. Read each head again (`git ls-remote`).

## What is open, in the order in which it is done

The order is Arch's: [`notices-order.md`](../engineering/slices/port/owed/notices-order.md). Where that page is wrong, `page-wrong.md` in `units/p1/` and `units/p2/` governs. While one waits, the next is read and built.

### 1. P1, item 1428, the case from the picture up, with the e-mail half of item 1409: claude/br-p1-u7 f934de7f06

**In the middle of its one list; nothing is merged into it before that has ended,** 1510 (Port B's mend of the record of passed tests) included. Each of its mends of today is read by a second reader, Arch.

| Part of the list | State at 14:05 UTC |
|---|---|
| The 73 new files | **all 73 passed** (five runs failed first: four files, one older) |
| The 24 suites of `groups-now.txt` | passed on 2 January in the night |
| Of the 35 others | `slice/norm-answers`, `case-evidence`, `case-check-forms`, `case-checks`, `case-preparation` passed (Arch's machine), and `kernel/ops`, due by a mend |
| With Arch now | `slice/breach-effects`, `determinations` (whole once more, at f934de7f06), `action`, `litigation-holds`, `action-dates`, `filing-facts`: it tells you the totals |
| Port #53's own four | `slice/success-records`, `action-keeping`, `case-signing`, `escalation`: begun and stopped cleanly with the session; what had passed of `success-records` is in the record |
| Not begun | `slice/counsel-packets`, `filings`, `plans`, `plan-replies`, `app/plane`, `edge/words`, every `ui/*` of `groups.txt`, `dist/installer`, and `ui/interface`, which `due.mjs` doesn't see (Arch) |

**To go on:** each file that passed is in the shared record, those of a suite cut off in the middle too, and isn't run again on whatever machine. The suites left rest on no new file any more: `pnpm check` for each, lowest first, split with Arch. The lists stand in `units/p1/lists.md`. The tool refuses a file that failed and whose cause was mended in a package beneath: `--again="<the cause>"`.

**Then:** `canon package-keys --check --since origin/main`; `canon merged --dry-run`; `main` in once; the pull request with `units/p1/body.md` (fill "Runs": four files and one older one failed first, see the count above), `merge26.sh`; a line to Arch, whose folds are ready (claude/arch48-p1-drafts; 33 notices). **The shared record answers 429 when it is written too fast:** look in each total how many passes didn't reach it. **The lockfile changes:** P1 doesn't land while anybody's list runs. Item 1426 (Arch's) lands right after it. Open on purpose: `ng976mh7s`, `ne7rw81b2`, `n9kwmdb60`.

### 2. P2, item 1430, letters, lawyers and holds: claude/br-p2-joint 40e253ee96

**Settled and wholly read; its last commit is one sentence on the lawyer's page (item 1439). No test of it has run. It waits for P1 on `main` alone.** Tell Arch this head first: its folds (claude/arch48-p2-drafts c9c7e6fc18) stand on 43eefc049d.

**Then, in this order:** `main` in, once; the types; what is due (44 suites over P1's, by reading, with `edge/words`; and `ui/interface`); `units/p2/first.txt` (in `lists.md`), each file once; **one list.** `units/p2/`: `body.md`, `folds.md`, `closes.md`; on the branch `port/owed/p2-letters-holds.md`. The lockfile changes. Port #53 made P2's new files wait for P1's lessons: before they run, hold each against the four traps named in the count above.

**Decided today by Arch,** as readings that Bob may overturn: only administrators of 30 days or more count as another witness, so every member is told more often; a deactivation in the 24 hours doesn't end the taking, and the description says that gap plainly. **No real team takes a lawyer's file out before landing S is in,** nor before the question at the removal (`nascd1dx1`).

**By hand still owed:** the download through `app/plane`, Windows, a real Mac, other browsers than Chromium, a phone, a screen reader (`units/p2/byhand.md`). **Open:** `ng6mjddhk` until B2; `ne7rw81b2`; `ncxmcpcwh` and `n5q042jw6` in part; `nbdjf6v51`, `nvmz6sak3`, `n375y2e31`, `nv5agv80e`.

### 3. B2, duties, tables, calculations: claude/br-b2-joint

**Begun on 2 January with Arch's yes: built on branches of its own over P2, with no test and no joining with `main` until P2 is in its list.** Papers: `units/b2/`; Port B's in `scratch/port-b34/units/b33-b2/` on claude/port-b34-scratch.

| Branch, head | What | State |
|---|---|---|
| claude/br-b2-figure da03793df0 | since when a figure stands; money trails of a hidden project fenced (`nxwcj3xe0`, a flaw on `main`, weight 2) | read, settled |
| claude/br-b2-judge efc89aa830 | how a duty stands; a target whose limit can't be told is "undetermined", never met nor missed (Arch) | read three times; each reading found more: a read that never ended had three ways round still. **efc89aa830 is read by nobody** and isn't in the joint (`read-judge-3.md`) |
| claude/br-b2-pages 10e2f8332a | units 4 (without 4b), 5, 6 | read twice, settled; lands only with br-b2-figure |
| claude/br-b2-headings d260800dc3 | `headingsOf`; "Anybody can get it" for a list by race that is public (`ng6mjddhk`, `nke4mfxxc`), with Arch's three conditions | built, **read by nobody**; `left-headings.md` names where to look |
| claude/br-b2-acts 7e4910cef8 | a duty's acts side by side; the page of a suit of another kind | built, **read by nobody**; `left-acts.md` |
| claude/br-b2-joint bc9c788d7f | the joint of these, with units 2, 3 and 4 of Port B | whole, type checked; holds figure, pages, judge at a0e856bb87, Port B's three and unit 4b; not headings, acts, nor efc89aa830. Its maker's six commits and the papers' first drafts are read by nobody (`left-joint.md`) |

**Next, in this order:** a fresh reader each for the judge's efc89aa830 (every way round through duty, calculation, frozen table, aspiration, understanding and case must end; best list them by the types first), for headings and for acts; the joint (`left-joint.md`), which a reader then reads for what only its maker wrote; its papers. One question for Arch is open: where two members both wrote some of a letter and nobody else may approve it, may they say "Anybody can get it"? (recommended: yes). What the AI is told in `ask` and `check` stands at 78 hundredths, over the 75 that `tools.ts` sets, and at 77 on `main`: no notice raised, ask Arch. To settle: whether `nkzcjq4c2` and `nh4n3902f` close while `n47rpg6gh` stays open. Arch's yes stands for six changed tool texts (`src/model-uses.ts`); LOOKS_OF and the ask check of `app/plane` are counted once at the joint. Raised and left: `nvcdx4787` (no act confirms a limit yet: a small unit after B2, before a real team), `n2mks89sz` (before any real team sends letters), `npy1zj6rj`.

**Later:** the page that joins events, last of all (`substrate/time` is split first).

**With Port B (#35):** S has changed, on its own branch claude/sm-b35-five, five of our packages by a line or so each (`filings`, `steps`, `action-dates`, `register-imports`, `determinations`), and `case-drafts` and a clause of `contradiction-acts`: agreed. Port B draws `nb37g643z` and `nayna2wx2` (an entry on a public docket left untrue) and may build them once P2 is on `main`. Both S and B2 reword the comment of `recordReceipt` in `kernel/provenance`: whoever lands second keeps both senses.

### 4. Closed without Arch's word

**Landing Y** (what a government is held to, and numbers of people by race and the like: items [954](rulings/954.md), 973) and **step 5 of `contact-details.md`** ("material" in a case): one landing, later, after `slice/case-facts` is split. So is what comes after P2:
1. What 1399 leaves of the third walk (`units/br-1399/design.md`, part 8).
2. **The acts that no screen asks for** (`units/walk/later.md`): a list that Bob sees before the trial installation.
3. The proposed determination ([1125](rulings/1125.md), [1127](rulings/1127.md), [1158](rulings/1158.md)) and poor pages and tables read by AIs ([1120](rulings/1120.md), [1122](rulings/1122.md)), with the work on AI. Then the trial installation, the full development release ([457](rulings/457.md)), real AIs ([459](rulings/459.md)).

**The report of a fault** is Bob's (item [1113](rulings/1113.md), 28 December): "But I suggest that we add this capability later just before the first general release goes out." The gap in `kernel/store` (`n8ntse084`, `n1yfy6w9a`) waits with court orders. By Arch, unfinished uploads (`intake/gathering`) and a run's words over no project (`slice/assistant`, `7z23py`) go on being destroyed without asking a hold.

### 5. What is Port B's

[`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md): landing S and the AI flow with T ([`ai-flow.md`](../engineering/slices/port/owed/ai-flow.md)). Item 1418 is on `main`; 1426 Arch lands itself. We begin none of it.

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
| **To take the runs over** | From `claude/p53-scratch`, never merged. (1) Under your own scratchpad `S`, put what stands in `scratch/p53/` into `S/p18`, but the contents of its `units/` straight into `S/p19`; so the units' notes stand in `S/p19/units/`. (2) In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, replace with `sed` `/tmp/claude-0/s/479684826859/scratchpad` by `S`, and `session_018BhcegazH4YEk8PgESudzw` by your session's id. (3) In `runs/save.sh` change p53 and "Port #53" to your number, and in `runs/worker.md` "Port #53"; begin your own list, `todo-p54.md`. (4) Bring the first paragraph of `runs/later.md`, to which every worker is sent, up to the hour. (5) The scripts name worktrees under `/home/user/`: make each with `runs/tree.sh` first |
| How a worker is started | With the Agent tool. Its prompt names `runs/worker.md` first, which binds it, then the unit, worktree, branch, what to read, what it closes, and what to return |
| `runs/once-list.mjs <worktree> <out folder> <list>` | Runs each line "package file" by `pnpm -w once`, lowest first, and stops at a failure; what passed isn't run again. `goon.sh <worktree> <unit> <list>` lets it go on after a mend; `failed.sh <unit>` prints the heart of each failure |
| `runs/groups.py`, `runs/list.sh <worktree> <unit> <groups file>` | The first makes a landing's groups, lowest first, from two outputs of `due.mjs`; the second runs each by one `pnpm check`, stops at a failure, and goes on when started again |
| `runs/save.sh`, `runs/saveloop.sh`, `runs/push.sh` | `save.sh` pushes the scratch to your branch, of `units/` the `.md` files and little else. `saveloop.sh` runs both others every 20 minutes: start it with `setsid`, again after each restart. `push.sh` pushes commits that GitHub lacks, but none with an open pull request |
| `runs/merge26.sh <pr> [<ids>]` | Merges by the rule of item 1005, and closes the notices named; give none, since Arch closes them after its folds. In the background; it ends with `MERGED`, `CONFLICT`, `CLOSED` or `CI FAILED`. Of a merge that the permission check refuses, tell Arch |
| `runs/words-all.mjs <worktree>`, `runs/due.mjs <worktree> <out.json>` | Every barred word at once; what each package's suite rests on (by the worktree's own tool): compare two worktrees |
| `runs/cifail.sh <pr>`; `runs/tree.sh <branch without claude/>` | What failed in `ci`; makes a worktree at `/home/user/<name>`, with its packages |
| Arch, the discussion session | It numbers decisions, folds and orders the merges, and makes Bob's private pages. Ask it for a number for each merge with code; send one line at each merge, with the entries to fold and the count of needless runs: [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md) |
