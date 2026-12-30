# Civicsmith re-architecture: handoff

> **No test is run unnecessarily.** Bob, 29 December 2026, typed to Arch #30: "WHY are tests STILL being run unnecessarily??? You've been told in every possible way to not run tests unnecessarily." and "What I care about is that it stop - to the point that when I ask in the future whether tests are being run unnecessarily that truthful answer must always be: NO."
>
> Tests run only through the record. Since pull request 1224 a hook refuses every way round it: one file goes by `pnpm -w once test/x.test.ts` in the package's folder, a package by `pnpm check <package>`, and never both on the same code, since `check` runs again what passed by `once`. No run "to be sure", none on `main` or beside it to compare, none after a merge of `main` for code that didn't change: `ci` does that. `main` is taken in before the first test run and before `ci` starts, not after. A failed test isn't run again on the same code before its cause is found. A reader reads. `BOB_ASKED_FOR` is set only for a run that Bob asked for in his own words. `runs/worker.md` says it to every worker, at its head.
>
> Since pull requests 1248 and 1250 (on `main` at 21:28 UTC) the gate itself doesn't run a file again that passed by `once`, refuses one that failed on the same code, and wants `main` taken in first: so each branch takes `main` in before its next run.

As of 29 December 2026, 22:20 UTC, by Port #33 (`session_012hdw2ScGbbMhxLZdVMPTka`, depth 27), for **Port #34**. **This is one page, replaced whole each time;** never add a second "Now" section. It carries where the work stands and the queue, and no rule of process (488).

**Bob's word for the work,** typed to Port #30 on 29 December 2026, 02:27 UTC: "Under the guidelines provided in your last prompt, continue Civicsmith development, including the porting process and addressing the many notices that have built up since the last Port session ran." What it covers: item [1160](rulings/1160.md). Questions go into the viewer, and the work that doesn't hang on one goes on (item [1138](rulings/1138.md)).

**He starts Port #34 himself,** with the prompt that Port #33 gives him in chat: he typed to Port #33 on 29 December, about 22:15 UTC, "Prepare to refresh. Finish up your work, and produce a prompt."

**Everything needed is on GitHub:** the branches named here, and the notes on `claude/p33-scratch`: `runs/` below is its folder `scratch/p33/runs/`, `units/` is `scratch/p33/units/units/`. What happened, newest last: `runs/todo-p33.md` (hours UTC); where it is newer than this page it governs. Read each head again with `git ls-remote origin 'refs/heads/claude/*'`. A path under `/home/user` or `/tmp` in the notes is of a container you can't see.

## First of all: what Bob answered today

His words, and how each was read, stand in the rulings; read those before you build on one.

| Item | What | Whose work |
|---|---|---|
| [1207](rulings/1207.md), [1216](rulings/1216.md), [1218](rulings/1218.md) | What was public goes into a case as it is, names, faces and addresses; a list of private persons by race or the like that wasn't public isn't published; the case's own words stay bound by [1180](rulings/1180.md) and [1185](rulings/1185.md) | X is in; 1266, `br-photos`, `br-material` |
| [1239](rulings/1239.md), over [1227](rulings/1227.md) | Before a case is signed, an owner **decides on each AI suggestion against a claim** that nobody took up: connects it, or sets it aside. Until then it holds up the signing. By a reading there, the wait lies on the agreement that each owner gives, so the others learn only that this is still awaited | notices unit 12a, with 14a |
| [1234](rulings/1234.md), [1235](rulings/1235.md) | Of suggestions against the claims that were **set aside**, each owner is told before signing, as far as they may see them; the **published case names each,** with the reason where one was given, but only where all it rests on is open to the whole project | 12a |
| [1228](rulings/1228.md), [1232](rulings/1232.md), [1233](rulings/1233.md), [1236](rulings/1236.md), [1237](rulings/1237.md) | A suggestion that was set aside stays visible in the project, marked and apart | item 1229, Port B's |

## What is open

Each pull request: `gh api repos/believeinoakland/civicsmith-next/pulls/<number> --jq '"\(.state) \(.merged_at) \(.head.sha)"'`.

| What you find | What to do |
|---|---|
| **1266,** `claude/br-public`, `f0358910a`: **Y** (item 1204), what was public goes as it is, a list that wasn't doesn't go | **Read to the end:** three readers, and the third one's mends (`7c2479c0b`, `5c69efcaf`) by Port #33, who found nothing. `ci` began on that head at 22:20 UTC, and Port #33 set the merge going. See whether it is **merged.** If not: once `ci` is green, `runs/merge26.sh 1266 <ids>`, the ids of `units/br-public/ids.txt`; if so: see that those notices are closed (closing one again does no harm). Either way tell Arch, with the entries to fold, and Port B #14, unless `runs/todo-p33.md` says that it was done. To fold: `6mfsp9`, `vdyj3p`, `vkn739`, `rjqgja`; `wzpvt6`, `8y34bx`, `jbyp51`, `k8jkfx` with the photos. One small gap stands as a flaw on `CaseComposed` of `slice/case-checks` (in a review copy, a contract's number read in a paper that nobody looked through): `act-named`'s half in the case opens that |
| **`claude/br-after-x`** (item 1224), `4dffc8db5`: a duty's day that a hidden paper moves; the black over words in a PDF tells no width; an old title | **Read to the end.** After 1266, by its `left.md`: `main` in (they meet in `slice/renditions` and `slice/case-evidence`: both sides stay), the check of `slice/renditions`, `slice/case-evidence`, `slice/publication` (that of `found/redaction` has passed), the pull request. Closes `njgrz556e`, `nam833n7m`, `n0x0z867a` (two later changes were joined into it: read it whole). **Careful:** `nam833n7m` holds a second flaw, that a cell with a covered address goes whole. Unless `br-cells` lands with it, raise that anew at once: `canon notice found/redaction redactFile units/br-cells/notice.md --kind flaw` |
| **`claude/br-cells`** (item 1226), `7221ca3ee`, on `br-after-x`: of a cell only the address goes, the town stays; what a formula gave that reads a covered cell goes too | Read once (`findings.md`); the reader's own mends, `23086b99a`, the leak by formulas among them, are read by nobody else: somebody new does so. Where it stopped: `left.md`. No suite of `slice/renditions`, `slice/case-checks`, `slice/case-document`, `edge/words` was run. After 1266 and 1224, or in one pull request with 1224 |
| **`claude/br-material`** (unit `material-trait`), `bdc0198f7`: the case's own words give race and the like only with a reason, and no private address | **Read to the end,** the last commit by Port #33 (its `left.md` still says by nobody). After 1266: `main` in (keep one of the two mends in `judging.cases.ts` of `slice/case-checks`), the check of the 14 folders in its `left.md`, the case's one at a time, then the pull request. Closes `nr9s9jwkg`, `nfvs6zsw7`, `nqek36sne`, `njed4bs98`, `npwxkjqzq`, `ncb3ntjbn`, `neya5d1wd`, `nhr7t5crd`; **not** `njtb640mn`, `nsqz7c64f`, `nb8dm1wjw`. To fold: `ew2jnz`, `2d7jtz`, `vkn739`, `vdyj3p` |
| **`claude/br-photos`** (item 1217), `01255768a`: a photo that was public is shown as it is; whether another shows a list of private persons is asked | **Read to the end.** After 1266: `main` in, the 15 checks of its `left.md` (that of `found/images` has passed), the pull request. Closes the 21 of its `ids.txt`. To fold: `jbyp51`, `wzpvt6`, `k8jkfx`, `v61dms`, `8y34bx`, `6mfsp9`, and `fdjans`: an image whose pixels Civicsmith can't read is verified by its file, which is a session's reading against that entry's letter: Arch folds it or says no |

For each branch `units/<its name without claude/>/` has `left.md`, `findings*.md`, `ids.txt`, and `body.md`, the pull request's description. Closing a notice again does no harm.

**The order, Arch's:** 1266, then 1224; photos after 1266. 1226 with 1224 or right after, and `br-material` after 1266, are Port #33's placing. **Port B's 1221 with its 8a** (one pull request, from `claude/sm-b14-joint`) lands once 1266 is in: tell Port B #14 as it merges; it waits for that word. A merge that is clean on GitHub can still leave out a row of a list that must be complete (`packages/app/plane/src/asked.ts` and the like), or a renamed code: look before each.

**Never merged, kept:** `claude/br-people-lists`, `claude/br-people-2b`, `claude/br-people-anew`.

## What Port #33 brought

All on 29 December: 1242 (a date whose provision ended, [1215](rulings/1215.md)); 1239 and 1251 (asked work, parts 4 and 3, items [1203](rulings/1203.md) and [1219](rulings/1219.md)); 1208 (**X,** addresses gone from a copy's file and text, [1175](rulings/1175.md)); 1259 (**10d,** the owners choose a case's rules, [1223](rulings/1223.md)); 1264 (which act a case, a letter and a page speak of, the half beneath the case, [1157](rulings/1157.md), folded by 1268; five notices closed). 17 notices were closed as already met (`units/notices/checked-33.md`, which also says of each notice of unit 10 what of it fell away).

## Holds on publishing

No case is published from a copy of the program, and no review link to a case with a list of private persons by race or the like is given to an outsider, until all of these are on `main`:

| Hold | Why |
|---|---|
| **1266** (item 1204), and for photos and scans **`br-photos`** (1217) | a list that wasn't public can leave with a case |
| **1224** | the black over an address in a PDF tells its width (`nam833n7m`); an end of a law that the owner can't see gives a wrong day (`njgrz556e`) |
| **1226,** its part on formulas | a formula's kept result can tell a piece of a covered address |
| **`br-material`** (items 1180, 1185) | the case's own words can give a person's race or the like though it isn't material |
| **`act-named`,** the half in the case (item 1157) | a case can't say which of two like acts it speaks of |
| **`nn6p5zymg`** (notices unit 12b) | a case doesn't say that a cited duty's law had ended |
| **Notices unit 14a** (item [1090](rulings/1090.md)) | one owner can publish alone, though all must agree |

## What is left, in order

The numbers 6 to 12 with a letter name units of the rebuild, and "notices unit" those of the plan for the open notices, `units/notices/plan-32.md`, each with its page `unit-<n>.md`: two different lists.

### 1. The main line, one after another

Each opens the case's packages and changes the published form, which is free only until a first case is signed.

| Unit | What to know | Open |
|---|---|---|
| **What is open,** above | | |
| **`act-named`, the half in the case** | B in [`act-named.md`](../engineering/slices/port/owed/act-named.md): a case carries its act as data, the checker compares it, and a case isn't ready while its act would fit another; a test from an imported file to a letter. `actCalled` moves to `slice/case-facts`. It begins in `slice/case-document`, `slice/case-facts` and `tool/case-checker`, and opens `slice/case-checks` only after Port B's 8b | 11 |
| **10, part 4** | a name, a title or both (`case-people-answers.md`, §7, on `claude/br-people-2b`) | 6 |
| **11,** what a case states is held to evidence | Two workers in turn. With the three of `23w6jr` that `br-material` leaves: a case could ask for the passage that states a person's race | 20 + 3 |
| **12a,** what the record holds against a claim | `units/notices/design-12.md`, **with its additions at the end,** which go over the page: Bob's answers change the form, the checker and the published page, and item 1239 holds up the signing. That wait lies on the agreement of **14a**, by reading 5 of 1239, so 14a comes before that part. After Port B's 2a, which brings `suggestedAgainst` and `setAsideAgainst` in `slice/citing` (the second gives open ones and set-aside ones, each leg with its side, under one mark) and the notice, where a reason is written, that it may be published (`set-aside-beside.diff` on `claude/sm-b14-aside`). It also gives a fault its act, norm and portion (second report in `nd82hyj02`). Write to Port B #14 before you open `slice/determinations` or `slice/norm-answers` | 41 |
| **12b,** the choice, the duty's end, the statements | The same page. `slice/case-facts` is near its limit: measure first | 20 |
| **13,** facts and opinion, marked and confirmed | After a page of design, not yet written | 33 |
| **14a, 14b,** every owner agrees before one signs | `units/notices/design-14.md`. 14a waits for nothing still to come, and may go beside unit 11, not beside 12 or 13; 12a needs it, above; 14b after 14a, 12b and 13 | 25 |
| **15,** a timestamp held over an archive | The same page, §4: after 12b, before a first case is signed, not beside 13 | 1 |

### 2. Beside it, where the packages don't meet

- **Small, each alone:** the flaws `ny98cshqq` (`slice/case-checks`: nobody whom a member's signed account names is held to a recorded basis) and `n0k85543e` (`slice/filings`, `isCopyOfLetter`); `ny9m7gf7q` (`slice/docket`: nobody can say there where a paper can be got); what 1253 asks of `slice/question-reading`, `slice/case-evidence` and `slice/filings` (`port/owed/b13-condition.md`); `ui/case` shows `followed` (`port/owed/br-after-x.md` on that branch). Some 25 packages cite `vkn739` by its old title (`units/br-after-x/account.md`): each is mended as it is opened, with no run for a comment.
- **Asked work,** `docs/engineering/slices/contracts/asked-work.md`: what is left of it is said in `port/owed/br-route.md`; nine acts that ask for work have no button (§3).
- **Agreed with Port B #14,** 22:11 UTC: it builds unit **8b** of held-to now, in `slice/norm-answers`, `slice/determinations`, `slice/success-records` and `ui/matter`, and in `slice/case-checks` last, after `br-material` and the photos. **Port #34 has the part in those slices read before it merges.** `ui/subjects` is Port B's meanwhile (its unit 5).

Why other notices stay open: `units/notices/plan-32.md`, `units/notices/others.md`. 502 were open at 22:15 UTC, Port B's among them.

### 3. The rest of the rebuild

It follows the open notices with no further word from Bob (item [1160](rulings/1160.md), reading 2), and what stands by itself may begin sooner where a place is free and no package is shared.

| Unit | What to know | Waits for |
|---|---|---|
| **6c** the act undone, in the form of a case | It counts as putting the breach right (item [1099](rulings/1099.md)); it takes the work of `nn7cedef0` with it, and an act that the office undid (10f). Closes `ntsmyr4nb`, `nf2fqb2tv`, `n0m2dvfqg` | nothing |
| **10f, what is left** | `units/br-10f-2/left.md` | `ui/action`: attaching an action, judging a reply, "Start a letter" |
| **12a of the rebuild:** the bridge comes out; **12b:** the answer's names | `determinations-answers.md` §8, `action-answers.md` §8. This 12a also takes out the member's claim and the override of `slice/action` and `slice/action-keeping` (`n8a0z9sch`, `n3a1at4cm`, `nyk1nzg2j`) | 10f |
| **11** Oakland's four lists, and California's drafts | `units/br-11/left.md`; drafts 4 and 8 are refused still: [`br-6b2-part.md`](../engineering/slices/port/owed/br-6b2-part.md). What the case says of open words: part 2 of [`spirit.md`](../engineering/slices/port/owed/spirit.md) | Oakland's: the City's published code, which the environment can't reach |

Still owed: [`br-10d.md`](../engineering/slices/port/owed/br-10d.md), [`br-10e.md`](../engineering/slices/port/owed/br-10e.md), and jobs 3 to 6 of [`repeated-reads.md`](../engineering/slices/port/owed/repeated-reads.md), made in the units that open their packages.

### 4. Then the chain

Each once the one before is on `main`; **each must take the rebuild in**: where it reads an outcome that a member gave, or lets a member word a breach, it takes Civicsmith's statement.

| | Read first, and settle | Closes |
|---|---|---|
| **The action screens,** `claude/ui-action`, `617d1410d` | `c415b81c4` is unread. From `slice/counsel-packets` as it is on `main`: `nextOf` passes on a theory's `proposal`, and the screens take `removed` and the refusal `words_accuse`. Its themes in `ui/projects` take `wentFrom` of `src/parts.ts` as 1019 has it | `n5w88mr6x`, `nv120jh7x`, `nkwt7qdap`, `nnz21vspy`, `n17t11jda`, `n66sn2186` |
| **The matter screens** | Of unit 10f only what waits for `ui/action` is missing. The plan screen and the team's own rules (part 4 of `claude/ui-matter`, `d797d74c0`) wait for Port B's plans | |
| **The wizards,** `ui/wizards` | Every screen its scripts name comes first. Arch folds `1zf3sf` with it | |
| **The installer** | Not begun | |

**After the installer,** the two features: first the **proposed determination** (items [1125](rulings/1125.md), [1127](rulings/1127.md), and [1158](rulings/1158.md) for that of a law's spirit), then **poor pages and tables read by AIs** (items [1120](rulings/1120.md), [1122](rulings/1122.md)). Each is planned first, and no AI is asked. If a unit before needs one of them, tell Arch.

**After the main chain, before the trial installation** (item [954](rulings/954.md)): [like cases](../engineering/slices/port/owed/like-cases.md), and [what a government is held to](../engineering/slices/port/owed/held-to.md); Port B does both now ([`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md)). **Then:** the trial installation and its walks (454, 457); the full development release (457); real AIs (459).

**Not ours:** Port B's `slice/counsel-packets`, `slice/plans`, `slice/plan-replies`, `slice/assistant`, `ui/ai`, `slice/use-counts`, `substrate/norm-binding`, `substrate/office-acts`, `substrate/datasets`, `kernel/work` with what item 1229 changes (`port/owed/set-aside.md` on `claude/sm-b14-aside`), and every `claude/sm-b*`; the tests of AI models (Arch's).

**A records worker's:** the pages in `port/owed/` since 1059 aren't taken into [`OWED.md`](../engineering/slices/port/OWED.md) yet.

## For Arch: decisions and texts not numbered or folded yet

Technical, by Port #33, none of it Bob's words. Each stands in its pull request's description or `body.md`; the entries to fold are named in the table above. Numbers given and without a page: 1204, 1217, 1224, 1226; Port B's 1221, 1229 to 1231, 1238. 1205 is given up.

**Readings that Bob was told of in chat** by Port #33 on 29 December, and hasn't answered; none is his word, and nothing waits for one:

1. A known conflict between a finding and something left out refuses the case, even if the conflict is disclosed (design-12, §4, 2).
2. An owner who may not see all of a case can't agree to it until it is shared with them or left out (design-14, §5, 1).
3. Only the publisher says that they have no undeclared tie; the other owners who agree don't (design-14, §5, 2).
4. The same findings can be published from a fork of the project, without the owner who was unwilling (design-14, §5, 5).

The decisions of Ports #23 to #29 stand in the rulings up to [1082](rulings/1082.md), and in this page as it was: `git show 2ce60bdff:docs/harvest/HANDOFF.md`, "Decisions that stand".

## What was learned

- **A third reading still found four ways out** (1266), one of them opened by another's merge. What decides what is published is read until a reading finds nothing.
- **A mend can be wrong, and only its reader finds it.** In 10d the coordinator's own small mend of an order was taken back so (1259). So a mend by whoever coordinates is read like any other.
- **The same leak found a third time is a question of shape,** not of one more mend: the black over words went to one rule without exceptions, and the case's own words to one table over its type, which a new field doesn't compile without.
- **Four needless test runs in this session, though his words stood at the head of every task.** `slice/case-checks`: a test of judging ran again on the same code with no cause found, likely cut off by the worker's own time limit. `slice/filings`: a second run took nine files that had passed. `slice/success-records` and `slice/docket-signing`: the passes weren't kept, since a file was edited while the check ran, so `ci` ran them again. So no run has a time limit of its own, its whole output goes to a file, and no file of a package is touched while its check runs. The gate stops the first two now; `runs/worker.md` says the rest. Bob was told.
- **A notice raised on an item with an open one is joined to it, and closes with it.** Read a notice whole before you close it, and raise what is left anew, on another item if you can.
- **The queue for whole checks keeps no order:** any that waits may go next, so a small one can wait long behind the case's. Start few, and plan the landings so that the lowest package runs once.
- **A design page before a large unit pays:** those for 12 and 14 found 35 notices that ask nothing more, and the one question for Bob, before any code.
- **A clean merge can be wrong,** and a reading that finds something is read again by somebody new, until one finds nothing. A refused merge is left alone, Arch is told, and what nobody read is looked for first.
- **`pnpm install` without `--frozen-lockfile` cuts `pnpm-lock.yaml`.** `ci` runs biome over `CLAUDE.md` files too, and stops where a new type with codes has no words in `edge/words`.

## Holds

- **Those on publishing,** above.
- **No AI is asked,** of any provider (item [1135](rulings/1135.md): "So stop testing until the AI tests have themselves been fully tested and debugged, and corrected."). The run that he has said yes to since, item [1208](rulings/1208.md), is Arch's alone.
- **Who says that a rule was broken** (items [990](rulings/990.md), [991](rulings/991.md), [995](rulings/995.md)): the evidence decides, and Civicsmith states what it shows; never a member, and it is never written that Civicsmith or a list decides.
- **The report of a fault** is built just before the first general release (item [1113](rulings/1113.md)).
- **No list is shipped as it stands:** the twelve are drafts that no person has checked ([1049](rulings/1049.md)).
- **Court orders** (items [727](rulings/727.md), [731](rulings/731.md)): nothing new is built to remove, withhold or destroy something because a court orders it. One document that is illegal to possess can still be destroyed in a published case (item [772](rulings/772.md)).
- **Nothing removes a whole follow, watch, request or sweep** (item [716](rulings/716.md)), nor a whole import from a register (item [799](rulings/799.md)).
- **Contracts near the limit of 100,000 bytes,** on `main`: `substrate/money` 99,998, `intake/capture` 99,993, `substrate/time` 99,985, `slice/contradiction` 99,991, `intake/text` 99,973, `slice/plans` 99,683, `intake/interpretation` 99,631, `slice/find` 99,519, `substrate/norms` 99,402, `slice/project-stances` 98,977, `slice/assistant` 98,973, `ui/shell` 98,690, `slice/filings` 97,677; `slice/docket` 98,185 and `slice/case-facts` 96,562 with the photos. Whoever opens one shortens its comments first.
- **Never start** the old runs of workflows (`waveNN-pieces.js`, `six-pieces.js`, `small-p2*`, `wizard-scripts`): they are done.

## With Bob

**No question was open in the viewer** at 22:15 UTC. To look: `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs questions`. That something waits for him is written only with his own words, and where he typed them (item [1160](rulings/1160.md)).

- **Before the trial installation** he is told first (item 1160, reading 4); so before anything of money or accounts.
- **Only he can do:** allow `www.calhr.ca.gov` and `grandjury.acgov.org` in the environment's network settings (item [1104](rulings/1104.md): "As recommended."; then `nnnrew9xp` is a small job); and [`OWED.md`](../engineering/slices/port/OWED.md), "Only Bob can do".
- **Who keeps the rule lists,** that is, who writes, checks and defends them, isn't decided (item [994](rulings/994.md)).
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.
- **Reserved by him:** the browser tool: "shouldn't be listed in the browser stores until I've confirmed that it's ready for general release" (in the viewer, 22 December, item [377](rulings/377.md)). Secret scanning by GitHub: "Extensive experience indicates that no scanning is needed." (to Port #7, 23 December, item [422](rulings/422.md)).

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. Arch alone numbers them, from the pull requests' descriptions. The next free item is **1240** (by Arch, 22:05 UTC; ask it before you use one). Item numbers aren't the pull requests of those numbers |
| What is owed; the job of each open flaw | [`OWED.md`](../engineering/slices/port/OWED.md) and the pages in `port/owed/`; [`faults-now.md`](../engineering/slices/port/faults-now.md), section 8 |
| How a contract, a package and a unit are made | [`RULES.md`](../engineering/slices/contracts/RULES.md); [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| **To take the runs over** | From `claude/p33-scratch`, never merged. (1) Under your own scratchpad `S`, put what stands in `scratch/p33/` into `S/p18`, but the contents of its `units/` straight into `S/p19`; so the units' notes stand in `S/p19/units/`. (2) In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, replace with `sed` `/tmp/claude-0/s/500478368433/scratchpad` by `S`, and `session_012hdw2ScGbbMhxLZdVMPTka` by your session's id. (3) In `runs/save.sh` change p33 and "Port #33" to your number, and in `runs/worker.md` "Port #33"; begin your own list, `todo-p34.md`. (4) The first paragraph of `runs/later.md`, to which every worker is sent, is Port #32's, for Port #33: bring it up to `main` |
| How a worker is started | With the Agent tool. Its prompt names `runs/worker.md` first, the standing text that binds every worker, then the unit, the worktree, the branch, what to read, what it closes, and what to return |
| The units' notes | `units/br-*/` for the rebuild, `units/notices/` for the notices (`plan-32.md` first): `left.md`, `findings.md`, and `body.md` for the pull request. What Bob's items 1083 to 1129 ask of each unit: `units/rulings-1083-1129.md`. The older chain's are in `six-pieces/<unit>/`, the screens' under `units/screens-*/` |
| `runs/save.sh`, `runs/saveloop.sh`, `runs/push.sh` | `save.sh` pushes the scratch to your branch, of `units/` the `.md` files and little else. `saveloop.sh` runs it every 20 minutes, and `push.sh` with it: start it with `setsid`, again after each restart of the container. `push.sh` pushes your branches' commits that GitHub lacks, but none with an open pull request |
| `runs/merge26.sh <pr> [<ids>]` | Merges by the rule of item 1005, and closes the notices named. Run it in the background; it ends with `MERGED`, `CONFLICT`, `CLOSED` or `CI FAILED`. If the permission check refuses a merge, tell Arch its words and go on with the rest |
| `runs/after.sh <pr waited for> <pr> [<ids>]` | Waits until the first is merged, then runs `merge26.sh` for the second: for a queue of merges, one after the other |
| `runs/cifail.sh <pr>`; `runs/tree.sh <branch without claude/>` | What failed in `ci`; makes a worktree at `/home/user/<name>`, with its packages |
| The limit on whole checks | `runs/pnpm-limit-p24.sh`: copy it to `/root/.local/bin/pnpm`, executable, with the real pnpm in its line `R=` |
| Bob's two private pages | Port state, slug `69a1e05e-cf29-4a3a-99bf-0dfa51148fac`; the AI model map, slug `f4c0fa5b-7363-4d4e-a7f7-437e2b126d91`. How each is updated: `units/pages/left.md`, and [`port-state-notes.md`](port-state-notes.md) |
| Arch, the discussion session | Arch #32, `session_012hdw2SBmCvC1jh4rAF9xig`, or whom [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md) names. It numbers decisions, folds, and orders the merges: ask it for a number for each merge with code, and send one line at each merge with the entries to fold |
| The second session | Port B #14, `session_012hdw2UL1qonL8zuvEqXisu`. Short messages about which files are whose, and what has landed, go straight to it, as Arch asked; all else through Arch |
