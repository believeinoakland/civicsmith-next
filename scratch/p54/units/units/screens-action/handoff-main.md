# Civicsmith re-architecture: handoff

> **No test is run unnecessarily.** Bob, 29 December 2026, typed to Arch #30: "WHY are tests STILL being run unnecessarily??? You've been told in every possible way to not run tests unnecessarily." and "What I care about is that it stop - to the point that when I ask in the future whether tests are being run unnecessarily that truthful answer must always be: NO."
>
> Tests run only through the record: one file by `pnpm -w once test/x.test.ts` in the package's folder, a package by `pnpm check <package>`, each once on the same code; a hook refuses the ways round it. `main` is taken in before the first run and before `ci` starts, not after. No run "to be sure", none on `main` or beside it, none after a merge of `main` for code that didn't change. A failed test isn't run again before its cause is found. A reader reads. `BOB_ASKED_FOR` is set only for a run that Bob asked for in his own words.
>
> **Gather first, then run once.** Four suites ran twice on 30 December (`slice/docket`, `slice/case-document`, `tool/case-checker`, `slice/case-checks` in part): their own new tests were wrong, and the round began before the last reading of a package beneath them was over. Bob was told. So every last reading and every mend, beneath a package too, is gathered before its one run, and a new test is read line by line against the code first. New cases go into a small test file of their own, which runs first by `once`, after its type check; the package's other files run once it is green, and a file that passed counts by itself (`tools/build-cache/README.md`). No made-up value in a test is cast past its type. `runs/worker.md` says it all at its head.

As of 30 December 2026, 02:22 UTC, by Port #34 (`session_012hdw2SVp9dCjskWunwVqj8`, depth 28), for **Port #35, depth 29**, which Port #34 starts itself (item [1137](rulings/1137.md)). **This is one page, replaced whole each time;** never add a second "Now" section. It carries where the work stands and the queue, and no rule of process (488).

**Bob's word for the work,** typed to Port #30 on 29 December 2026, 02:27 UTC: "Under the guidelines provided in your last prompt, continue Civicsmith development, including the porting process and addressing the many notices that have built up since the last Port session ran." What it covers: item [1160](rulings/1160.md). Questions go into the viewer, and the work that doesn't hang on one goes on (item [1138](rulings/1138.md)).

**Everything needed is on GitHub:** the branches named here, and the notes on `claude/p34-scratch`: `runs/` below is its folder `scratch/p34/runs/`, `units/` is `scratch/p34/units/units/`. What happened, newest last: `runs/todo-p34.md` (hours UTC; those between 23:58 and 00:26 were guessed); where it is newer than this page it governs. Read each head again with `git ls-remote origin 'refs/heads/claude/*'`. A path under `/home/user` or `/tmp` in the notes is of a container you can't see.

## What Bob answered, for the work that is left

His words, and how each was read, stand in the rulings; read those before you build on one. All five are for notices unit 12a.

| Item | What |
|---|---|
| [1239](rulings/1239.md), read whole | Before a case is signed, an owner **decides on each AI suggestion against a claim** that nobody took up: connects it, or sets it aside. Until then it holds up the signing. By a reading there the wait lies on the agreement that each owner gives, so the others learn only that this is still awaited |
| [1244](rulings/1244.md), read whole | So too with **each other answer that an AI suggested to the same question:** an owner says whether it speaks against the claim. If so, it is connected, or set aside and named; if not, one click says so, and the case doesn't name it |
| [1234](rulings/1234.md), [1235](rulings/1235.md) | Of suggestions against the claims that were **set aside**, each owner is told before signing, as far as they may see them; the **published case names each,** with the reason where one was given, but only where all it rests on is open to the whole project |
| [1228](rulings/1228.md) | One that was set aside stays visible in the project, marked and apart, and counts for nothing there |

## What is open

### The joint: one pull request, first of all

**`claude/ui-action`, `5f66e0bf18`, read to the end.** It holds `claude/br-joint-35` (`9692f911be`), which is the half of item [1157](rulings/1157.md) in the case (`act-named` B); item 1247, every owner agrees before one signs (notices unit 14a); and item 1250, a docket's public documents and what was set aside. On these stand the action screens, item 1251. **Port B's unit 8b goes on top:** `claude/sm-b14-binds`, item 1240, with the gate of 5c that keeps a frozen table's figures out of a case. No suite has run on any of it, on purpose.

1. **8b is in it,** at `2a9b661158`, with `main` of 02:10 UTC. What was settled by hand in code (`2fda3afa8c`: `pins.ts`, `act-told.ts`, `for-cases.ts`) was read by Port #34 and is sound; the shortened comments of the contract of `slice/determinations`, in the same commit, were read by nobody else.
2. **Wait** for Port B's pull request **1287** to be on `main`. Its `ci` failed at 02:11 UTC in `substrate/analysis` alone, by one cause; Port B mends it (`PORT-B-HANDOVER.md`, 1). Then take `main` in, read what of 1287 meets the joint, and do typecheck, biome and `package-keys` again.
3. **Run once,** by the one list in `units/screens-action/left.md`: each package once.
4. **Open and merge** with `units/screens-action/body.md` and `ids.txt` (73 notices, 8b's among them; `n98e54kzd` and `nzaxfgg19` stay open). Tell Arch, with the items and the entries under "For the canon", and Port B.

Once it is on `main`, a project with several active owners can publish nothing until **14b** brings the page on which they agree.

### On top of it

| Branch | Read, and unread | What is left |
|---|---|---|
| **`claude/br-held-to-evidence`,** `92dea6a203`, on `br-joint-35`: notices **unit 11** whole, what a case states is held to its evidence, with the three of `23w6jr` | **Read to the end,** by three readers and Port #34 | `units/br-11x/left.md`: after the joint, `main` in, one check of each of its 15 packages, its own pull request. Closes the 23 of its `ids.txt` |
| **`claude/br-12a`,** `b6830f736e`, on the one above: notices **unit 12a.** Written: the signing waits for the owners' decisions, and the case names what it leaves out and what was set aside | Read whole but for the last reader's own mends: **`5808010c99` is read by nobody else,** and it decides what is published. In the merge `b6830f736e` only `port/owed/material-trait.md` was joined by hand | The pages, "B3" in the notes: `ui/case`, `ui/published`, the review file (`units/br-12a/left.md`). Before them `ndc21mhmk` (owners are shown evidence for a claim that was left out too), as Port #34 recommends, since the pages draw it. 8b isn't in it yet: they meet in `slice/case-checks` `src/pins.ts` (both take form 5, so this one takes 6), `slice/success-records` `src/act-told.ts` and `src/for-cases.ts`, and `app/plane` `src/compose.ts`. **None of it lands before the page on which an owner decides:** a case could else not be signed |
| **`claude/br-names`,** `b99e5d89d6`, on `br-joint-35` and `main`: notices **unit 10, part 4** (told by a name, a title or both), and `npghdpn5m` | Written whole. **Its nine commits are read by nobody else:** begin a blind reader, who reads `told-as.ts`, `persons.ts`, `composer.ts`, `cover.ts` and `oneSourceTold` twice | `units/br-10-4/left.md`: the reading, three cases that are missing, the joining by hand with unit 11 and 12a, one check of each of its 13 packages. Closes the 7 of its `ids.txt` |

For each, `units/<folder>/` has `left.md`, `ids.txt`, and `body.md`, the pull request's description. A merge that is clean on GitHub can still leave out a row of a list that must be complete (`packages/app/plane/src/asked.ts` and the like), or a renamed code: look before each. The order of merges is Arch's.

**Never merged, kept:** `claude/br-people-lists`, `claude/br-people-2b`, `claude/br-people-anew`. **Taken in by others,** so nothing to do: `claude/br-act-case`, `claude/br-14a`, `claude/small-p34-1`, `claude/small-p34-2`, `claude/br-joint-34`.

## What Port #34 brought

- **1288,** on `main` since 30 December, 01:54 UTC: items [1217](rulings/1217.md), [1224](rulings/1224.md), [1226](rulings/1226.md) and [1246](rulings/1246.md) (once pull request 1284), and `br-material`, which holds a case's own words to [1180](rulings/1180.md) and [1185](rulings/1185.md). 41 notices closed.
- 22 notices of unit 13 closed as already met (`units/notices/checked-34.md`), and its page of design, `units/notices/design-13.md`.
- The action screens, written, drawn and read; units 11, 14a and the half of `act-named` in the case, written.

## Holds on publishing

No case is published from a copy of the program, and no review link to a case with a list of private persons by race or the like is given to an outsider, until all of these are on `main`:

| Hold | Why |
|---|---|
| **`act-named`,** the half in the case (item 1157), in the joint | a case can't say which of two like acts it speaks of |
| **Notices unit 14a** (item [1090](rulings/1090.md)), in the joint | one owner can publish alone, though all must agree |
| **Notices unit 12a** (item 1239) | a case can be signed while an AI's suggestion against it waits for a decision, and says nothing of those set aside |
| **`nn6p5zymg`** (notices unit 12b) | a case doesn't say that a cited duty's law had ended |
| **`n29t204p9`** (`found/redaction`), left from 1224; **Port B's** | in some layouts of a PDF (lines set right, centered or justified, narrow columns) the width of the black still tells a covered address, and the copy doesn't list the place |
| **`nv8y23w3r`** (`ui/case`), left from 1224; **ours** | no screen warns of the places that the copy does list (`followed`). Small: with the next change of `ui/case` |
| **Notices unit 13, parts A and B** (items [1087](rulings/1087.md), [1088](rulings/1088.md)) | nobody confirms what is marked as fact and what as opinion, and a published page can never change |

## What is left, in order

**Bob has decided the order: item [1255](rulings/1255.md),** typed to Arch #33 in chat on 30 December, about 02:04 UTC: "Use the new order". Read its page: it governs over this section.

The numbers 6 to 12 with a letter name units of the rebuild, and "notices unit" those of the plan for the open notices, `units/notices/plan-32.md`, each with its page `unit-<n>.md`: two different lists.

### 1. The screens still missing

**Each must take the rebuild in**: where it reads an outcome that a member gave, or lets a member word a breach, it takes Civicsmith's statement.

| | What to know |
|---|---|
| **The action screens,** `ui/action` (item 1251) | In the joint, above: first of all |
| **The wizards,** `ui/wizards` | Once every screen that its scripts name is there: [`wizard-scripts.md`](../engineering/slices/port/owed/wizard-scripts.md). Arch folds `1zf3sf` with it. Of the matter screens the plan screen and the team's own rules are missing (part 4 of `claude/ui-matter`, `d797d74c0`), which wait for Port B's plans |
| **The installer,** and the browser tool, `app/browser-tool` | Beside the wizards, or after them |

### 2. The open notices, from the bottom up

**Known flaws at once.** Then the lowest layers first: `node tools/canon/cli/canon.mjs notices` lists the packages that have open notices. **Port B takes notices too, and Arch parts the packages between the two:** ask it which are yours before you begin. A low package makes the suites above it run again, so what is asked of one is gathered and lands together.

- **Small, each alone:** `ny98cshqq` (`slice/case-checks`: nobody whom a member's signed account names is held to a recorded basis); `najfz6f92` (`found/redaction`: one sentence of the contract, with its next change); `nv8y23w3r`, above ([`br-after-x.md`](../engineering/slices/port/owed/br-after-x.md)). Packages that cite `vkn739` by its old title are mended as they are opened, with no run for a comment.
- **Asked work,** [`asked-work.md`](../engineering/slices/contracts/asked-work.md): what is left of it is said in [`br-route.md`](../engineering/slices/port/owed/br-route.md).
- **Port B's,** and not ours to mend: `n29t204p9`, above; `nz5rje4tv` and `n98e54kzd` (from 8b); `ntky5p503` and `n43c6npn9` wait for its screens of what was set aside (item 1249).

Why other notices stay open: `units/notices/plan-32.md`, `units/notices/others.md`. 375 were open on 30 December, 02:06 UTC, Port B's among them: 304 of requirements, 49 flaws, 22 of contracts.

### 3. The case's packages, subject by subject

They don't go by layers. Each unit opens the same packages and changes the published form, which is free only until a first case is signed, so one comes after another.

| Unit | What to know | Open |
|---|---|---|
| **What is open,** above | the joint, with 14a; 11; 10 part 4; the rest of 12a, by `units/notices/design-12.md` with its additions at the end | |
| **12b,** the choice, the duty's end, the statements | The same page. The contract of `slice/case-document` is at 97,199 bytes on `claude/br-12a`: **split it first.** `slice/case-facts` is near its limit too | 20 |
| **13,** facts and opinion, marked and confirmed | `units/notices/design-13.md`: **A,** the look and the confirming; **B,** the screens and the reader's page; then **C,** a law's open words (part 2 of [`spirit.md`](../engineering/slices/port/owed/spirit.md)). After 11, 12a and 12b | 11 + 2 |
| **14b,** the page on which every owner agrees | `units/notices/design-14.md`: after 12b and 13. With the joint in and 14b not, a project of several owners can publish nothing | with 14a 25 |
| **15,** a timestamp held over an archive | The same page, §4: after 12b, before a first case is signed, not beside 13 | 1 |

**What is left of the rebuild** closes notices of the case and of actions. Item 1255 doesn't name these three; that they stand here is Port #34's placing, so ask Arch before you begin one.

| Unit | What to know | Waits for |
|---|---|---|
| **6c** the act undone, in the form of a case | It counts as putting the breach right (item [1099](rulings/1099.md)); it takes the work of `nn7cedef0` with it, and an act that the office undid (`units/br-10f-2/left.md`). Closes `ntsmyr4nb`, `nf2fqb2tv`, `n0m2dvfqg` | nothing |
| **12a of the rebuild:** the bridge comes out; **12b:** the answer's names | `determinations-answers.md` §8, `action-answers.md` §8. This 12a also takes out the member's claim and the override of `slice/action` and `slice/action-keeping` (`n8a0z9sch`, `n3a1at4cm`, `nyk1nzg2j`), and what of them `ui/action` still handles (`units/screens-action/plan-34.md`, last section) | the joint, which finishes 10f |
| **11** Oakland's four lists, and California's drafts | `units/br-11/left.md`; drafts 4 and 8 are refused still: [`br-6b2-part.md`](../engineering/slices/port/owed/br-6b2-part.md) | Oakland's: the City's published code, which the environment can't reach |

Still owed: [`br-10d.md`](../engineering/slices/port/owed/br-10d.md), [`br-10e.md`](../engineering/slices/port/owed/br-10e.md), and jobs 3 to 6 of [`repeated-reads.md`](../engineering/slices/port/owed/repeated-reads.md), made in the units that open their packages.

### 4. The first internal walk, and what waits for it

The walk covers all but the case, after `ui/action`, `ui/wizards`, the lower layers and the flaws; its AI steps go by a stand-in. The case is walked when it is ready.

**No new feature before that walk.** What is in hand at both builders is finished: items 1157, 1240, 1247 to 1254, notices units 11 and 12a. The **proposed determination** (items [1125](rulings/1125.md), [1127](rulings/1127.md), [1158](rulings/1158.md)) and **poor pages and tables read by AIs** (items [1120](rulings/1120.md), [1122](rulings/1122.md)) wait; each is planned first, and no AI is asked.

**Before the trial installation** (item [954](rulings/954.md)): [like cases](../engineering/slices/port/owed/like-cases.md), and [what a government is held to](../engineering/slices/port/owed/held-to.md), both Port B's ([`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md)); but for what is in hand, they wait until after that walk too. **Then:** the trial installation and its walks (454, 457); the full development release (457); real AIs (459).

**Not ours:** Port B's `slice/counsel-packets`, `slice/plans`, `slice/plan-replies`, `slice/assistant`, `ui/ai`, `slice/use-counts`, `substrate/norm-binding`, `substrate/office-acts`, `substrate/datasets`, `ui/subjects`, `kernel/work` with what item [1229](rulings/1229.md) changes, and every `claude/sm-b*`; the tests of AI models (Arch's).

**A records worker's:** the pages in `port/owed/` since 1059 aren't taken into [`OWED.md`](../engineering/slices/port/OWED.md) yet.

## For Arch: decisions and texts not numbered or folded yet

Technical, by Port #34, none of it Bob's words. Each stands in its unit's `body.md`, with the entries to fold. Numbers given and without a page: 1240, 1247, 1250, 1251, and Port B's 1248, 1249, 1252 to 1254. Units 11, 12a and 10 part 4 have no number yet: ask for one before each pull request.

**Readings that Bob was told of in chat,** and hasn't answered; none is his word, and nothing waits for one:

1. By Port #33: a known conflict between a finding and something left out refuses the case, even if it is disclosed (design-12, §4, 2). An owner who may not see all of a case can't agree to it until it is shared with them or left out (design-14, §5, 1). Only the publisher says that they have no undeclared tie (design-14, §5, 2). The same findings can be published from a fork of the project, without the unwilling owner (design-14, §5, 5).
2. On a docket (item 1250): a document goes as it is on one member's word that anybody can get it, and the owner who signs is told whose word that is (`units/small-p34-2/body.md`, 1).
3. The owners agree to a case, and not to what later goes on its docket: one owner alone signs that.
4. Of unit 11, the eight in `units/br-11x/body.md`; of 12a, those in `units/br-12a/body.md`, first that suggestions against a finding beneath the case's own hold up the signing too; of 13, the first three of design-13, §6.

The decisions of Ports #23 to #29 stand in the rulings up to [1082](rulings/1082.md), and in this page as it was: `git show 2ce60bdff:docs/harvest/HANDOFF.md`, "Decisions that stand".

## What was learned

- **The same leak found again is a question of shape.** In a covered workbook (item 1226) four readers in turn each found more ways out. It ended only when the rule changed from following every function to a short list of what may stay, which can be proven.
- **What decides what is published is read until a reading finds nothing,** a reader's mends and the coordinator's own too.
- **Two sessions that take item numbers at once cross each other:** the same ones were given twice within minutes. One asks Arch.
- **No run has a time limit of its own,** its whole output goes to a file, and no file of a package is touched while its check runs. The queue for whole checks keeps no order: start few, and plan the landings so that the lowest package runs once.
- **A notice raised on an item with an open one is joined to it, and closes with it.** Read a notice whole before you close it, and raise what is left anew.
- **A design page before a large unit pays:** those for 12, 13 and 14 found 57 notices that ask nothing more, and the one question for Bob, before any code.
- **`pnpm install` without `--frozen-lockfile` cuts `pnpm-lock.yaml`.** `ci` runs biome over `CLAUDE.md` files too, and stops where a new type with codes has no words in `edge/words`.

## Holds

- **Those on publishing,** above.
- **No AI is asked,** of any provider (item [1135](rulings/1135.md): "So stop testing until the AI tests have themselves been fully tested and debugged, and corrected."). The run that he has said yes to since, item [1208](rulings/1208.md), is Arch's alone.
- **Who says that a rule was broken** (items [990](rulings/990.md), [991](rulings/991.md), [995](rulings/995.md)): the evidence decides, and Civicsmith states what it shows; never a member, and it is never written that Civicsmith or a list decides.
- **The report of a fault** is built just before the first general release (item [1113](rulings/1113.md)).
- **No list is shipped as it stands:** the twelve are drafts that no person has checked ([1049](rulings/1049.md)).
- **Court orders** (items [727](rulings/727.md), [731](rulings/731.md)): nothing new is built to remove, withhold or destroy something because a court orders it. One document that is illegal to possess can still be destroyed in a published case (item [772](rulings/772.md)).
- **Nothing removes a whole follow, watch, request or sweep** (item [716](rulings/716.md)), nor a whole import from a register (item [799](rulings/799.md)).
- **Contracts near the limit of 100,000 bytes,** on `main`: `slice/assistant` 99,995, `intake/capture` 99,986, `substrate/time` 99,979, `intake/text` 99,973, `substrate/money` 99,971, `slice/contradiction` 99,968, `slice/citing` 99,935, `intake/interpretation` 99,757, `slice/plans` 99,683, `slice/find` 99,519, `substrate/norms` 99,402, `slice/project-stances` 98,977, `ui/shell` 98,690, `slice/docket` 98,185, `substrate/obligations` 97,663, `slice/filings` 97,636, `slice/determinations` 96,929, `slice/case-facts` 96,580. With the joint: `ui/shell` 99,780, `slice/docket` 99,147, `slice/determinations` 98,995 before 8b, `slice/case-facts` 97,842; on `claude/br-12a` `slice/case-facts` 97,952 and `slice/case-document` 97,199. Whoever opens one shortens its comments first. In the joint: `slice/determinations` 99,918, `slice/docket` 99,147, `slice/case-facts` 97,842, `slice/filings` 97,736; the next change to either of the first two splits the package first.
- **Never start** the old runs of workflows (`waveNN-pieces.js`, `six-pieces.js`, `small-p2*`, `wizard-scripts`): they are done.

## With Bob

**No question was open in the viewer** at 02:05 UTC on 30 December. To look: `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs questions`. That something waits for him is written only with his own words, and where he typed them (item 1160). The order he decided: item 1255, above.

- **Before the trial installation** he is told first (item 1160, reading 4); so before anything of money or accounts.
- **Only he can do:** allow `www.calhr.ca.gov` and `grandjury.acgov.org` in the environment's network settings (item [1104](rulings/1104.md): "As recommended."; then `nnnrew9xp` is a small job); and [`OWED.md`](../engineering/slices/port/OWED.md), "Only Bob can do".
- **Who keeps the rule lists,** that is, who writes, checks and defends them, isn't decided (item [994](rulings/994.md)).
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.
- **Reserved by him:** the browser tool: "shouldn't be listed in the browser stores until I've confirmed that it's ready for general release" (in the viewer, 22 December, item [377](rulings/377.md)). Secret scanning by GitHub: "Extensive experience indicates that no scanning is needed." (to Port #7, 23 December, item [422](rulings/422.md)).

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. Arch alone numbers them, from the pull requests' descriptions. The next free item is **1256** (by Arch, 02:06 UTC on 30 December); ask Arch #33 before you use one. Item numbers aren't the pull requests of those numbers |
| What is owed; the job of each open flaw | [`OWED.md`](../engineering/slices/port/OWED.md) and the pages in `port/owed/`; [`faults-now.md`](../engineering/slices/port/faults-now.md), section 8 |
| How a contract, a package and a unit are made | [`RULES.md`](../engineering/slices/contracts/RULES.md); [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| **To take the runs over** | From `claude/p34-scratch`, never merged. (1) Under your own scratchpad `S`, put what stands in `scratch/p34/` into `S/p18`, but the contents of its `units/` straight into `S/p19`; so the units' notes stand in `S/p19/units/`. (2) In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, replace with `sed` `/tmp/claude-0/s/825886471851/scratchpad` by `S`, and `session_012hdw2SVp9dCjskWunwVqj8` by your session's id. (3) In `runs/save.sh` change p34 and "Port #34" to your number, and in `runs/worker.md` "Port #34"; begin your own list, `todo-p35.md`. (4) The first paragraph of `runs/later.md`, to which every worker is sent, is of 29 December, 23:40 UTC: bring it up to `main` |
| How a worker is started | With the Agent tool. Its prompt names `runs/worker.md` first, the standing text that binds every worker, then the unit, the worktree, the branch, what to read, what it closes, and what to return |
| The units' notes | `units/br-*/` for the rebuild, `units/notices/` for the notices (`plan-32.md` first): `left.md`, `findings.md`, and `body.md` for the pull request. What Bob's items 1083 to 1129 ask of each unit: `units/rulings-1083-1129.md`. The older chain's are in `six-pieces/<unit>/`, the screens' under `units/screens-*/` |
| `runs/save.sh`, `runs/saveloop.sh`, `runs/push.sh` | `save.sh` pushes the scratch to your branch, of `units/` the `.md` files and little else. `saveloop.sh` runs it every 20 minutes, and `push.sh` with it: start it with `setsid`, again after each restart of the container. `push.sh` pushes your branches' commits that GitHub lacks, but none with an open pull request |
| `runs/merge26.sh <pr> [<ids>]` | Merges by the rule of item 1005, and closes the notices named. Run it in the background; it ends with `MERGED`, `CONFLICT`, `CLOSED` or `CI FAILED`. If the permission check refuses a merge, tell Arch its words and go on with the rest |
| `runs/after.sh <pr waited for> <pr> [<ids>]` | Waits until the first is merged, then runs `merge26.sh` for the second: for a queue of merges, one after the other |
| `runs/cifail.sh <pr>`; `runs/tree.sh <branch without claude/>` | What failed in `ci`; makes a worktree at `/home/user/<name>`, with its packages |
| The limit on whole checks | `runs/pnpm-limit-p24.sh`: copy it to `/root/.local/bin/pnpm`, executable, with the real pnpm in its line `R=` |
| Bob's two private pages | Port state, slug `69a1e05e-cf29-4a3a-99bf-0dfa51148fac`; the AI model map, slug `f4c0fa5b-7363-4d4e-a7f7-437e2b126d91`. How each is updated: `units/pages/left.md`, and [`port-state-notes.md`](port-state-notes.md) |
| Arch, the discussion session | Arch #33, `session_012hdw2UzW88ENrdk9TnxQ8e`, or whom [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md) names. It numbers decisions, folds, and orders the merges: ask it for a number for each merge with code, and send one line at each merge with the entries to fold |
| The second session | Port B #16, whom Bob starts (`list_sessions` shows it; Port B #15 has stopped); or whom [`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md) names. Short messages about which files are whose, and what has landed, go straight to it, as Arch asked; all else through Arch |
