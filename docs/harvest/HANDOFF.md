# Civicsmith re-architecture: handoff

**The exchange with an AI is being designed anew** (items [1307](rulings/1307.md) to [1312](rulings/1312.md)). Item [1306](rulings/1306.md) had held back every Port session until that is settled. On 31 December Bob asked Arch #35 in chat, "Should I strt the 2 Port sessions now to continue working on bringing the notices down and other development tasks?", and was advised to start both, with this limit, which is Arch's: **until Arch says that the design is decided, nothing new is built or mended in `found/ai-gate`, `fleet/agent`, `fleet/ai-tester`, `slice/answer-check`, `slice/run-kinds`, `slice/assistant`, `dist/ai-*`, nor in what an AI is told or answers, wherever it stands.** Notices on those wait, but for one that shows somebody what they may not see: tell Arch of it. What is built already lands as planned: joint 40, and Port B's joint with its changes to `slice/assistant`. Branches `claude/arch35-*` are Arch's.

> **No test is run unnecessarily.** Bob, 29 December 2026, typed to Arch #30: "WHY are tests STILL being run unnecessarily??? You've been told in every possible way to not run tests unnecessarily." and "What I care about is that it stop - to the point that when I ask in the future whether tests are being run unnecessarily that truthful answer must always be: NO."
>
> Tests run only through the record: one file by `pnpm -w once test/x.test.ts` in the package's folder, a package by `pnpm check <package>`, each once on the same code; a hook refuses the ways round it. **`main` is taken in once, before the first run of a list, and never in the middle of it:** if `main` moves meanwhile, the list finishes on its own base, and `ci` tries the join. No run "to be sure", none on `main` or beside it, none after a merge of `main` for code that didn't change. A failed test isn't run again before its cause is found. A reader reads. `BOB_ASKED_FOR` is set only for a run that Bob asked for in his own words.
>
> **Gather first, then run once.** Every last reading and every mend, beneath a package too, is gathered before its one run. A new test is read line by line against the code first, every made-up value against its type **and against what the package refuses**; the older cases, in the package and in those above it, are searched for the behavior that the unit changes. New cases go into a small test file of their own, which runs first by `once`, after its type check and directly before its own package's check (`tools/build-cache/README.md`). No made-up value in a test is cast past its type. Before a joined branch runs, `git log --no-merges <joint>..origin/<branch>` is empty for every branch it is made of. `runs/worker.md` says it all at its head.
>
> **On Port #38's own account:** the truthful answer was not yet no. Joint 39 (1330): 31 suites, none twice; **two test files ran a second time, both avoidable:** each new case gave its test world what the package beneath refuses or never does (a policy declared as a correction where `substrate/norms` takes none; a rule whose text no member had attested). No run found a fault of the program. What was learned:
> 1. **All readings come before the one run.** Reading takes most of the time; a joint waits for its last reader, and its list runs once.
> 2. **A changed `pnpm-lock.yaml` on `main` makes the gate count unchanged suites as changed:** it lands before a list begins, or in the joint.
> 3. **Low packages land together:** a change of `substrate/norms` runs nearly every suite above it.
> 4. **Read a new case against its test world too:** its roles, readers and refusals. **And search the older made-up answers** in the packages above, screens too, for each field that a changed function now reads.

As of 30 December 2026, 16:20 UTC, by Port #38 (`session_012hdw2SAo9v3jTJQdTHoPjC`, depth 32), for **Port #39, depth 33**, which **Bob starts on another Claude account** (typed to Port #38, 30 December, about 16:00 UTC: "Finish up your work. Development is about to move to another account. Prepare an initial prompt for the Port session under this other account."). **From there no session of the old account can be seen or reached:** the ids on this page are of the old one, unless `list_sessions` shows them. Is the new account ready: [`setup/README.md`](setup/README.md). **This is one page, replaced whole each time;** never add a second "Now" section. It carries no rule of process (488).

**Bob's word for the work,** typed to Port #30 on 29 December 2026, 02:27 UTC: "Under the guidelines provided in your last prompt, continue Civicsmith development, including the porting process and addressing the many notices that have built up since the last Port session ran." What it covers: item [1160](rulings/1160.md). Questions go into the viewer, and the work that doesn't hang on one goes on (item [1138](rulings/1138.md)).

**Everything needed is on GitHub:** the branches named here, and the notes on `claude/p38-scratch`: `runs/` below is its folder `scratch/p38/runs/`, `units/` is `scratch/p38/units/units/`. What happened, newest last: `runs/todo-p38.md` (hours UTC); where it is newer than this page it governs. Read each head again with `git ls-remote origin 'refs/heads/claude/*'`.

## What Bob answered, for the work that is left

His words, and how each was read, stand in the rulings; read those before you build on one. **The order of the work:** [1255](rulings/1255.md), read whole. **For the case:** [1087](rulings/1087.md), [1088](rulings/1088.md), [1089](rulings/1089.md), [1099](rulings/1099.md).

## What is open

In the order in which it lands. "Read" means by somebody other than its writer. For each unit, `units/<folder>/` has `left.md` with **the one list of runs**, `body.md`, the pull request's description, and `ids-final.txt`, the ids for `merge26.sh`.

**By Arch,** what is falsely said of a government, and who may see what, goes first. No new feature before the walk. While a joint's list runs, nothing with code or a changed lockfile goes onto `main`.

### 1. Joint 39 is on `main`: 1330 (`7a4021a240`)

One landing of 1287 (a page records one section of a law), 1288 (a hidden paper takes a duty away only for whoever sees it), 1289 (a rule whose vote was reversed no longer reads "in force"), 1284 (the browser tool; Firefox, Safari and Edge aren't tried), and 1290 to 1294 and 1296 ("What Port #38 brought"). It closed 34 notices. Folder `units/br-joint-39/`.

What was joined to three of the closed notices is **raised anew:** on `slice/case-evidence` (`reachOf`), `found/redaction` (older fonts, Type 1) and `ui/subjects` (what is set aside in Standard can't be taken up; it belongs with Port B's `n9405thrp`).

### 2. Joint 40: `claude/br-joint-40`, `8a0951a467`

Joint 39 as of `9b8194ac25`, with the three below. **Joined; no test has run on it.** Its papers stand on the branch itself, in `docs/harvest/br-joint-40/`: `left.md` (one list of runs, 34 suites), `body.md`, `ids-final.txt` (15), `notice-left-after-hold.md`.

| Item | Branch, whole in it | State |
|---|---|---|
| **1295:** a due date by a doubtful line between offices | `claude/br-due-lines`, `0d8e08b72b` | Read to the end |
| **1298:** an AI's own words in a question, an account, a step | `claude/br-words-8`, `9f5e2e5f1a` | Read to the end |
| **1299:** the same in a hypothesis, follow, sweep, guide | `claude/br-words-9`, `9d23abd85a` | Read to the end |
| **`5qbxm3`:** any litigation hold in the team keeps an AI's words that a member would remove as confidential; thirteen packages | on the joint alone, from `8b787c482d` on | Read up to `238da2fb35`. **Read by nobody but their writer: `bba4de19e4`, `ae58708410`, `3e8e3c6af2`** |

**What is left, in this order:**
1. Somebody new reads those three commits, and what they mend.
2. Arch's mends of `found/ai-gate` (1302) are on `main` already, by 1333; the joint doesn't touch it.
3. Take in `origin/main` once; the folder `docs/harvest/br-joint-40/` goes off the branch (into your scratch); typecheck; the list of runs, once; the pull request from `body.md`; `merge26.sh` with `ids-final.txt`.
4. Raise `notice-left-after-hold.md` (on `slice/citing`, `expungeFromQuestion`): what a hold kept should go by itself once the hold ends; eight packages don't do that yet.
5. Tell Arch the readings of `body.md`: first reading 1 of 1295, and that a member's own confidential words, too, may wait for a hold where an AI's lie beneath them.

### 3. What still stands before the first walk

All 149 open notices are sorted in `units/notices/sorted-38.md`. Its group A has 60: joint 39 closes 26 and joint 40 14. Of the other 20 Arch moved `n8qqnrppr` behind the walk (section 5); the rest:

| Whose | What |
|---|---|
| **Port B's** (settled by Arch), 18 | 1261 in `substrate/office-acts`, in `slice/plans`, `plan-replies`, `counsel-packets` (with `nzwg3fyp6`) and `assistant` (U10), in `register-imports` and `wizard-scripts` (U11); `nagh8xrps`, `nb0k0387x` and `n9405thrp` after joint 39; `n3d4cwks4` after joint 40 |
| **Port's,** 1 | `nxy87nzpv`: a provision entered wrongly can't be withdrawn. After 1304, in the small form that Arch #35 set: [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md), "Settled by Arch #35", with the older fonts and the case's stack |

**Then Port #39 prepares the walk:** all screens but the case, its AI steps by a stand-in, within the limits of the trial installation ([1255](rulings/1255.md), [454](rulings/454.md), [457](rulings/457.md), [459](rulings/459.md)).

### 4. The case: 13 part C, 6c, 15 and item 1300

`units/br-6c/design.md` §6 says why: 47 packages stand on `slice/case-document`. By Arch it rests until the walk's list is done; ask whether it may go on while Port B builds. One stack, one landing, in this order:

| Unit | State |
|---|---|
| **13 part C,** a law's open words | `claude/br-13c`, `8e516f701c`: written, read once whole. **Whoever builds 6c first reads that reader's three commits:** `af8fff9ee2` (who sees what), `0f17496429`, `8e516f701c`. It lacks joint 39 |
| **6c** (item 1285), the act undone in the form of a case; with it `nypft64td`, and a followed cure printed under the day it was linked | On paper, whole: `units/br-6c/design.md`. Begins from 13 C's tip |
| **15,** a timestamp held over an archive (`n7jbxzpjs`) | Not begun: `units/notices/design-14.md` §4. Before a first case is signed. Measure `slice/case-facts` first (98,425) |
| **Item 1300,** private persons' home addresses and phone numbers on a docket | Not begun. Bob, in the viewer on `qmv4v144q`, 30 December, 14:58 UTC: "As recommended." By Arch: a document that is public on a member's word alone still goes up, with these covered; only what Civicsmith itself found public keeps them ([1250](rulings/1250.md) (1) is replaced). Its page: [1300](rulings/1300.md); six packages, and `slice/docket` is split first |
| **Item 1304** (`nc0vjnr8f`), live on `main`: where only a hidden paper shows that a rule's law was repealed, or its vote reversed, the case says "binds" or "not followed" with nothing beside it | Not begun; **first after joint 40, by itself, and before the rest of this stack.** As item [1286](rulings/1286.md) did it for a duty; some 110 lines in `slice/case-checks`, `case-check-forms`, `ui/case`, `edge/words`. Paper: `claude/port-b18-scratch`, `scratch/port-b18/units/b18-votes/paper-read.md`. Look whether `slice/escalation`'s letter needs the same, and tell Port B: its `nb0k0387x` waits for this |
| **The rest of `nh7pw2jv2`** | Five rarer cases in which a hidden paper keeps a case from being prepared: `units/br-hidden-duty/notice-other-reasons.md` |

### 5. After the walk, by Arch, each with its last day

- **1297** (`nrjqw7mwz`, open): one place judges who is told how a duty stands. Designed, **not built:** `units/br-one-judge/design.md`, two units, some 1,250 lines. In one go with the kernel change for the installer's probe credential, before the trial installation gets any real team's papers, and before a first case.
- **`n8qqnrppr`** (`found/passages`): a passage's place can hold any text. Before a real AI works for a team, and before a first case is published. Paper first.

### 6. The installer is built (item 1279); what a real install still needs

Built against stand-ins alone: the two real Dockerfiles were never made. Small and left: the removal's page doesn't name the maker among what goes (`units/br-installer/READ-8.md`, b).

**Owed before a real install,** none of it the units': the two credentials by which the installer asks a copy which release it runs ([`OWED.md`](../engineering/slices/port/OWED.md), "The probe's credential"), which land with 1297 (section 5); until then the installer refuses to begin, and says so. A gateway's three other settings ([`br-installer.md`](../engineering/slices/port/owed/br-installer.md)). What only a real account shows (`units/br-installer/left.md`, `dist.md`). The memory it needs at a real size, a measurement proposed to Bob first (447). **Who makes the keyholder's lasting key:** Bob answered `qjgj4ejj1` in the viewer at 15:06 UTC: "As recommended." That is: the team, led by Civicsmith, when it first pastes an AI key, in the keyholder's own form. Not built, small: **item 1301,** after the walk's list and before the trial installation.

**Never merged:** `claude/br-people-lists`, `claude/br-people-2b`. Closed by a joint and never merged by themselves: every branch that one holds, `claude/sm-b17-portions` and `claude/sm-b17-ends` among them. The order of merges is Arch's.

## What Port #38 brought

- **Item numbers used:** 1290 limits of a figure; 1291 the timeline's wizard; 1292 an AI's own words in conflicts, dockets and duties, a due date by a hidden line; 1293 sections and their parts, covered PDFs; 1294 an AI's words in a case; 1295 a due date by a doubtful line; 1296 who may remove an AI's words; 1297 the one judge (not built); 1298, 1299 an AI's words in questions, steps, hypotheses, follows, guides.
- **Built too:** 1289. **Read:** the browser tool, and 13 C once. **Merged:** joint 39 (1330). Joint 40 isn't.

## Holds on publishing

**Two stand: item 1300 and item 1304 (above, 4) hold up publishing a first case.** Asked before one too: unit 15 and the rest of the case's stack, 1297, and `n8qqnrppr`.

## What is left, in order

**Bob has decided the order: item [1255](rulings/1255.md),** typed to Arch #33 in chat on 30 December, about 02:04 UTC: "Use the new order". Its page governs over this section.

1. **Joint 40,** then item 1304. 2. **The rest of section 3,** then **the first internal walk.** 3. **The case,** walked when it is ready. 4. **Section 5.**

**Ours when next opened:** in `slice/determinations`, `case-checks` and `filings` comments say "a frozen table of acts" alone, and it may also be events that a member picked (`ofActs`). **Else of the rebuild,** each asked of Arch first. **12a:** the bridge comes out, and **12b:** the answer's names (`action-answers.md` and `determinations-answers.md` in [`contracts/`](../engineering/slices/contracts/), §8 of each). **11:** Oakland's four lists, which wait for the City's published code, and California's drafts (`units/br-11/left.md`; [`br-6b2-part.md`](../engineering/slices/port/owed/br-6b2-part.md)). Still owed: [`br-10d.md`](../engineering/slices/port/owed/br-10d.md), [`br-10e.md`](../engineering/slices/port/owed/br-10e.md), [`br-route.md`](../engineering/slices/port/owed/br-route.md), and jobs 3 to 6 of [`repeated-reads.md`](../engineering/slices/port/owed/repeated-reads.md).

**After the walk:** the proposed determination (items [1125](rulings/1125.md), [1127](rulings/1127.md), [1158](rulings/1158.md)); poor pages and tables read by AIs ([1120](rulings/1120.md), [1122](rulings/1122.md)); Port B's rest of [like cases](../engineering/slices/port/owed/like-cases.md) and of [what a government is held to](../engineering/slices/port/owed/held-to.md) ([954](rulings/954.md)). **Then:** the trial installation and its walks, the full development release (457), real AIs (459).

### Port B's list

[`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md) is its page, and where the table under "What still stands before the first walk" differs from it, that page holds: 1261 and more of its list are built and read on `claude/sm-b18-joint`, with no suite run. **Joint 40 lands first** (Arch #34, 30 December); Port B's joint takes it in, and only then runs, once. Tell the present Port B at once when joints 39 and 40 have landed: some of its work waits for them. Until joint 40 is on `main`, `substrate/obligations`, `calendar` and `analysis` are ours. `claude/sm-b*` isn't changed by us.

**We owe its `ui/question`,** or it builds them: "Plan what to do", the link to `/app/action-plan/<question>` (`owed/ui-plans.md`); and who else said that another answer does or doesn't speak against a claim (`VersionListed`; `owed/br-12a.md`).

**Not ours** unless Arch says so: the packages that section 3 gives Port B, `ui/ai`, `ui/question`, `slice/use-counts`, `substrate/datasets` (1297 needs it: ask), `kernel/work` with what item [1229](rulings/1229.md) changes; the tests of AI models (Arch's). **A records worker's:** the pages in `port/owed/` since 1059 aren't taken into [`OWED.md`](../engineering/slices/port/OWED.md) yet.

## For Arch: decisions and texts not numbered or folded yet

None of it Bob's words. Each stands in its unit's `body.md`, with the entries to fold. Numbers of ours given and without a page when this was written: 1284, 1285 and 1287 to 1299. `gb4xz2` still describes an AI credential bound to the main program; the keyholder and the gateway took its place.

**Readings, for Bob to overturn;** none is his word, and nothing waits for one. The weightiest; all stand in the `body.md`:

1. **With joint 39:**
   - A rule whose vote was reversed or amended reads "undetermined" and never "not in force", also where it was plainly rescinded, until its end is recorded (1289).
   - A rule whose repeal was itself reversed isn't brought back for certain, so a duty under it may show as overdue again (1289).
   - A target counts as met or not met only if its rule is known to have stood on every day of the period measured (1290).
   - A finding whose duty only a hidden paper takes away keeps its strength for every reader, also for one who sees that paper (1288).
   - An AI's suggestion that is its own words isn't there at all for whoever may not see everything the AI had read, though one limited paper may have nothing to do with it (1292, 1294; with joint 40 also 1298, 1299).
2. **With joint 40:**
   - Where it isn't known whether an office was still part of a body, and the closed days without that body aren't known, its duty is never called overdue and no list of what is overdue shows it (1295, reading 1).
   - Work that members do on an AI's question keeps the question, but its words stay the AI's until somebody takes them up, so a member can lose sight of their work (1298, readings 1a and 2).
   - Such a question can be concluded, and even published, while its words are missing (1298, reading 2c). A case is refused while its question reads "These words were removed for good."
3. **With 6c:** its readings 1, 2 and 4 (`design.md` §7): that a document is the office's own is the team's word; a covered word in the passage that shows the undoing is left in sight, and a covered day keeps it out; a document dated by a month or a year alone stays out of the case.
4. **With 13 C:** the team, and not Civicsmith, says that nothing settles a law's open words; and a motive in a member's own words is shown to the publisher before signing, and not refused.

Earlier ones, in the same section: 1318 and joint 38, `git show 28fae298c9:docs/harvest/HANDOFF.md`; before them, the same of `4a3d619b5c`; the decisions of Ports #23 to #29: the rulings up to [1082](rulings/1082.md).

## What was learned

- **What is said of a government is read until a reading finds nothing that weighs.** Reader after reader found faults in joint 39, until one place judged how a rule ends (`slice/norm-answers` now asks `substrate/norms`). A list kept by hand of what must be seen missed papers in five readings; hence 1297.
- **A reader's own mend is read too:** most of them find something in, or beside, the last one's.
- **The canon joins a new flaw notice into an open one on the same item:** look at a notice's "from" lines before closing it.
- **An `ids.txt` may be prose, or name keys of the canon.** Hand `merge26.sh` only `ids-final.txt`: it closes all it is given.
- **Don't pause a runner with a signal:** its checks end with it, and begin anew.

## Holds

- **No AI is asked,** of any provider (item [1135](rulings/1135.md): "So stop testing until the AI tests have themselves been fully tested and debugged, and corrected."). What Bob allowed since has ended (item [1303](rulings/1303.md)).
- **Who says that a rule was broken** (items [990](rulings/990.md), [991](rulings/991.md), [995](rulings/995.md)): the evidence decides, and Civicsmith states what it shows; never a member, and it is never written that Civicsmith or a list decides.
- **The report of a fault** is built just before the first general release (item [1113](rulings/1113.md)).
- **No list is shipped as it stands:** the twelve are drafts that no person has checked ([1049](rulings/1049.md)).
- **Court orders** (items [727](rulings/727.md), [731](rulings/731.md)): nothing new is built to remove, withhold or destroy something because a court orders it. One document that is illegal to possess can still be destroyed in a published case (item [772](rulings/772.md)).
- **Nothing removes a whole follow, watch, request or sweep** (item [716](rulings/716.md)), nor a whole import from a register (item [799](rulings/799.md)).
- **Contracts near the limit of 100,000 bytes,** measured on joint 40's branch at `02acb00efa`, without 1298 and 1299. **Past it:** `slice/assistant` 102,235. Near it: `intake/capture` and `intake/interpretation` 99,986, `substrate/time` 99,974, `intake/text` 99,973, `slice/contradiction` 99,970, `substrate/norms` and `substrate/money` 99,967, `ui/shell` 99,965, `substrate/obligations` and `slice/citing` 99,935, `substrate/analysis` 99,919, `slice/plans` 99,653, `slice/find` 99,519, `slice/determinations` 99,432, `slice/docket` 99,147, `slice/project-stances` 98,977, `slice/filings` 98,458, `slice/case-facts` 98,425. With 1298 `slice/citing` is 99,873 and `slice/project-stances` 99,047. Whoever opens one shortens its comments first; the next change to `slice/docket` splits the package.
- **Never start** the old runs of workflows (`waveNN-pieces.js`, `six-pieces.js`, `small-p2*`, `wizard-scripts`): they are done.

## With Bob

**Open in the viewer** at 16:30 UTC on 30 December: `qnn2jttnj` alone, on the AIs, Arch's. None of our work hangs on one. Answered that day: `qmv4v144q` (item 1300) and `qjgj4ejj1` (section 6). To look: `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs questions`. That something waits for him is written only with his own words, and where he typed them (item 1160).

- **Before the trial installation** he is told first (item 1160, reading 4); so before a real install, or anything else that item names.
- **Only he can do:** [`OWED.md`](../engineering/slices/port/OWED.md), "Only Bob can do". The two hosts of item [1104](rulings/1104.md) answer now, so `nnnrew9xp` is a small job, Port B's.
- **Who keeps the rule lists,** that is, who writes, checks and defends them, isn't decided (item [994](rulings/994.md)).
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.
- **Reserved by him:** the browser tool: "shouldn't be listed in the browser stores until I've confirmed that it's ready for general release" (in the viewer, 22 December, item [377](rulings/377.md)). Secret scanning by GitHub: "Extensive experience indicates that no scanning is needed." (to Port #7, 23 December, item [422](rulings/422.md)).

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. Arch alone numbers them, from the pull requests' descriptions. The next free item is **1306** (30 December, 16:30 UTC; 1305 is Port B's); ask Arch before you use one |
| What is owed; the job of each open flaw | [`OWED.md`](../engineering/slices/port/OWED.md) and the pages in `port/owed/`; [`faults-now.md`](../engineering/slices/port/faults-now.md), section 8 |
| How a contract, a package and a unit are made | [`RULES.md`](../engineering/slices/contracts/RULES.md); [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| **To take the runs over** | From `claude/p38-scratch`, never merged. (1) Under your own scratchpad `S`, put what stands in `scratch/p38/` into `S/p18`, but the contents of its `units/` straight into `S/p19`; so the units' notes stand in `S/p19/units/`. (2) In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, replace with `sed` `/tmp/claude-0/s/746032481206/scratchpad` by `S`, and `session_012hdw2SAo9v3jTJQdTHoPjC` by your session's id. (3) In `runs/save.sh` change p38 and "Port #38" to your number, and in `runs/worker.md` "Port #38"; begin your own list, `todo-p39.md`. (4) The first paragraph of `runs/later.md`, to which every worker is sent, is of 30 December, 13:10 UTC: bring it up to `main`. (5) The runners `run-br-*.mjs` name worktrees under `/home/user/`: make each with `runs/tree.sh` first |
| How a worker is started | With the Agent tool. Its prompt names `runs/worker.md` first, which binds every worker, then the unit, the worktree, the branch, what to read, what it closes, and what to return |
| The units' notes | `units/br-*/` for the rebuild, `units/notices/` for the notices (`sorted-38.md` first): `left.md`, `findings.md`, and `body.md` for the pull request. What items 1083 to 1129 ask of each unit: `units/rulings-1083-1129.md`. The screens' are under `units/screens-*/` |
| `runs/save.sh`, `runs/saveloop.sh`, `runs/push.sh` | `save.sh` pushes the scratch to your branch, of `units/` the `.md` files and little else. `saveloop.sh` runs it every 20 minutes, and `push.sh` with it: start it with `setsid`, again after each restart of the container. `push.sh` pushes your branches' commits that GitHub lacks, but none with an open pull request |
| `runs/merge26.sh <pr> [<ids>]` | Merges by the rule of item 1005, and closes the notices named. Run it in the background; it ends with `MERGED`, `CONFLICT`, `CLOSED` or `CI FAILED`. If the permission check refuses a merge, tell Arch its words and go on with the rest |
| `runs/after.sh <pr waited for> <pr> [<ids>]` | Waits until the first is merged, then runs `merge26.sh` for the second |
| `runs/cifail.sh <pr>`; `runs/tree.sh <branch without claude/>` | What failed in `ci`; makes a worktree at `/home/user/<name>`, with its packages |
| The limit on whole checks | `runs/pnpm-limit-p24.sh`: copy it to `/root/.local/bin/pnpm`, executable, with the real pnpm in its line `R=` |
| Bob's two private pages (of the old account: another can't open or update them; Arch #35 makes new ones, from the tests' store) | Port state, slug `69a1e05e-cf29-4a3a-99bf-0dfa51148fac`; the AI model map, slug `f4c0fa5b-7363-4d4e-a7f7-437e2b126d91`. How each is updated: `units/pages/left.md`, and [`port-state-notes.md`](port-state-notes.md) |
| Arch, the discussion session | Arch #34 (`session_012hdw2Sf52Lvkce4sF4GqML`, on the old account), or whoever follows it: `list_sessions` shows it, and [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md) says who hands over to whom. It numbers decisions, folds, and orders the merges: ask it for a number for each merge with code, and send one line at each merge with the entries to fold and the count of avoidable test runs |
| The second session | Port B #18 of the old account has stopped; Port B #19 follows, once Bob starts it. Its branches are `claude/sm-b18-*`, its notes `claude/port-b18-scratch`. Short messages about which files are whose, and what has landed, go straight to it; all else through Arch |
