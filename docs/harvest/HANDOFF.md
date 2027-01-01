# Civicsmith re-architecture: handoff

> **First, until the weekly usage resets.** Bob, 1 January 2027, about 15:39 UTC, typed in chat to Arch #45 (as Arch told it): "The weekly quote usage is at 74%, with 20 hours before a reset. So I think it best that we complete the open items but not start any more until after the reset. The rest of the tokens will be spent on completing the work we're doing on the code/AI interface." As Arch reads it for Port: items 1396 with 1397 are finished and landed, then item 1399, which is begun, is finished; **item 1409, landing X and anything else not begun wait for the reset,** some 20 hours after that. Arch #44's answers to the four questions on 1399 stand in `units/br-1399/arch-at-landing.md` on `claude/p48-scratch`; they govern over the recommendations in `task.md`. Arch is #45 now (`session_01RAN5ekJy8VARBaTx8oDfBT`).

> **No test is run unnecessarily.** Bob, 29 December 2026, typed to Arch #30: "WHY are tests STILL being run unnecessarily??? You've been told in every possible way to not run tests unnecessarily." and "What I care about is that it stop - to the point that when I ask in the future whether tests are being run unnecessarily that truthful answer must always be: NO."
>
> Tests run only through the record: one file by `pnpm -w once test/x.test.ts` in the package's folder, a package by `pnpm check <package>`, each once on the same code; a hook refuses the ways round it. **`main` is taken in once, before the first run of a list, and never in the middle of it:** if `main` moves meanwhile, the list finishes on its own base, and `ci` tries the join. No run "to be sure", none on `main` or beside it, none after a merge of `main` for code that didn't change. A failed test isn't run again before its cause is found. A reader reads. `BOB_ASKED_FOR` is set only for a run that Bob asked for in his own words.
>
> **Gather first, then run once.** Every last reading and every mend, beneath a package too, is gathered before its one run. A new test is read line by line against the code first; the older cases, in the package and in those above it, are searched for the behavior that the unit changes. New cases go into a small test file of their own, which runs first by `once`, after its type check (`tools/build-cache/README.md`). Before a joined branch runs, `git log --no-merges <joint>..origin/<branch>` is empty for every branch it is made of. `runs/worker.md` says it all at its head.
>
> **The count, not yet no:** runs that needn't have been, before each landing's own list: 14 for item 1396, two for 1397, three so far for 1399. Port #48 had five of these, and each is a lesson below; the older ones: `units/br-rest-after/runs-avoidable.md`.
>
> **Learned on 1 January** (what came before stands in `runs/worker.md` and [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md)):
> (1) A new case runs only once the code beneath it is final: two files passed, then the code changed, and both were due again (1397 `numbers-from`, 1399-a `outcome-fell`).
> (2) Each act that a case makes is held against its op's refusals first: a public paper can't be limited to a project, and a determination can't rest on an edition that isn't the newest (1399-a `rules-over`).
> (3) An expected answer is read off the function that gives it: an opinion with a figure and no cite is a fault there (1399-b `uncited`).
> (4) A made-up value is one that the contract allows: "exact" is no value of `recomputed` (1396 `calculation-unfound`).

As of 1 January 2027, about 15:35 UTC, by Port #48 (`session_01RAN5emgnaMJQgx3JXzuvE6`, depth 42), for **Port #49, depth 43**, which Bob starts himself: he typed to Port #48 in chat on 1 January 2027, about 15:37 UTC: "Your context is 48% and your session depth quite high. Prepare a prompt for me to refresh you when you're ready.". **Arch** is Arch #45 (`session_01RAN5ekJy8VARBaTx8oDfBT`), **Port B** is Port B #30 (`session_01RAN5enP5jFdVedtms9pbW8`), or whoever follows them: `list_sessions` shows it. Port #44 is archived. **One page, replaced whole each time,** with no second "Now" section and no rule of process (488).

**Bob is back since about 14:40 UTC.** His words of 1 January, as Arch told them; the pages of 1403 to 1408 come to `main` with claude/arch44:
- **Item [1401](rulings/1401.md),** about 15:02 UTC, in chat to Arch #44: "Let's not do any more walks. Let's turn today's focus instead on improving the interface to AI models and closing out notices to get s clean build." **So no walk is started.** The work on AI is Port B's, by Arch's order; the notices are ours too. The limit of item 1313 is ended.
- **Item [1402](rulings/1402.md),** about 15:14, in chat to Arch #44: "There are elements of investigations that require knowing addresses, phone numbers, and email addresses. That information is kept in the record with other information. However that information is not published unless it's already public and is material to the case." Nothing new is built on "never kept", nor on a public document showing its addresses as they are.
- **Items 1403, 1404 and 1405,** 15:09, 15:16 and 15:18, in the viewer, each: "As recommended." 1403: words such as corrupt or liar stay stopped, as built. 1404: three steps in the guides, with 1398. 1405: a letter and a lawyer's packet don't count as published, and may give such a detail.
- **Item 1408,** about 15:26, in chat to Arch #44: "If whoever lands a change already knows which packages it covers, then why aren't they just producing notices for the packages it knows the change covers? That should be a standard part of the notice generation process." **So each landing's description names, for each entry that it changes, the packages that still owe something, one sentence each, or "none".** Every place that cites the entry (`canon cites <key>`) is looked at, and a sentence that became untrue is mended in the landing itself. Since 15:33 UTC (pull request 1470) the canon takes a fold only with `owes`: for each entry changed, added by a ref or retired, and each implements link, `{"package", "asks"}` or `[]`. So every row of a landing's `folds.md` names who owes.

**From item [1384](rulings/1384.md),** typed to Port #43 about 02:20 UTC and a few minutes later, this holds still: "Have the sessions refresh themselves at 50% or greater." "You have plenty of tokens - but don't waste them." "Questions should only be posted in the viewer, not here in the sessions." The hourly look at Arch's and Port B's sessions goes on, by a scheduled task that Port makes itself, until Bob or Arch ends it: is one blocked, failed or idle with work left; do Port's own workers, `ci` and runs move; how full is its context (at 42% nothing new, at 50% the handover). Nothing is approved in Bob's name, and where all is well nobody is told.

**Bob's word for the work,** typed to Port #30 on 29 December 2026, 02:27 UTC: "Under the guidelines provided in your last prompt, continue Civicsmith development, including the porting process and addressing the many notices that have built up since the last Port session ran." What it covers: item [1160](rulings/1160.md). Questions stand only in the viewer, and the work that doesn't hang on one goes on (item [1138](rulings/1138.md)).

**The look of 2 January is called off** (Arch, 15:02 UTC), and its scheduled task turned off. It was to show that a standing question tells, a day later and once, only the member who keeps it of a paper that somebody else brought in since: "Tar Lane" as something new, "potholes" as read by the assistant and labeled so. Nobody else was to see either, and the assistant was to have read that one paper alone (`units/walk-2/6/day-later.md`).

**Everything needed is on GitHub:** the branches named here, and the notes on `claude/p48-scratch`: `runs/` below is its folder `scratch/p48/runs/`, `units/` is `scratch/p48/units/units/`. What happened, newest last: `runs/todo-p48.md`; where it is newer than this page it governs. Read each head again with `git ls-remote origin 'refs/heads/claude/*'`.

## What is open, in the order in which it is done

1394 and 1395 are on `main`. The landings go **1396 with 1397, then 1398 (Port B's), then 1399, 1409, X.**

### 1. Items 1396 and 1397, one landing: claude/br-joint-1396-c a3307d65b3

Read, older cases searched, types green, and `main` with 1395 in it. **Its one list has begun:** 91 packages in 11 groups. `cure-beside` and `owners-told` of slice/filings have passed, so `n0np4jq45` and `ng7d9h8cg` close with the landing.

**State of the list:** groups 1 and 2 (19 packages) have passed, without a failure; **group 3 is next.** Port #48 ended the list there, between two groups, so that nothing was cut off.

**Another container takes it up so:** the worktree by `runs/tree.sh br-joint-1396-c`, then `runs/list.sh /home/user/br-joint-1396-c br-joint-1396 runs/groups.txt`, in the background. What passed is in the shared record and isn't run again. `main` isn't taken in meanwhile, and nobody touches a file there. `ui/shell`, `dist/bundler` and `e2e/journeys` are left to `ci`.

**After the list** (files in `units/br-joint-1396/`):
1. Write Arch right before the pull request is opened: it unlinks `y8zgab`, `07m27g`, `hpvkta` and `xcm3zz` from `g137f4`.
2. `canon package-keys` on slice/filing-facts and slice/filings; commit.
3. The pull request with `body.md`, as it stands (put your own session into its last line).
4. `runs/merge26.sh <pr>` WITHOUT ids: Arch folds first and closes by `ids.txt`, which names those that stay open, each with its reason (`nak7qjn3r` and `n8kzxc041` among them).
5. Tell Arch (head, count of avoidable runs) and Port B #30, which waits for our merge to run the list of 1398. Until then nothing that changes `pnpm-lock.yaml` goes onto `main`.

### 2. Item 1399: what the third walk found

Arch's words, which govern: `units/br-1399/task.md`; the drawing: `design.md`. The slices are built in two halves:
- **claude/br-1399-a f01c7b110d** (built to f23988fd65): an edition that states an outcome which the team no longer stands by (`account-1.md`, `left-1.md`). Read once, five of weight 2 mended in 41e283cdf3 (`read-1a.md`); that commit's own reader writes `read-1a-2.md`.
- **claude/br-1399-b 862f499edd** (built to b6303c187c): the letter (`account-2.md`, `left-2.md`).

**State of the readers:** both halves are read, nothing of weight 1. 1399-a stands at f01c7b110d (`read-1a-2.md`), 1399-b at 862f499edd (`read-1b.md`). **Each ends in a reader's own mend that nobody else has read, f01c7b110d and 87b9f8d2f2: a short reading of those two comes first.** Four questions are with Arch, at the end of `task.md`, each with the recommendation that is followed until it answers.

**Left, in this order:**
1. **First, on 1399-a: a paper removed for good** under a published outcome is told to the owners too, by Arch's word of 15:30 UTC at the end of `task.md`, which has the words and the places (`fellByPaper`, `ruleEnded`, `items.ts`, a case, a row in `folds.md`). Not built; then a reader.
2. **`small-counts.md`** (`nbn2tmtjf`, `nfngpj2vz`; some 230 lines), a builder's, once both halves are read, since it shares case-checks with one and filing-facts with the other. Arch's word at its end governs: a small number from a public list may stand in a case; a LETTER IS STOPPED by one from a list that wasn't public, as a case is, with the way on.
3. **Step U, the screens,** by part 0 of `design.md`: ui/matter, ui/published, ui/subjects; ui/projects, ui/document; then, on 1398's head, ui/action, ui/question, ui/find. Its screens are read: claude/sm-b29-rest f9c3dea7e1 is the base. Ask Port B's word for its screens first.
4. The join, a reading by somebody new, the older cases searched by reading, `folds.md` into the description with item 1408's list.
5. One list, once 1398 is on `main`. **A-18 is built last,** if there is room. Which notices close whole or in part: `design.md`, part 8.

### 3. Item 1409, right behind 1399

`contact-details.md` in `port/owed/` on claude/arch44 is the map. Two parts: (1) its landing 0, some 300 lines: e-mail addresses are found and held back or covered as telephone numbers are, in a case's own words, accounts, file names and web addresses; one at the domain of an office or organization that the record knows counts as its own. (2) Item 1405: before a letter is approved its writer is shown each detail found, and leaves it in or takes it out; a packet goes whole. What 1394 built in slice/filings and slice/counsel-packets, leaving such names out, goes again. **The rest of 1402 waits for Arch's order:** the check at the way out comes before anything is kept.

### 4. Landing X, by Arch's word (`units/after-1399/arch.md`, `page.md`)

- **`nj1rr41cy`,** who is told how a duty stood, with item 1297: after 1400; if that is late, X begins with the next. With a fixed limit in place of a measurement. `units/br-one-judge/design.md` is redrawn in two places first (`page.md`, 2 b).
- **Locked copies taken out for a lawyer** (items [1363](rulings/1363.md), [1366](rulings/1366.md), [1371](rulings/1371.md)), some 1,450 lines: `units/br-hold-subject/landing-4-design.md`, `landing-4.md`. The page decrypts by a small, known and audited library at a fixed version, never by cryptography of ours, shown against a known test vector in the one test file.
- **The table of a duty's acts** (`nk11dd1v5`), some 500 lines.
- **The comments on holds in 19 packages:** `comments.patch.md` is the patch, `looks.md` the reasons. With them the three looks that `closed.md` leaves open, and `nsnxvxy2k`.

### 5. Landing Y, and the report of a fault

**Y,** what a government is held to, and numbers of people by race and the like (items [954](rulings/954.md), 973), some 7,600 lines: **not begun without a word from Arch,** which has put its size to Bob. **The report of a fault** is Bob's (item [1113](rulings/1113.md), 28 December): "But I suggest that we add this capability later just before the first general release goes out."

### 6. After that

1. **What 1399 leaves of the third walk** (`design.md`, part 8; `units/walk-3/notices.md`): first `npgaz2y28`, which changes the signed text, so before a team's first case. Notices that are nobody's yet: `page.md`, 7.
2. **The acts that no screen asks for** (`units/walk/later.md`): a list that Bob sees before the trial installation.
3. **The proposed determination** ([1125](rulings/1125.md), [1127](rulings/1127.md), [1158](rulings/1158.md)) and **poor pages and tables read by AIs** ([1120](rulings/1120.md), [1122](rulings/1122.md)): with the work on AI. **Then** the trial installation, the full development release ([457](rulings/457.md)), real AIs ([459](rulings/459.md)).

The gap in `kernel/store` (`n8ntse084`, `n1yfy6w9a`) waits with court orders (items 727, 731). Two that destroy without asking a hold stay so, by Arch: unfinished uploads (`intake/gathering`) and a run's words over no project (`slice/assistant`, `7z23py`).

**Port B's now** ([`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md)): item 1398, the shell with our br-looking and br-save-once; the exchange with an AI; and item 1400, the ids of joined events with **the screen that joins them.** That screen never lands before two notices of ours are met, on `RuleUnshown` of slice/case-check-forms and `DraftEvent` of slice/case-drafts: we mend them, at a time agreed with Port B. Ask it before you open a package that stands on its page.

## The installer, and a real install

It is built (item [1279](rulings/1279.md)), against stand-ins alone. **Owed before a real install:**
- the two credentials by which it asks a copy which release it runs ([`OWED.md`](../engineering/slices/port/OWED.md), "The probe's credential"); until then it refuses to begin, and says so;
- a gateway's three other settings ([`br-installer.md`](../engineering/slices/port/owed/br-installer.md));
- **the ids of two permission groups at Cloudflare,** for AI gateways and for the secrets store: the one look that Bob allowed was refused (item [1320](rulings/1320.md)) and isn't tried another way. They are filled in at the trial installation; until then the button of item 1301 opens Cloudflare's page with nothing chosen, and the words beside it name both rights (`units/br-lasting-key/design.md`, §10);
- what only a real account shows (`units/br-installer/left.md`, `dist.md`); the memory it needs at a real size, a measurement proposed to Bob first (447). Small: `units/br-installer/READ-8.md`, b.

## Holds on publishing

**None stands by a ruling:** item 1300's ended with 1387, and item 1304 is met (1375). Asked before a first case all the same: `nj1rr41cy`. **And before a team's first real litigation hold:** the taking out of locked copies (item 1371).

**Before a team's first letter goes out as a file:** 1396 (`n0np4jq45`, weight 1: a letter that says a rule was broken, and not that the office put it right) and 1399 (`nvmz6sak3`, `nfngpj2vz`). **Before a team's first case:** 1396 (`n409stcen`, `n3njz16vz`) and 1399 (`nbn2tmtjf`), then `npgaz2y28`.

## Whose is what

**Port B's** page is [`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md). `claude/sm-b*` isn't changed by us. **Not ours** unless Arch says so: the exchange with an AI (`found/ai-*`, `fleet/agent`, `fleet/ai-tester`, `slice/answer-check`, `slice/run-kinds`, `slice/assistant`, `dist/ai-*`), `ui/ai`, `ui/question`, `slice/use-counts`, `substrate/datasets`, `kernel/work` with what item [1229](rulings/1229.md) changes; the tests of AI models (Arch's). Short messages about which files are whose, and what has landed, go straight to Port B; all else through Arch.

**We owe its `ui/question`,** or it builds them: "Plan what to do", the link to `/app/action-plan/<question>` (`owed/ui-plans.md`); and who else said that another answer does or doesn't speak against a claim (`VersionListed`; `owed/br-12a.md`).

**Ours when next opened:** comments in `slice/determinations`, `case-checks` and `filings` say "a frozen table of acts", which may also be events that a member picked (`ofActs`). **Of the rebuild,** each asked of Arch first: **12a,** the bridge comes out, and **12b,** the answer's names (`action-answers.md` and `determinations-answers.md` in [`contracts/`](../engineering/slices/contracts/), §8 of each); **11,** Oakland's four lists and California's drafts (`units/br-11/left.md`; [`br-6b2-part.md`](../engineering/slices/port/owed/br-6b2-part.md)). Still owed: [`br-10d.md`](../engineering/slices/port/owed/br-10d.md), [`br-10e.md`](../engineering/slices/port/owed/br-10e.md), [`br-route.md`](../engineering/slices/port/owed/br-route.md), and jobs 3 to 6 of [`repeated-reads.md`](../engineering/slices/port/owed/repeated-reads.md).

**Never merged:** `claude/walk-case`, `claude/walk-here`, `claude/walk-3`, `claude/br-people-lists`, `claude/br-people-2b`, `claude/br-next-read`, `claude/br-next-old2`; nor, by itself, a branch that a joint holds.

## For Arch

Decisions, entries to fold and readings for Bob to overturn stand in each unit's `body.md` or `folds.md`. None of it is Bob's word. To tell Bob sometime: nothing looks through a docket's documents for addresses by itself. **Names of documents that hold a home address may reach an AI** through `slice/assistant`: told to Arch, which has it in unit 9.

## What was learned

- **What is said of a government is read until a reading finds nothing that weighs;** a reader's own mend is read too.
- **`canon merged --dry-run`, once before each landing:** an owed page's "Must act" has one package to a line, `<package> <item>, ... -> none: why`; anything else reads as "not stated".
- **`merge26.sh` closes every id it is given,** commas between. The canon joins a new flaw notice into an open one on the same item, so look at its "from" lines first.

## Holds

- **No AI is asked,** of any provider (item [1135](rulings/1135.md): "So stop testing until the AI tests have themselves been fully tested and debugged, and corrected."). What Bob allowed since has ended (item [1303](rulings/1303.md)).
- **Who says that a rule was broken** (items [990](rulings/990.md), [991](rulings/991.md), [995](rulings/995.md)): the evidence decides, and Civicsmith states what it shows; never a member, and it is never written that Civicsmith or a list decides.
- **No list is shipped as it stands:** the twelve are drafts that no person has checked ([1049](rulings/1049.md)).
- **Court orders** (items [727](rulings/727.md), [731](rulings/731.md)): nothing new is built to remove, withhold or destroy something because a court orders it. One document that is illegal to possess can still be destroyed in a published case (item [772](rulings/772.md)).
- **Nothing removes a whole follow, watch, request or sweep** (item [716](rulings/716.md)), nor a whole import from a register (item [799](rulings/799.md)).
- **Contracts near the limit of 100,000 bytes,** counted on claude/br-joint-1396-c a3307d65b3: `intake/sources` 99,999, `slice/case-facts` 99,998, `kernel/store` 99,997, `intake/text` and `intake/interpretation` 99,996, `intake/capture` 99,995, `slice/plans` and `slice/contradiction` 99,994, `slice/assistant` 99,993, `substrate/norms` 99,991, `ui/shell` 99,985, `slice/citing` 99,962, `slice/project-stances` 99,959, `substrate/money` 99,841, `substrate/obligations` 99,671, `substrate/analysis` 99,617, `slice/determinations` 99,599. **Over it already, on `main` too:** `slice/find` 101,118 (99,761 with 1398). `slice/filings` has room: 83,696, and 90,087 with 1399. Whoever opens one shortens its comments first; `substrate/norms` and `slice/case-facts` are due to be split.
- **Never start** the old runs of workflows (`waveNN-pieces.js`, `six-pieces.js`, `small-p2*`, `wizard-scripts`): they are done.

## With Bob

**Open in the viewer,** all three Arch's, on item 1402: `qn6gvf6gh` (addresses in a case's copy of a public document), `qhr9kr03j` (in a whole register brought in), `qgknc87aw` (a sender's own, in an answer to a case). Nothing in hand waits for them. To look: `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs questions`. That something waits for him is written only with his own words, and where he typed them (item 1160). What is decided in his absence goes there as a question of its own.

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
| **To take the runs over** | From `claude/p48-scratch`, never merged. (1) Under your own scratchpad `S`, put what stands in `scratch/p48/` into `S/p18`, but the contents of its `units/` straight into `S/p19`; so the units' notes stand in `S/p19/units/`. (2) In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, replace with `sed` `/tmp/claude-0/s/578150189813/scratchpad` by `S`, and `session_01RAN5emgnaMJQgx3JXzuvE6` by your session's id. (3) In `runs/save.sh` change p48 and "Port #48" to your number, and in `runs/worker.md` "Port #48"; begin your own list, `todo-p49.md`. (4) Bring the first paragraph of `runs/later.md`, to which every worker is sent, up to the hour. (5) The runners `run-br-*.mjs` name worktrees under `/home/user/`: make each with `runs/tree.sh` first |
| How a worker is started | With the Agent tool. Its prompt names `runs/worker.md` first, which binds every worker, then the unit, the worktree, the branch, what to read, what it closes, and what to return |
| The units' notes | `units/walk/` for the first walk, `units/walk-2/`, `units/walk-case/`, `units/walk-3/`; `units/br-*/` for the rebuild |
| `runs/go.sh <unit>`, with `runs/run-<unit>-run.mjs` | Begins a unit's list, and lets it go on after a mend: what passed isn't run again. After a failure nothing more begins. `pnpm check` waits its turn by itself (1374), so no other limit is used. `plan` as the runner's argument prints the order and runs nothing |
| `runs/once-list.mjs <worktree> <out folder> <list>` | Runs each line "package file" by `pnpm -w once`, lowest first, and stops at a failure; what passed isn't run again. `goon.sh <worktree> <unit> <list>` lets it go on after a mend; `failed.sh <unit>` prints the heart of each failure |
| `runs/groups.py`, `runs/list.sh <worktree> <unit> <groups file>` | The first makes a landing's groups, lowest first, from two outputs of `due.mjs`; the second runs each by one `pnpm check`, stops at a failure, and goes on from there when started again. 1396's list runs so |
| `runs/watch.sh <unit>` | Ends when that list has ended or stopped, and prints how. Start it in the background |
| `runs/save.sh`, `runs/saveloop.sh`, `runs/push.sh` | `save.sh` pushes the scratch to your branch, of `units/` the `.md` files and little else. `saveloop.sh` runs it every 20 minutes, and `push.sh` with it: start it with `setsid`, again after each restart of the container. `push.sh` pushes your branches' commits that GitHub lacks, but none with an open pull request |
| `runs/merge26.sh <pr> [<ids>]` | Merges by the rule of item 1005, and closes the notices named; give none, since Arch closes them after its folds. Run it in the background; it ends with `MERGED`, `CONFLICT`, `CLOSED` or `CI FAILED`. Of a merge that the permission check refuses, tell Arch |
| `runs/after.sh <pr waited for> <pr> [<ids>]` | Waits until the first is merged, then runs `merge26.sh` for the second |
| `runs/words-all.mjs <worktree>`, `runs/due.mjs <worktree> <out.json>` | Every barred word at once; what each package's suite rests on (now by the worktree's own tool): compare two worktrees, and spare what is due for no changed behavior |
| `runs/cifail.sh <pr>`; `runs/tree.sh <branch without claude/>` | What failed in `ci`; makes a worktree at `/home/user/<name>`, with its packages |
| Bob's private pages | Arch's to make and update: [`port-state-notes.md`](port-state-notes.md) |
| Arch, the discussion session | It numbers decisions, folds, and orders the merges: ask it for a number for each merge with code, and send one line at each merge with the entries to fold and the count of avoidable test runs. [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md) says who hands over to whom |
