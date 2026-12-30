# Civicsmith re-architecture: handoff

> **No test is run unnecessarily.** Bob, 29 December 2026, typed to Arch #30: "WHY are tests STILL being run unnecessarily??? You've been told in every possible way to not run tests unnecessarily." and "What I care about is that it stop - to the point that when I ask in the future whether tests are being run unnecessarily that truthful answer must always be: NO."
>
> Tests run only through the record: one file by `pnpm -w once test/x.test.ts` in the package's folder, a package by `pnpm check <package>`, each once on the same code; a hook refuses the ways round it. **`main` is taken in once, before the first run of a list, and never in the middle of it:** if `main` moves meanwhile, the list finishes on its own base, and `ci` tries the join. No run "to be sure", none on `main` or beside it, none after a merge of `main` for code that didn't change. A failed test isn't run again before its cause is found. A reader reads. `BOB_ASKED_FOR` is set only for a run that Bob asked for in his own words.
>
> **Gather first, then run once.** Every last reading and every mend, beneath a package too, is gathered before its one run. A new test is read line by line against the code first, every made-up value against its type **and against what the package refuses**; the older cases, in the package and in those above it, are searched for the behavior that the unit changes. New cases go into a small test file of their own, which runs first by `once`, after its type check and directly before its own package's check (`tools/build-cache/README.md`). No made-up value in a test is cast past its type. Before a joined branch runs, `git log --no-merges <joint>..origin/<branch>` is empty for every branch it is made of. `runs/worker.md` says it all at its head.
>
> **On Port #37's own account:** the truthful answer was not yet no. None avoidable of its own in 1317, 1318, 1320 and 1321 (1318 carried 3 from Port #36's hours). **Joint 38 (1322): 4 files ran a second time, all avoidable,** and no run found a fault of the program. Three new cases asked their own test world for what it doesn't have, or for what the package beneath refuses (`substrate/norm-binding` `open`, `slice/norm-answers` `provisions`, `slice/reevaluation` `stale-sight`); an older case of `ui/subjects` gave an answer without a field that its type demands and that the page now reads. Arch gets the count in one line with each merge. What it taught:
> 1. **A changed `pnpm-lock.yaml` on `main` makes the gate count unchanged suites as changed.** Land what changes it before a list begins, or after the joint is merged.
> 2. **Low packages land together.** A change of `substrate/norms` or `norm-binding` runs nearly every suite above it: all that is ready there goes into one joint.
> 3. **Read a new case against its test world as well as against the code:** which roles, readers and refusals does that world have? **And search the older made-up answers** in the packages above, screens too, for each field that a changed function now reads.

As of 30 December 2026, 12:53 UTC, by Port #37 (`session_012hdw2S8fAjPYSjakR6c27a`, depth 31), for **Port #38, depth 32**, which Port #37 starts itself (item [1137](rulings/1137.md)). **This is one page, replaced whole each time;** never add a second "Now" section. It carries no rule of process (488).

**Bob's word for the work,** typed to Port #30 on 29 December 2026, 02:27 UTC: "Under the guidelines provided in your last prompt, continue Civicsmith development, including the porting process and addressing the many notices that have built up since the last Port session ran." What it covers: item [1160](rulings/1160.md). Questions go into the viewer, and the work that doesn't hang on one goes on (item [1138](rulings/1138.md)).

**Everything needed is on GitHub:** the branches named here, and the notes on `claude/p37-scratch`: `runs/` below is its folder `scratch/p37/runs/`, `units/` is `scratch/p37/units/units/`. What happened, newest last: `runs/todo-p37.md` (hours UTC); where it is newer than this page it governs. Read each head again with `git ls-remote origin 'refs/heads/claude/*'`.

## What Bob answered, for the work that is left

His words, and how each was read, stand in the rulings; read those before you build on one. **The order of the work:** [1255](rulings/1255.md), read whole. **For 13 part C, 15 and 6c:** [1087](rulings/1087.md), [1088](rulings/1088.md), [1089](rulings/1089.md), [1099](rulings/1099.md).

## What is open

In the order in which it lands. "Read" means by somebody other than its writer. For each unit, `units/<folder>/` has `left.md` with **the one list of runs**, `body.md`, the pull request's description, and `ids-final.txt`, the ids for `merge26.sh`.

**By Arch,** what is falsely said of a government, and who may see what, goes first; 1289 is before the walk; no new feature before the walk.

### 1. Joint 38 is on `main`: 1322

What a rule binds, how long and how much of it (1266 step 2, 1272, 1275, 1276; 1277), a stale calculation told by each one's own sight (1283), an AI's own words in the actions, filings and determinations (1261 step 4), and an end of a duty's law that only a paper limited to another project shows (1286). 16 notices closed. `n3b5fymw3` stays open until 1288 lands, and `nyxh4t3g3` until 1289. **While a joint's list runs, nothing with code or a changed lockfile goes onto `main`.**

### 2. Joint 39: items 1287, 1288 and 1289 in one landing

All three are low, so they are joined, and each suite runs once.

| Item | Branch and head | State |
|---|---|---|
| **1287** (`n2455b02g`): a page records one section of a law, and what was done to it | `claude/br-law-parts`, `4ff729d99a`; joint 38 is in it | Built and read to the end. Its four checks are in `units/br-law-parts/left.md` |
| **1288** (closes `nh7pw2jv2` and `n3b5fymw3`): what a hidden paper does to a duty that a finding cites | `claude/br-hidden-duty`, `b6d427c8f5`; joint 38 is in it, but for its last test mends | Built and read to the end. `units/br-hidden-duty/left.md`. **At its landing:** the canon has joined a further flaw to `nh7pw2jv2` (three rarer cases in which owners are still shut out of a case); so right after that one is closed, raise it anew from `units/br-hidden-duty/notice-other-reasons.md`, or it is lost |
| **1289** (`nyxh4t3g3`): a policy's own page says "in force" after its vote was reversed | none | **Not begun.** `versionInForce` of `substrate/norms`, whose contract has 21 bytes left: shorten its comments first. Text: `units/br-ends/n-page.md` |

Then **`nxy87nzpv`** (`withdrawFact` of `substrate/norms`): a provision entered wrongly can't be withdrawn. Best in the same joint, if it is small.

### 3. The installer is built (item 1279); what a real install still needs

Its last unit, 8, makes a copy's images in the team's own account. Folder `units/br-installer/` (`READ-8.md`, `body-8.md`). Read to the end by three readers. **On `main` with 1323,** so every unit of the installer is. Built against stand-ins alone: a Debian base and the two real Dockerfiles were never made. Small and left: the removal's page doesn't name the maker among what goes (`READ-8.md`, b).

**Owed before a real install,** none of it the units': the two credentials by which the installer asks a copy which release it runs ([`OWED.md`](../engineering/slices/port/OWED.md), "The probe's credential"), which land with another change of the kernel, never alone; until then the installer refuses to begin, and says so. A gateway's three other settings ([`br-installer.md`](../engineering/slices/port/owed/br-installer.md)). What only a real account shows (`units/br-installer/left.md`, `dist.md`). The memory it needs at a real size, a measurement proposed to Bob first (447). **The keyholder's lasting key** the team makes itself, when it first pastes an AI key (item [1301](rulings/1301.md), Bob): for Port #39, after the first walk's list and before the trial installation.

### 4. The case: 13 part C, 6c, 15, one stack and one landing

`units/br-6c/design.md` §6 says why: 47 packages stand on `slice/case-document`. In this order:

| Unit | State |
|---|---|
| **13 part C,** a law's open words | `claude/br-13c`, `edc090e348`: written, **read by nobody.** `units/br-13c/left.md`; its reader looks first at readings 2 and 6 of `body.md`. It lacks `main` since 1318 |
| **6c** (item 1285), the act undone in the form of a case; with it `nypft64td`, and a followed cure printed under the day it was linked | On paper, whole: `units/br-6c/design.md`. Begins from 13 C's tip |
| **15,** a timestamp held over an archive (`n7jbxzpjs`) | Not begun: `units/notices/design-14.md` §4. Before a first case is signed. Measure `slice/case-facts` first (98,425) |
| **Unit 3 of `units/notices/sorted-37.md`** | 1261 in `slice/case-drafts` and `ui/case` (`npfx2etvf`, `n81x8nwgp`, `nagsw5pec`, `n623vknvb`, `ng6dx70pb`, `nj37jcfw6`), and `nme2dn68p`: Case itself doesn't show what the record holds against a claim. In the same landing |

### 5. By themselves

- **`app/browser-tool`** (item 1284): `claude/br-browser-tool`, `d74a90e6c9`, built; **none of its four commits is read** (`5c69329d01`, `8e1d7469e9`, `697cd59056`, `d74a90e6c9`). `units/br-browser-tool/left.md` says what to look at. By Arch's order after joint 38. Firefox, Safari and Edge aren't tried.
- **`n7q1fpjg1`** (`ui/wizards`): the timeline there doesn't say that an event can be left out. Ours, open.

**Never merged:** `claude/br-people-lists`, `claude/br-people-2b`. Closed by a joint and never merged by themselves: every branch that one holds, `claude/sm-b17-portions` and `claude/sm-b17-ends` with joint 38 among them. The order of merges is Arch's.

## What Port #37 brought

- **Merged:** 1317, the pages of installing (6a); 1318, 12b, 13 A and B and 14b, with 46 notices closed and the two old holds on publishing ended; 1320, the pages of what is there, removing and updating (6b); 1321, the built Worker with the release in it (7). 1322, joint 38, with 16 notices closed; 1323, the images made in the account (8), the installer's last unit.
- **Written and read:** 1287, 1288. **Written:** 13 C, the browser tool. **On paper:** 6c.
- **Raised:** `ncjgt67p4` and `n7zjxhx41` (both mended in joint 38), `nyxh4t3g3`, `nh7pw2jv2`, `nxy87nzpv`. Our open notices were sorted anew: `units/notices/sorted-37.md`.

## Holds on publishing

None stands. The two old ones ended with 1318, and the one of item 1286 with 1322. What is still asked before a first case is signed: unit 15 (`n7jbxzpjs`), the case's stack above.

## What is left, in order

**Bob has decided the order: item [1255](rulings/1255.md),** typed to Arch #33 in chat on 30 December, about 02:04 UTC: "Use the new order". Its page governs over this section.

1. **What is open, above.**
2. **Port B's list,** [`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md), while it isn't running (next section).
3. **The first internal walk:** all but the case, its AI steps by a stand-in; the case when it is ready. **No new feature before it.**

**Ours when next opened:** in `slice/determinations`, `case-checks` and `filings` comments say "a frozen table of acts" alone, and it may also be events that a member picked (`ofActs`). **Else of the rebuild,** each asked of Arch first. **12a:** the bridge comes out, and **12b:** the answer's names (`action-answers.md` and `determinations-answers.md` in [`contracts/`](../engineering/slices/contracts/), §8 of each). **11:** Oakland's four lists, which wait for the City's published code, and California's drafts (`units/br-11/left.md`; [`br-6b2-part.md`](../engineering/slices/port/owed/br-6b2-part.md)). Still owed: [`br-10d.md`](../engineering/slices/port/owed/br-10d.md), [`br-10e.md`](../engineering/slices/port/owed/br-10e.md), [`br-route.md`](../engineering/slices/port/owed/br-route.md), and jobs 3 to 6 of [`repeated-reads.md`](../engineering/slices/port/owed/repeated-reads.md).

**After the walk:** the proposed determination (items [1125](rulings/1125.md), [1127](rulings/1127.md), [1158](rulings/1158.md)); poor pages and tables read by AIs ([1120](rulings/1120.md), [1122](rulings/1122.md)); Port B's rest of [like cases](../engineering/slices/port/owed/like-cases.md) and of [what a government is held to](../engineering/slices/port/owed/held-to.md) ([954](rulings/954.md)). **Then:** the trial installation and its walks (454, 457); the full development release (457); real AIs (459).

### Port B's list

Port B #17 has stopped, and Port B #18, whom Bob starts, isn't running: look with `list_sessions` before you take anything, and tell it at once what is yours. By Arch's order we took from its page 1266 step 2, 1272, 1275, 1276, 1277, `n3b5fymw3` (joint 38, and its second flaw 1288) and `n2455b02g` (1287); it mustn't build them again. Work on a branch of ours; `claude/sm-b*` isn't changed. **Of what is left there, before the walk** (known flaws and the lower layers, 1255; ask Arch which are yours first):

| | |
|---|---|
| **1261, the rest** | First `n10tadk81` (`slice/contradiction`) and `n0dxbgh4n` (`slice/docket-inbox`), then `substrate/office-acts` and `substrate/obligations`. What else of step 4 is open is in `sorted-37.md`, and the lock is step 5: before a real AI works for a team |
| **`nsb2171rz`,** the lower half | A due date counted by a line that the reader can't see (`substrate/obligations`) |
| **Its section D,** flaws | `nv6zyxj29`, `nvcx3pchz`, `n5rb96yaq`, `nfy8859cq`, `nagh8xrps`, `nzffn05w9`, `n3d4cwks4`, `nb0k0387x` |
| **`n9405thrp`** | A calculation's suggestion that was set aside has no way back (`ui/subjects`, `ui/projects`) |
| **We owe its `ui/question`,** or it builds them | "Plan what to do", the link to `/app/action-plan/<question>` (`owed/ui-plans.md`); and who else said that another answer does or doesn't speak against a claim (`VersionListed`; `owed/br-12a.md`) |

**Not ours** unless Arch says so: `slice/counsel-packets`, `slice/plans`, `slice/plan-replies`, `slice/assistant`, `ui/ai`, `ui/question`, `slice/use-counts`, `substrate/office-acts`, `substrate/datasets`, `kernel/work` with what item [1229](rulings/1229.md) changes; the tests of AI models (Arch's). **A records worker's:** the pages in `port/owed/` since 1059 aren't taken into [`OWED.md`](../engineering/slices/port/OWED.md) yet.

## For Arch: decisions and texts not numbered or folded yet

None of it Bob's words. Each stands in its unit's `body.md`, with the entries to fold. Numbers of ours given and without a page when this was written: 1272 and 1283 to 1289. `gb4xz2` still describes an AI credential bound to the main program; the keyholder and the gateway took its place.

**Readings, for Bob to overturn;** none is his word, and nothing waits for one:

1. **Told, with 1318.** Of 12b: a finding that rests on a duty nobody owed any more isn't refused, but the case says so; what the team itself published can't be left out of the timeline; any owner's write confirms the account of the bias; a duty may be shown by a document that the case gives only by its fingerprint or passages; an event tied to its subject only by testimony, or by a paper outside the case, is told in it no more. Of 13: every case is confirmed, one without an opinion too; an outside reader's comment that a rule was broken or followed stays out; facts that read as a view are shown too. Of 14b: a second owner reads the prepared case and not the draft; of a tie of their own they are only reminded; a suggestion set aside is shown with all it rests on.
2. **Told, with joint 38:** those in its `body.md`, in each part under "Readings" or "Rulings". Weightiest: an amended, moved or overridden section, or a vote taken back, leaves it not known whether a rule still binds, and never ends it for certain; an override drops a duty only where its rule is shown to bind that office; a record that doesn't say how much of a rule was taken in is never the whole; whoever may not see all that an AI read isn't told its words; a case says "in conflict with a record not shown", from which one who knows the program can tell that it is about the end of the duty's law.
3. **To tell with 6c:** its readings 1, 2 and 4 (`design.md` §7): that a document is the office's own is the team's word; a covered word in the passage that shows the undoing is left in sight, and a covered day keeps it out; a document dated by a month or a year alone stays out of the case.
4. **With 1287 and 13 C:** the readings in their `body.md`.

Earlier ones: `git show 4a3d619b5c:docs/harvest/HANDOFF.md`, the same section; the decisions of Ports #23 to #29: the rulings up to [1082](rulings/1082.md).

## What was learned

- **What is said of a government is read until a reading finds nothing that weighs.** `br-ends` took four new readers. It ended when one place judged each kind (whether an adoption, a vote or a section still holds), and the callers asked it.
- **A reader's own mend is read too:** three of those four found something in, or beside, the last one's.
- **The canon joins a new flaw notice into an open one on the same item:** look at a notice's "from" lines before closing it.
- **An `ids.txt` may be prose, or name keys of the canon.** Hand `merge26.sh` only `ids-final.txt`: it closes all it is given.
- **Don't pause a runner with a signal:** its checks end with it, and begin anew.

## Holds

- **No AI is asked,** of any provider (item [1135](rulings/1135.md): "So stop testing until the AI tests have themselves been fully tested and debugged, and corrected."). Item [1271](rulings/1271.md) is Arch's alone.
- **Who says that a rule was broken** (items [990](rulings/990.md), [991](rulings/991.md), [995](rulings/995.md)): the evidence decides, and Civicsmith states what it shows; never a member, and it is never written that Civicsmith or a list decides.
- **The report of a fault** is built just before the first general release (item [1113](rulings/1113.md)).
- **No list is shipped as it stands:** the twelve are drafts that no person has checked ([1049](rulings/1049.md)).
- **Court orders** (items [727](rulings/727.md), [731](rulings/731.md)): nothing new is built to remove, withhold or destroy something because a court orders it. One document that is illegal to possess can still be destroyed in a published case (item [772](rulings/772.md)).
- **Nothing removes a whole follow, watch, request or sweep** (item [716](rulings/716.md)), nor a whole import from a register (item [799](rulings/799.md)).
- **Contracts near the limit of 100,000 bytes,** measured on joint 38's branch at `72f9feefa4`. **Past it:** `slice/assistant` 102,235. Near it: `intake/capture` and `intake/interpretation` 99,986, `slice/contradiction` 99,984, `substrate/norms` 99,979, `substrate/time` 99,974, `intake/text` 99,973, `substrate/money` 99,967, `ui/shell` 99,965, `slice/citing` 99,935, `slice/plans` 99,653, `slice/find` 99,519, `substrate/analysis` 99,515, `slice/determinations` 99,432, `slice/docket` 99,147, `slice/project-stances` 98,977, `substrate/obligations` 98,903, `slice/case-facts` 98,425, `slice/filings` 98,300. Whoever opens one shortens its comments first; the next change to `slice/docket` splits the package.
- **Never start** the old runs of workflows (`waveNN-pieces.js`, `six-pieces.js`, `small-p2*`, `wizard-scripts`): they are done.

## With Bob

**Open in the viewer** at 11:34 UTC on 30 December: `qjgj4ejj1` (ours, above); `qmv4v144q` (Arch's), whether a home address may stay in sight on a public docket by one member's word, which 1304 built: if he chooses otherwise, the change is in the docket's packages; and `qr4qt9eas`, `qr107ezzv`, `q64vs89hw` on the AIs, Arch's. None of our work hangs on one. To look: `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs questions`. That something waits for him is written only with his own words, and where he typed them (item 1160).

- **Before the trial installation** he is told first (item 1160, reading 4); so before a real install, or anything else that item names.
- **Only he can do:** allow `www.calhr.ca.gov` and `grandjury.acgov.org` in the environment's network settings (item [1104](rulings/1104.md): "As recommended."; then `nnnrew9xp` is a small job); and [`OWED.md`](../engineering/slices/port/OWED.md), "Only Bob can do".
- **Who keeps the rule lists,** that is, who writes, checks and defends them, isn't decided (item [994](rulings/994.md)).
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.
- **Reserved by him:** the browser tool: "shouldn't be listed in the browser stores until I've confirmed that it's ready for general release" (in the viewer, 22 December, item [377](rulings/377.md)). Secret scanning by GitHub: "Extensive experience indicates that no scanning is needed." (to Port #7, 23 December, item [422](rulings/422.md)).

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. Arch alone numbers them, from the pull requests' descriptions. The next free item is **1290** (30 December, 11:10 UTC); ask Arch before you use one |
| What is owed; the job of each open flaw | [`OWED.md`](../engineering/slices/port/OWED.md) and the pages in `port/owed/`; [`faults-now.md`](../engineering/slices/port/faults-now.md), section 8 |
| How a contract, a package and a unit are made | [`RULES.md`](../engineering/slices/contracts/RULES.md); [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| **To take the runs over** | From `claude/p37-scratch`, never merged. (1) Under your own scratchpad `S`, put what stands in `scratch/p37/` into `S/p18`, but the contents of its `units/` straight into `S/p19`; so the units' notes stand in `S/p19/units/`. (2) In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, replace with `sed` `/tmp/claude-0/s/005641407871/scratchpad` by `S`, and `session_012hdw2S8fAjPYSjakR6c27a` by your session's id. (3) In `runs/save.sh` change p37 and "Port #37" to your number, and in `runs/worker.md` "Port #37"; begin your own list, `todo-p38.md`. (4) The first paragraph of `runs/later.md`, to which every worker is sent, is of 30 December, 13:05 UTC: bring it up to `main`. (5) The runners `run-br-*.mjs` name worktrees under `/home/user/`: make each with `runs/tree.sh` first |
| How a worker is started | With the Agent tool. Its prompt names `runs/worker.md` first, which binds every worker, then the unit, the worktree, the branch, what to read, what it closes, and what to return |
| The units' notes | `units/br-*/` for the rebuild, `units/notices/` for the notices (`sorted-37.md` first): `left.md`, `findings.md`, and `body.md` for the pull request. What items 1083 to 1129 ask of each unit: `units/rulings-1083-1129.md`. The screens' are under `units/screens-*/` |
| `runs/save.sh`, `runs/saveloop.sh`, `runs/push.sh` | `save.sh` pushes the scratch to your branch, of `units/` the `.md` files and little else. `saveloop.sh` runs it every 20 minutes, and `push.sh` with it: start it with `setsid`, again after each restart of the container. `push.sh` pushes your branches' commits that GitHub lacks, but none with an open pull request |
| `runs/merge26.sh <pr> [<ids>]` | Merges by the rule of item 1005, and closes the notices named. Run it in the background; it ends with `MERGED`, `CONFLICT`, `CLOSED` or `CI FAILED`. If the permission check refuses a merge, tell Arch its words and go on with the rest |
| `runs/after.sh <pr waited for> <pr> [<ids>]` | Waits until the first is merged, then runs `merge26.sh` for the second |
| `runs/cifail.sh <pr>`; `runs/tree.sh <branch without claude/>` | What failed in `ci`; makes a worktree at `/home/user/<name>`, with its packages |
| The limit on whole checks | `runs/pnpm-limit-p24.sh`: copy it to `/root/.local/bin/pnpm`, executable, with the real pnpm in its line `R=` |
| Bob's two private pages | Port state, slug `69a1e05e-cf29-4a3a-99bf-0dfa51148fac`; the AI model map, slug `f4c0fa5b-7363-4d4e-a7f7-437e2b126d91`. How each is updated: `units/pages/left.md`, and [`port-state-notes.md`](port-state-notes.md) |
| Arch, the discussion session | Arch #34 (`session_012hdw2Sf52Lvkce4sF4GqML`), or whoever follows it: `list_sessions` shows it, and [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md) says who hands over to whom. It numbers decisions, folds, and orders the merges: ask it for a number for each merge with code, and send one line at each merge with the entries to fold and the count of avoidable test runs |
| The second session | Port B #18, once Bob starts it. Short messages about which files are whose, and what has landed, go straight to it; all else through Arch |
