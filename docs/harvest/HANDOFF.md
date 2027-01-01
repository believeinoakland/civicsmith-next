# Civicsmith re-architecture: handoff

> **No test is run unnecessarily.** Bob, 29 December 2026, typed to Arch #30: "WHY are tests STILL being run unnecessarily??? You've been told in every possible way to not run tests unnecessarily." and "What I care about is that it stop - to the point that when I ask in the future whether tests are being run unnecessarily that truthful answer must always be: NO."
>
> Tests run only through the record: one file by `pnpm -w once test/x.test.ts` in the package's folder, a package by `pnpm check <package>`, each once on the same code; a hook refuses the ways round it. **`main` is taken in once, before the first run of a list, and never in the middle of it:** if `main` moves meanwhile, the list finishes on its own base, and `ci` tries the join. No run "to be sure", none on `main` or beside it, none after a merge of `main` for code that didn't change. A failed test isn't run again before its cause is found. A reader reads. `BOB_ASKED_FOR` is set only for a run that Bob asked for in his own words.
>
> **Gather first, then run once.** Every last reading and every mend, beneath a package too, is gathered before its one run. A new test is read line by line against the code first; the older cases, in the package and in those above it, are searched for the behavior that the unit changes. New cases go into a small test file of their own, which runs first by `once`, after its type check (`tools/build-cache/README.md`). Before a joined branch runs, `git log --no-merges <joint>..origin/<branch>` is empty for every branch it is made of. `runs/worker.md` says it all at its head.
>
> **On Port #41's own account the truthful answer was not yet no: eight needn't have been: three suites in `ci` (`ui/shell`, `intake/sources`, `edge/words`), each since an older case or a made-up page was missed in reading, and five single test files.** What was learned:
> 1. **Where an op newly refuses somebody, or answers otherwise, every call of it in every case file is held against who calls it,** helpers among them: an older case missed costs a whole suite.
> 2. **A sentence of an item with a placeholder, or a new item kind,** goes into the list of `packages/edge/words/test/say.test.ts` too. A made-up act on `ui/shell`'s test pages whose op has no words needs a `label`.
> 3. **`once` comes last:** a file that ran before its package changed again, or before `main` was taken in, runs twice.
> 4. **Each made-up argument is held, field by field, against the op's own parser in `src`,** and what a test's made-up program answers against what the real op does: no suite had seen that no file could be added (item 1340).
> 5. **Before a list begins, every source file is read as Node reads it:** `git ls-files 'packages/**/*.ts' | grep -v /test/ | node --no-warnings runs/parse.mjs`. A file that failed by a fault beneath runs again, once that is mended, by `--again="<cause>"`.

**The exchange with an AI is being designed anew** (items [1307](rulings/1307.md) to [1317](rulings/1317.md), [1325](rulings/1325.md)). Until Arch says otherwise ([1313](rulings/1313.md); the limit is Arch's), nothing new is built or mended in `found/ai-gate`, `fleet/agent`, `fleet/ai-tester`, `slice/answer-check`, `slice/run-kinds`, `slice/assistant`, `dist/ai-*`, nor in what an AI is told or answers, wherever it stands. Notices there wait; of one that shows somebody what they may not see, tell Arch.

As of 31 December 2026, about 23:24 UTC, by Port #41 (`session_01RAN5emKvT8Q7vMy4fiw4ew`, depth 35), for **Port #42, depth 36**, which Port #41 starts itself (item [1137](rulings/1137.md)). **Arch** is Arch #39 (`session_01RAN5eorBB2rWE1yLod85f6`), **Port B** is Port B #22 (`session_01RAN5eoMw4fbEMeUfsYXoMG`), or whoever follows them: `list_sessions` shows it. **One page, replaced whole each time,** with no second "Now" section and no rule of process (488).

**Bob's word for the work,** typed to Port #30 on 29 December 2026, 02:27 UTC: "Under the guidelines provided in your last prompt, continue Civicsmith development, including the porting process and addressing the many notices that have built up since the last Port session ran." What it covers: item [1160](rulings/1160.md). Questions go into the viewer, and the work that doesn't hang on one goes on (item [1138](rulings/1138.md)).

**Everything needed is on GitHub:** the branches named here, and the notes on `claude/p41-scratch`: `runs/` below is its folder `scratch/p41/runs/`, `units/` is `scratch/p41/units/units/`. What happened, newest last: `runs/todo-p41.md` (hours UTC); where it is newer than this page it governs. Read each head again with `git ls-remote origin 'refs/heads/claude/*'`. **Landed since the last page:** the mend that lets a file be added (1399), three leaks (1404); of Port B 1389, 1393, 1397, 1400, 1401, 1407.

## What is open, in the order in which it is done

The order is Bob's, item [1255](rulings/1255.md), and Arch's within it (31 December, 22:45 and 22:48 UTC): what is falsely said of a government, and who may see what, goes first; the walk's mends go before the case. For each unit, `units/<folder>/` has `left.md` with its list of runs, `body.md`, the pull request's description, and `ids-final.txt`, the notices that it closes, for `merge26.sh`.

### 1. The first internal walk: done

Walked on 31 December, 20:52 to 22:40 UTC, on one fixed commit: 71 of 71 screens, all but the case and H, the AI's screens. **162 of 171 findings stand, in 63 notices:** 13 untrue of a government, a court or a named person, 25 by which a member is stuck, 98 misleading, 26 drawn badly. Read `units/walk/summary.md` and `notices.md` (by package, with cause, size and who mends it); `later.md` has what is still to be walked, a day later and after the mends. The pictures that a mend is read against: `units/walk/pictures/`.

**On `main` since:** a file can be added again (1399, item 1340); three leaks (1404, item [1343](rulings/1343.md)).

### 2. The joint of the walk's mends

**`claude/br-walk-joint`** (`d1297fee89`), one landing of four branches: words and days that a paper doesn't have (`br-walk-words`), Find (`br-walk-find`), papers and sources (`br-walk-keeping`), named persons (`br-walk-people`). It closes 13 notices, five of them of the gravest. The whole type check passes; no suite has run on it. Find, papers and persons are read to the end.

**Left, by `units/br-walk-joint/left.md`:** a fourth reader for the words' last five commits, since each of three readings found something that weighed (who is told as overdue, what letters and cases say), and on until one finds nothing; `origin/main` in, once; the new files by `once`; the pull request, whose suites `ci` runs; `merge26.sh`. Then tell Port B, whose "money" waits for it, and Arch.

### 3. Port B's part of the walk

**"Money"** (`claude/sm-b22-money`: `substrate/money`, `money-sums`, `analysis`, `ties`, `organisations`, `found/calc`, `ui/subjects`), after our joint, since it draws the mark by `units/br-walk-words/mark.md`; and **"replies"** (`claude/sm-b22-replies`: `slice/action-dates`, `understanding`, `filings`, `action`, `escalation`, `ui/action`, `ui/home`, `ui/question`, `ui/shell`). It also mends whom an order binds, in `substrate/norm-binding`, by a paper read blind first. **It is told when our joint is on `main`:** then it looks at what action-dates, escalation and understanding say of a due day that isn't in its passage, and draws `ngr6pbg2n` in `ui/find`.

### 4. Then, by Arch's order

1. **A paper for item [1349](rulings/1349.md), read blind, before any code:** a litigation hold goes by the subject of its dispute. It touches some forty packages: look first for the one place below them that can answer it. It settles B18, the forty refusals and `n02grms00`, and frees two acts that wait for it: removing one's own account for good, and a source's link to the wrong person (`units/br-walk-keeping/left.md`).
2. **The walk's findings of weight 2 that are left,** and with them one paper: "not known", or "nobody looked", is told as "no" or as a fact (F4, D27, E1, E2, E21, B19). The paper says what a package has to answer so that a screen can't tell the two apart wrongly; no new check for it.
3. **Item [1348](rulings/1348.md):** a certificate that an office handed to a member counts, once they say from whom and on what day and a second member agrees; what rests on it says so, in a published case too; not in a team of one.
4. **The rest of the walk, one landing a screen,** so that each suite runs once: `ui/matter`, `ui/projects`, `ui/entry`, `ui/settings`, `ui/assets`, `ui/wizards`. `nbmr4bwz5` touches words of the wizards that Bob approved: Arch is written what changes and tells him, and nothing of it is built before.
5. **The acts that no screen asks for** (`units/walk/later.md`): a list that Bob sees before the trial installation.

### 5. The case: one stack, one landing

**`claude/br-case`** (tip `bb460f4f23`) holds 13 part C, 6c, 15, item [1300](rulings/1300.md), `claude/sm-b20-drafts` and "what a hidden record tells". Types pass; **no test has run on what is the case's own.** All its parts are read to the end but the last: of "what a hidden record tells" the first reader read everything on 31 December and mended much that weighed.

1. **A second reader** for `d7425061b3`, `54ad0d594b`, `574da4b72f`, `c3e478de93`, `f280cecc75`, `bb460f4f23`: `slice/case-checks` `src/moved.ts` first, then `dutyIn`, then `movesOf` and `linesTo` in `slice/question-reading` `src/origins.ts`, then the new cases. So on, somebody new each time, until a reading finds nothing that weighs. What is settled stands in `units/br-hidden-record/left.md`.
2. **Before a first case:** `nz6r2mh1j` (`slice/case-document`: a period is printed beside a total whose rows may lie outside it; follow `heldTo` of `ui/subjects`), `nd7yzd3j9` (`slice/renditions`: names in an archive), `n018fy9zm`, the two flaws that the first reader raised (`connectionBehind` of `slice/case-evidence`; a timeline that says nothing of a hidden other day), `nq8hwq8z2`, `n8tz6fynh`, and what of `nd3fwv4gz` is ours.
3. `origin/main` in, once; types, `parse.mjs`, `canon package-keys`; one list out of the `left.md` of `br-13c`, `br-6c`, `br-15`, `br-1300` and `br-hidden-record`; one pull request, its text from their `body.md`, its notices from their `ids-final.txt`. `ks0v6g` is the canon entry of `slice/docket-documents`; `nfyh20jh5` closes with it. Then the case is walked, by a plan of its own.

### 6. After that

1. **Before any real team's papers:** what is left of **1297**, `nj1rr41cy` (`units/br-one-judge/design.md`), with the kernel change for the installer's probe credential; one shared judge of "what goes, what stays" in `kernel/work` (`units/br-joint-40/reading-5.md`), which item 1349 may answer in part.
2. **The proposed determination** ([1125](rulings/1125.md), [1127](rulings/1127.md), [1158](rulings/1158.md)); **poor pages and tables read by AIs** ([1120](rulings/1120.md), [1122](rulings/1122.md)); Port B's rest of [like cases](../engineering/slices/port/owed/like-cases.md) and of [what a government is held to](../engineering/slices/port/owed/held-to.md) ([954](rulings/954.md)).
3. **Then** the trial installation and its walks, the full development release ([457](rulings/457.md)), real AIs ([459](rulings/459.md)).

## The open notices, counted

405 were open on 31 December, 23:24 UTC: 102 flaws, 4 of a contract, 299 of a changed requirement. Most of the last kind came with the day's folds (items 1348 and 1349 touch entries that many packages cite) and close with the work on those items. 137 were open before the walk; the walk raised 63. Which stands where: `units/walk/notices.md` for the walk, `units/notices/sorted-39.md` and Port B's table for the older ones. Held by the exchange with an AI: Arch's.

## The installer, and a real install

It is built (item [1279](rulings/1279.md)), against stand-ins alone. **Owed before a real install:**
- the two credentials by which it asks a copy which release it runs ([`OWED.md`](../engineering/slices/port/OWED.md), "The probe's credential"); until then it refuses to begin, and says so;
- a gateway's three other settings ([`br-installer.md`](../engineering/slices/port/owed/br-installer.md));
- **the ids of two permission groups at Cloudflare,** for AI gateways and for the secrets store: the one look that Bob allowed was refused (item [1320](rulings/1320.md)) and isn't tried another way. They are filled in at the trial installation; until then the button of item 1301 opens Cloudflare's page with nothing chosen, and the words beside it name both rights (`units/br-lasting-key/design.md`, §10);
- what only a real account shows (`units/br-installer/left.md`, `dist.md`); the memory it needs at a real size, a measurement proposed to Bob first (447). Small: `units/br-installer/READ-8.md`, b.

## Holds on publishing

**One stands: item 1300 holds up publishing a first case,** until the case lands. Item 1304 is met (1375). Asked before a first case too: the rest of the case's stack with `nd7yzd3j9` and `n018fy9zm`, `nj1rr41cy` and `n8qqnrppr`.

## Whose is what

**Port B's** page is [`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md). `claude/sm-b*` isn't changed by us. **Not ours** unless Arch says so: `ui/ai`, `ui/question`, `slice/use-counts`, `substrate/datasets`, `kernel/work` with what item [1229](rulings/1229.md) changes; the tests of AI models (Arch's). Short messages about which files are whose, and what has landed, go straight to Port B; all else through Arch.

**We owe its `ui/question`,** or it builds them: "Plan what to do", the link to `/app/action-plan/<question>` (`owed/ui-plans.md`); and who else said that another answer does or doesn't speak against a claim (`VersionListed`; `owed/br-12a.md`).

**Ours when next opened:** comments in `slice/determinations`, `case-checks` and `filings` say "a frozen table of acts", which may also be events that a member picked (`ofActs`). **Of the rebuild,** each asked of Arch first: **12a,** the bridge comes out, and **12b,** the answer's names (`action-answers.md` and `determinations-answers.md` in [`contracts/`](../engineering/slices/contracts/), §8 of each); **11,** Oakland's four lists and California's drafts (`units/br-11/left.md`; [`br-6b2-part.md`](../engineering/slices/port/owed/br-6b2-part.md)). Still owed: [`br-10d.md`](../engineering/slices/port/owed/br-10d.md), [`br-10e.md`](../engineering/slices/port/owed/br-10e.md), [`br-route.md`](../engineering/slices/port/owed/br-route.md), and jobs 3 to 6 of [`repeated-reads.md`](../engineering/slices/port/owed/repeated-reads.md).

**Never merged:** `claude/walk-here`, `claude/br-people-lists`, `claude/br-people-2b`; nor, by itself, a branch that a joint holds.

## For Arch

Decisions, entries to fold and readings for Bob to overturn stand in each unit's `body.md`. None of it is Bob's word, and nothing waits for one. For the case: "(not built yet)" comes out of `6mfsp9`, `vkn739`, `k8jkfx`, `ks0v6g` and `4wkpe7` when it lands. To tell Bob sometime: nothing looks through a docket's documents for addresses by itself.

## What was learned

- **What is said of a government is read until a reading finds nothing that weighs;** a reader's own mend is read too.
- **The first run of the whole program found five flaws that no suite had,** one of which kept every case from being prepared: a test's clock stood still between the check and the preparing.
- **`canon merged --dry-run`, once before each landing:** an owed page's "Must act" has one package to a line, `<package> <item>, ... -> none: why`; anything else reads as "not stated".
- **Hand `merge26.sh` only the ids of `ids-final.txt`,** with commas between: it closes all it is given. The canon joins a new flaw notice into an open one on the same item, so look at its "from" lines first.

## Holds

- **No AI is asked,** of any provider (item [1135](rulings/1135.md): "So stop testing until the AI tests have themselves been fully tested and debugged, and corrected."). What Bob allowed since has ended (item [1303](rulings/1303.md)).
- **Who says that a rule was broken** (items [990](rulings/990.md), [991](rulings/991.md), [995](rulings/995.md)): the evidence decides, and Civicsmith states what it shows; never a member, and it is never written that Civicsmith or a list decides.
- **The report of a fault** is built just before the first general release (item [1113](rulings/1113.md)).
- **No list is shipped as it stands:** the twelve are drafts that no person has checked ([1049](rulings/1049.md)).
- **Court orders** (items [727](rulings/727.md), [731](rulings/731.md)): nothing new is built to remove, withhold or destroy something because a court orders it. One document that is illegal to possess can still be destroyed in a published case (item [772](rulings/772.md)).
- **Nothing removes a whole follow, watch, request or sweep** (item [716](rulings/716.md)), nor a whole import from a register (item [799](rulings/799.md)).
- **Contracts near the limit of 100,000 bytes,** counted on `claude/br-provision-out` at `9889eb09ca`: `slice/citing` 99,995, `substrate/analysis` 99,992, `substrate/obligations` 99,991, `intake/interpretation` and `intake/capture` 99,986, `substrate/money` 99,974, `intake/text` 99,973, `slice/contradiction` 99,970, `ui/shell` 99,965, `substrate/time` and `slice/filings` 99,964, `slice/assistant` 99,963, `substrate/norms` 99,899, `slice/determinations` 99,635, `slice/find` 99,519, `slice/plans` 99,331, `slice/project-stances` 99,180, `slice/docket` 99,147 (split on `claude/br-case`), `slice/case-facts` 98,425 (99,151 there). Whoever opens one shortens its comments first; `substrate/norms` is due to be split.
- **Never start** the old runs of workflows (`waveNN-pieces.js`, `six-pieces.js`, `small-p2*`, `wizard-scripts`): they are done.

## With Bob

**Open in the viewer** at 23:15 UTC on 31 December: nothing. He answered `qxqcyc4vf`, `qx2mfqym6` and `qwpb2eabb` that evening, each "As recommended" (items 1346, 1348, 1349). To look: `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs questions`. That something waits for him is written only with his own words, and where he typed them (item 1160).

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
| **To take the runs over** | From `claude/p41-scratch`, never merged. (1) Under your own scratchpad `S`, put what stands in `scratch/p41/` into `S/p18`, but the contents of its `units/` straight into `S/p19`; so the units' notes stand in `S/p19/units/`. (2) In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, replace with `sed` `/tmp/claude-0/s/518900959299/scratchpad` by `S`, and `session_01RAN5emKvT8Q7vMy4fiw4ew` by your session's id. (3) In `runs/save.sh` change p41 and "Port #41" to your number, and in `runs/worker.md` "Port #41"; begin your own list, `todo-p42.md`. (4) Bring the first paragraph of `runs/later.md`, to which every worker is sent, up to the hour. (5) The runners `run-br-*.mjs` name worktrees under `/home/user/`: make each with `runs/tree.sh` first |
| How a worker is started | With the Agent tool. Its prompt names `runs/worker.md` first, which binds every worker, then the unit, the worktree, the branch, what to read, what it closes, and what to return |
| The units' notes | `units/walk/` for the walk, `units/br-*/` for the rebuild, `units/notices/` for the notices (`sorted-39.md` first). |
| `runs/go.sh <unit>`, with `runs/run-<unit>-run.mjs` | Begins a unit's list, and lets it go on after a mend: what passed isn't run again. After a failure nothing more begins. `pnpm check` waits its turn by itself (1374), so `runs/pnpm-limit-p24.sh` is no longer used. `plan` as the runner's argument prints the order and runs nothing |
| `runs/watch.sh <unit>` | New: ends when that list has ended or stopped, and prints how. Start it in the background |
| `runs/save.sh`, `runs/saveloop.sh`, `runs/push.sh` | `save.sh` pushes the scratch to your branch, of `units/` the `.md` files and little else. `saveloop.sh` runs it every 20 minutes, and `push.sh` with it: start it with `setsid`, again after each restart of the container. `push.sh` pushes your branches' commits that GitHub lacks, but none with an open pull request |
| `runs/merge26.sh <pr> [<ids>]` | Merges by the rule of item 1005, and closes the notices named. Run it in the background; it ends with `MERGED`, `CONFLICT`, `CLOSED` or `CI FAILED`. Of a merge that the permission check refuses, tell Arch |
| `runs/after.sh <pr waited for> <pr> [<ids>]` | Waits until the first is merged, then runs `merge26.sh` for the second |
| `runs/cifail.sh <pr>`; `runs/tree.sh <branch without claude/>` | What failed in `ci`; makes a worktree at `/home/user/<name>`, with its packages |
| Bob's private pages | Arch's to make and update: [`port-state-notes.md`](port-state-notes.md) |
| Arch, the discussion session | It numbers decisions, folds, and orders the merges: ask it for a number for each merge with code, and send one line at each merge with the entries to fold and the count of avoidable test runs. [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md) says who hands over to whom |
