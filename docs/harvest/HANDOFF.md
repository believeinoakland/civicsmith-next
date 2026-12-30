# Civicsmith re-architecture: handoff

> **No test is run unnecessarily.** Bob, 29 December 2026, typed to Arch #30: "WHY are tests STILL being run unnecessarily??? You've been told in every possible way to not run tests unnecessarily." and "What I care about is that it stop - to the point that when I ask in the future whether tests are being run unnecessarily that truthful answer must always be: NO."
>
> Tests run only through the record: one file by `pnpm -w once test/x.test.ts` in the package's folder, a package by `pnpm check <package>`, each once on the same code; a hook refuses the ways round it. `main` is taken in before the first run and before `ci` starts, not after. No run "to be sure", none on `main` or beside it, none after a merge of `main` for code that didn't change. A failed test isn't run again before its cause is found. A reader reads. `BOB_ASKED_FOR` is set only for a run that Bob asked for in his own words.
>
> **Gather first, then run once.** Four suites ran twice on 30 December (`slice/docket`, `slice/case-document`, `tool/case-checker`, `slice/case-checks` in part): their own new tests were wrong, and the round began before the last reading of a package beneath them was over. Bob was told. So every last reading and every mend, beneath a package too, is gathered before its one run, and a new test is read line by line against the code first. New cases go into a small test file of their own, which runs first by `once`, after its type check; the package's other files run once it is green, and a file that passed counts by itself (`tools/build-cache/README.md`). No made-up value in a test is cast past its type. `runs/worker.md` says it all at its head.
>
> **On Port #35's own account:** two small files of `ui/matter`, `test/plan` and `test/plan-laid`, ran twice on 30 December, since a reader ran them before the last mend. And the checks of `slice/case-document` and `slice/case-judging`, with that of `slice/publication` begun, were for nothing on joint 36: the branch lacked six commits of unit 11, since 12a had taken that branch in before its last readings. Bob and Arch were told. **So before a joined branch runs, `git log --no-merges <joint>..origin/<branch>` is empty for every branch it is made of.**

As of 30 December 2026, 06:05 UTC, by Port #35 (`session_012hdw2SbUxpiSH7PKYqi9Tg`, depth 29), for **Port #36, depth 30**, which Bob starts: he typed to Port #35 on 30 December, about 05:58 UTC, "Your context is 50%. Present a prompt and prepare to refresh.". **This is one page, replaced whole each time;** never add a second "Now" section. It carries no rule of process (488).

**Bob's word for the work,** typed to Port #30 on 29 December 2026, 02:27 UTC: "Under the guidelines provided in your last prompt, continue Civicsmith development, including the porting process and addressing the many notices that have built up since the last Port session ran." What it covers: item [1160](rulings/1160.md). Questions go into the viewer, and the work that doesn't hang on one goes on (item [1138](rulings/1138.md)).

**Everything needed is on GitHub:** the branches named here, and the notes on `claude/p35-scratch`: `runs/` below is its folder `scratch/p35/runs/`, `units/` is `scratch/p35/units/units/`. What happened, newest last: `runs/todo-p35.md` (hours UTC); where it is newer than this page it governs. Read each head again with `git ls-remote origin 'refs/heads/claude/*'`.

## What Bob answered, for the work that is left

His words, and how each was read, stand in the rulings; read those before you build on one. **The order of the work:** [1255](rulings/1255.md), read whole. **For 12b:** [1089](rulings/1089.md), [1111](rulings/1111.md), [1112](rulings/1112.md). **For 13:** [1087](rulings/1087.md), [1088](rulings/1088.md). **For 14b:** [1090](rulings/1090.md). Those on what an AI suggested against a case (1228, 1234, 1235, 1239, 1244) are built in joint 36.

## What is open

In the order in which it lands. "Read" means by somebody other than its writer. For each unit, `units/<folder>/` has `left.md` with **the one list of runs**, and `body.md`, the pull request's description. No pull request was open for any of them at 05:15 UTC.

### 1. The joint: `claude/ui-action`, items 1240, 1247, 1250, 1251

The action screens; the half of item [1157](rulings/1157.md) in the case; notices unit 14a; a docket's public documents; Port B's unit 8b. Folder `units/screens-action/`. Read to the end, up to `3cad4ba89d` and `27b1617a8e`; what its lander mended after them (`ded2c8f24e`, two lines of a test, the merges, and what `left.md` names) is still to be read.

**LAST STATE of the joint** (06:02 UTC): 28 of the 31 packages of its list have passed. `ui/home` passed at 05:50 and failed at 05:53, and its cause was still being looked for; `ui/interface` and `app/plane` hadn't begun. `main` with 1298 is merged in; that merge is no reason to run a package again, `ci` does it. **How its lander ended stands in `units/screens-action/left.md`:** which packages passed on which commit, what still runs, what nobody else has read. Where a pull request of `claude/ui-action` is open, its `ci` comes next, and then `merge26.sh`.

- **When it merges,** close the 74 of `ids.txt`. `nsf5b1t4j` was taken out of it: not met (`slice/determinations` `src/acting.ts` doesn't say that a thing it can't name is missing). Close `n5sj7p4ke` and `nxf26e081` with it, met by its code. `n98e54kzd` and `nzaxfgg19` stay open.
- **Tell** Arch, with the entries under "For the canon", and Port B: its 1252, 1254 and the last part of `n98e54kzd` wait for it.
- From then on a project with several active owners can publish nothing until **14b** brings the page on which they agree.

### 2. Joint 36: `claude/br-joint-36`, items 1256, 1257, 1258

Notices units 11, 12a and 10 part 4: a case states no more than its evidence bears; what an AI suggested against it is decided on before signing, and the case says what it leaves out; a person is told of by name, title or both. It holds `claude/br-held-to-evidence`, `claude/br-12a` and `claude/br-names`. Folder `units/br-joint-36/`. Read to the end at `53c6e2629a`. The lander's mends since, up to `711b7fc797`, were read and are sound, but for the two wanted in `findings-lander.md`.

**LAST STATE of joint 36** (05:58 UTC, `07ed0618df`): whole, and read as joined (`findings-joined.md`); no branch it is made of has a commit that it lacks. **Every pass on it from before is void.** Left: (1) somebody new reads `07ed0618df`, which put the checker's specification right, and checks what that reader couldn't: decision 7 of part 2, reading 6 of part 3, decisions 14 to 16 of `body.md`, and the changed cases above `slice/case-checks`; (2) take in the joint, or `main` once it is there; (3) the whole list of `left.md`, from `slice/case-document` up, which `runs/run-br-joint-36-run.mjs` ran.

- **When it merges,** close the 55 of `ids.txt`. It is prose: hand over the ids alone, **not `natt9wj3h`,** which stays open. Close with it these 22, met by its code (`units/notices/sorted-35.md` says where): `n0d3vm2jy` `n1qwbcdry` `n4v8pdg3n` `n650sb7k2` `n72aegsxs` `n7ph0q3zt` `n9dkg80dg` `n9hvjxp3x` `n9qkjtdmk` `n9zfxmerb` `nbg32f7qk` `nc60mx8fw` `nfa9pdvg8` `nh1tqc6a0` `nhcqk4net` `nhewtg4q9` `nkskg9gkg` `nqsmhc4sx` `nt8vtrs63` `ntmp672nq` `ntw2wh33p` `nzwb5adn8`.

### 3. The plan screen and the wizards: `claude/ui-wizards`, `350e4769f2`, items 1262, 1263

One pull request; it holds `claude/ui-plans`. **Read to the end,** nothing of the two run but two small files of the plan screen, whose code has changed since. In `units/screens-wizards/` go by `landing.md` (the one list of runs, in place of both `left.md`) and `body-both.md`. It closes `nrt61pq9r` alone, if the joint hasn't. **Never hand `ids.txt` of that folder to `notices-done`:** it holds keys of the canon.

Left: once the joint is on `main`, take `main` in. It conflicts now in eight files: `edge/words` `src/words/screens.ts`, `ui/interface` `src/screens.ts`, four of `ui/projects`, `pnpm-lock.yaml`, `port/owed/set-aside.md`. Somebody else reads the joining; then the runs. Arch folds: `mfsxfm`, `1zf3sf`'s acts, and the list in the unit's page `ui-wizards.md`.

### 4. A rule's force on every day: `claude/br-every-day`, `feecc82310`, item 1268

Folder `units/br-every-day/`. Read, but for the reader's own commit `feecc82310`. No run.

1. Port B's low joint, pull request 1298, is on `main` since 05:52 UTC, with its part for this. Take `main` in; `docs`, `edge/words` and `ui/projects` conflict with `main` too.
2. Use `portionRelation` of `found/passages` in both filters: `slice/success-records` `src/rests.ts` and `slice/determinations`. `left.md`, "Waits for Port B", names each place.
3. A last reading, of that and of `feecc82310`; then the runs.
4. It closes `nhqchj493`, and **not `n98e54kzd`,** though `ids.txt` has both: that stays open until `substrate/norm-binding` gives its days, which Port B #17 builds once the joint is on `main`. Tell Port B when it has landed.

### 5. The member's own claim of a breach goes: `claude/br-claim-out`, `ac6c9de755`, item 1270

The claim and the override leave the action packages before the walk (Arch agreed); and an action's page names, before it starts, each other team whose case it rests on (`n7wa04dfy`). It stands on `claude/ui-wizards`. Folder `units/br-claim-out/`. **Its eight commits are read by nobody else,** no run.

1. `ui-wizards` takes `main` in first, by step 3; then merge it here.
2. A blind reading. Port B agreed to the edits in its `slice/plans`, `slice/plan-replies` and `slice/counsel-packets` if `saidByAction` (`src/accusing.ts` of the last) still finds every accusing word that it found in what is left of an action: the reader checks that. If a case of `slice/plans` turns round, tell Port B.
3. The runs; then close the 18 of `ids.txt`.

### 6. Notices unit 12b: `claude/br-12b`, item 1269

A case says that a cited duty's law had ended, names the events left out of its timeline, and has its statements confirmed for each edition. New package: `slice/case-words` (`jy9404`), a case's fixed words. It stands on joint 36 at `53c6e2629a`, so what joint 36 mended since is taken in; `slice/case-judging` `test/checks.test.ts` conflicts. Folder `units/br-12b/`: `design.md` first, then `left.md`.

**LAST STATE of 12b** (05:43 UTC, `55faff4a61`): parts 1, 2a and 2b are written; nothing ran. Part 2b is read by nobody else (`9c8b76d65a`, `fc867a4781`, `8adc307736` and the merges `412db1b567`, `55faff4a61`), and parts 1 and 2a only as far as the next part rests on them. Joint 36's merge of unit 11 is still to be taken in. The ceremony shows a bare row `timeline_events` until part 3 words it; `alike` has no words yet.

Then **part 3,** the pages (`ui/case`, `ui/published`), and two blind readers one after the other. 12b, 13 and 15 take form 7 of the pins together, and land from one branch if they are ready within days of each other. It closes the 22 named in the first lines of its `ids.txt`, prose too.

### Small, once the joint and Port B's low joint are on `main`

**Who may read an AI's own words** (Port B's item 1261, whose rule is to stand in `kernel/work`): `npfx2etvf` (`slice/case-drafts`) and `n623vknvb` (`ui/case`, a suggestion's "why") are ours, by Arch #34: when those packages are next open, and before the walk. Port B raises one more notice, with the like places in `ui/action`, `ui/case` and `ui/matter`.

**`nzaxfgg19`:** `isTurned` (`slice/case-checks` `src/measured.ts`). It asks `officesReadAlikeSince` (on `main` with 1298) of the body and each above it, with `pins.officeAct` and no filter by `from`; and an office of `from` that was parted, and stays so, counts too: `from.some((one) => readings(one).length > 1)`. The whole form: `runs/todo-p35.md`, 03:46 and 03:50.

**Never merged:** `claude/br-people-lists`, `claude/br-people-2b`. The order of merges is Arch's.

## What Port #35 brought

- **Merged:** no pull request with code by 06:02 UTC; the joint is the nearest.
- **Written and read:** joint 36, with the names of a case by one rule and the pages of 12a; the plan screen; the wizards. **Written:** 1268, 1270, 12b in part.
- **The 238 notices of our packages sorted:** `units/notices/sorted-35.md`: 110 are in hand; 44 were met, of which 20 are closed and 24 close as the joints merge; 34 go with units 13, 14b, 15 and 6c, 18 with 1270; 32 wait, most for what comes after the walk.

## Holds on publishing

No case is published from a copy of the program, and no review link to a case with a list of private persons by race or the like is given to an outsider, until all of these are on `main`:

| Hold | Where |
|---|---|
| **`act-named`,** the half in the case: a case can't say which of two like acts it speaks of | the joint |
| **Notices unit 14a:** one owner can publish alone, though all must agree | the joint |
| **Notices unit 12a:** a case can be signed while an AI's suggestion against it waits | joint 36 |
| **`nv8y23w3r`** (`ui/case`): no screen warns of the places where a covered copy may still show how long the covered words were, and that where a line ends can show it (`screen.document.copy-line-ends`, the same key and words as in Port B's 1298) | joint 36 |
| **`nn6p5zymg`:** a case doesn't say that a cited duty's law had ended | 12b |
| **`n29t204p9`** (`found/redaction`): in some layouts of a PDF the width of the black still tells a covered address | **Port B's,** item 1264, `claude/sm-b16-redaction` |
| **`n98e54kzd`:** a rule's force is asked on an act's first and last day alone, so that "not followed" can be said of an office wrongly | 1268, with Port B's part of `substrate/norm-binding` |
| **Notices unit 13, parts A and B:** nobody confirms what is marked as fact and what as opinion | not begun |

## What is left, in order

**Bob has decided the order: item [1255](rulings/1255.md),** typed to Arch #33 in chat on 30 December, about 02:04 UTC: "Use the new order". Its page governs over this section. Arch #33's order within it: the joints; the plan screen with the wizards; 1268 and 1270; then the case's notices by subject, 12b, 13, 14b, 15, 6c.

Units 6 to 12 with a letter are the rebuild's; a "notices unit" is of the plan for the open notices, `units/notices/plan-32.md`, each with its page `unit-<n>.md`.

### 1. The screens still missing

What is in hand, above. Then **the installer,** and the browser tool, `app/browser-tool`, beside the wizards or after them. It brings the first four steps of "Set up and claim".

### 2. The open notices, from the bottom up

**Known flaws at once.** Of our packages nothing is left for before the walk but what is in hand. The rest of the list is Port B's. Which packages are ours stands in prompt 3 of [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md), "the packages of the main chain". **1261** (who is shown the free words of an AI's proposal) is Port B's, some of its packages ours: don't mend it there; Port B agrees it with you.

**Asked work:** what is left is said in [`br-route.md`](../engineering/slices/port/owed/br-route.md).

### 3. The case's packages, subject by subject

Each unit opens the same packages and changes the published form, which is free only until a first case is signed, so one comes after another.

| Unit | What to know |
|---|---|
| **12b** | above |
| **13,** facts and opinion | `units/notices/design-13.md`: **A,** the look and the confirming; **B,** the screens and the reader's page; then **C,** a law's open words (part 2 of [`spirit.md`](../engineering/slices/port/owed/spirit.md)) |
| **14b,** the page on which every owner agrees | `units/notices/design-14.md`: after 12b and 13. Take in `n4tsh6yh6`: the owners aren't told *which* suggestions set aside the case names, and which it passes over because they rest on something limited |
| **15,** a timestamp held over an archive | the same page, §4: after 12b, before a first case is signed (`n7jbxzpjs`) |
| **6c** of the rebuild, the act undone in the form of a case | It counts as putting the breach right (item [1099](rulings/1099.md)); it takes `natt9wj3h` and the work of `nn7cedef0` with it, and an act that the office undid (`units/br-10f-2/left.md`) |

**Else of the rebuild,** each asked of Arch first. **12a:** the bridge comes out, and **12b:** the answer's names (`action-answers.md` and `determinations-answers.md` in [`contracts/`](../engineering/slices/contracts/), §8 of each); 1270 is its half in the actions. **11:** Oakland's four lists, which wait for the City's published code, and California's drafts (`units/br-11/left.md`; 4 and 8 are refused still: [`br-6b2-part.md`](../engineering/slices/port/owed/br-6b2-part.md)).

Still owed: [`br-10d.md`](../engineering/slices/port/owed/br-10d.md), [`br-10e.md`](../engineering/slices/port/owed/br-10e.md), and jobs 3 to 6 of [`repeated-reads.md`](../engineering/slices/port/owed/repeated-reads.md).

### 4. The first internal walk, and what waits for it

It covers all but the case, its AI steps by a stand-in; the case is walked when it is ready. **No new feature before it.** The **proposed determination** (items [1125](rulings/1125.md), [1127](rulings/1127.md), [1158](rulings/1158.md)) and **poor pages and tables read by AIs** (items [1120](rulings/1120.md), [1122](rulings/1122.md)) wait; so do the rest of [like cases](../engineering/slices/port/owed/like-cases.md) and of [what a government is held to](../engineering/slices/port/owed/held-to.md), both Port B's and both before the trial installation (item [954](rulings/954.md)). **Then:** the trial installation and its walks (454, 457); the full development release (457); real AIs (459).

### With Port B #17 (`session_012hdw2SyeiPDhzh9xSavtvd`)

| Agreed | |
|---|---|
| **Who lands first** | The joint before Port B's 1252 and 1254; its low joint, 1298, is on `main` |
| **Tell Port B** | when the joint and 1268 (its 1266 needs our filter) are on `main` |
| **We owe its package `ui/question`,** or it builds them | "Plan what to do", the link to `/app/action-plan/<question>` (`port/owed/ui-plans.md`, on `claude/ui-wizards`); and who else said that another answer does or doesn't speak against a claim (`VersionListed`; `port/owed/br-12a.md`, on `claude/br-joint-36`) |

**Not ours:** Port B's `slice/counsel-packets`, `slice/plans`, `slice/plan-replies`, `slice/assistant`, `ui/ai`, `ui/question`, `slice/use-counts`, `substrate/norm-binding`, `substrate/office-acts`, `substrate/datasets`, `ui/subjects`, `kernel/work` with what item [1229](rulings/1229.md) changes, and every `claude/sm-b*`; the tests of AI models (Arch's).

**A records worker's:** the pages in `port/owed/` since 1059 aren't taken into [`OWED.md`](../engineering/slices/port/OWED.md) yet.

## For Arch: decisions and texts not numbered or folded yet

Technical, by Port #34 and Port #35, none of it Bob's words. Each stands in its unit's `body.md`, with the entries to fold. Numbers of ours given and without a page: 1240, 1247, 1250, 1251, 1256 to 1258, 1262, 1263, 1268 to 1270.

**Readings that Bob was told of,** or is told of as each lands (2 to 4, by Port #35); none is his word, and nothing waits for one:

1. By Ports #33 and #34, told: a known conflict between a finding and something left out refuses the case, even if disclosed; an owner who may not see all of a case can't agree until it is shared with them or left out; only the publisher says that they have no undeclared tie; a fork can publish the same findings without the unwilling owner; one member's word lets a document onto a docket, which one owner alone signs.
2. On joint 36 (`units/br-joint-36/body.md`): once a name is kept inside, only an owner may list somebody whose name shares a word with it; a surname alone only warns; an organization's label with the whole name can't be reworded; no program holds a title to a source or a day; an edition after one that named can't switch to the title; an observation counts as a place that names somebody, for which a basis by name or by title is enough.
3. On 12b (`units/br-12b/questions.md`): a finding that rests on a duty nobody owed any more isn't refused, but the case says so; what the team itself published can't be left out of the timeline; any owner's write confirms the account of the bias.
4. On 1270 (`units/br-claim-out/body.md`): a team with a legal deadline and no statement of Civicsmith's sends the facts and what it asks for, without saying that a rule was broken.

The decisions of Ports #23 to #29 stand in the rulings up to [1082](rulings/1082.md), and in this page as it was: `git show 2ce60bdff:docs/harvest/HANDOFF.md`, "Decisions that stand".

## What was learned

- **The same leak found again is a question of shape.** Of the names in a case, reader after reader found more ways out, until the rule was made one, in two sentences, with its limits listed.
- **What decides what is published is read until a reading finds nothing,** mends too.
- **A flaw found beneath a running check costs a run:** `slice/determinations` was checked again after its mend. Port B's last reading of what you take from it comes before the runs.
- **An `ids.txt` may be prose, or name keys of the canon.** Read it before you hand ids to `merge26.sh`, which closes all it is given.
- **A notice raised on an item with an open one is joined to it, and closes with it.** Read it whole first, and raise what is left anew.

## Holds

- **Those on publishing,** above.
- **No AI is asked,** of any provider (item [1135](rulings/1135.md): "So stop testing until the AI tests have themselves been fully tested and debugged, and corrected."). The leave that he gave since, items [1208](rulings/1208.md) and [1245](rulings/1245.md), is used up.
- **Who says that a rule was broken** (items [990](rulings/990.md), [991](rulings/991.md), [995](rulings/995.md)): the evidence decides, and Civicsmith states what it shows; never a member, and it is never written that Civicsmith or a list decides.
- **The report of a fault** is built just before the first general release (item [1113](rulings/1113.md)).
- **No list is shipped as it stands:** the twelve are drafts that no person has checked ([1049](rulings/1049.md)).
- **Court orders** (items [727](rulings/727.md), [731](rulings/731.md)): nothing new is built to remove, withhold or destroy something because a court orders it. One document that is illegal to possess can still be destroyed in a published case (item [772](rulings/772.md)).
- **Nothing removes a whole follow, watch, request or sweep** (item [716](rulings/716.md)), nor a whole import from a register (item [799](rulings/799.md)).
- **Contracts near the limit of 100,000 bytes,** measured on 30 December, 05:15 UTC. On `main`: `slice/assistant` 99,995, `intake/capture` 99,986, `slice/contradiction` 99,984, `substrate/time` 99,974, `intake/text` 99,973, `slice/citing` 99,935, `substrate/money` 99,870, `ui/shell` 99,780, `intake/interpretation` 99,757, `slice/plans` 99,683, `slice/find` 99,519, `substrate/norms` 99,402, `substrate/obligations` 98,119. With the joint: `slice/determinations` 99,936, `slice/docket` 99,147, `slice/case-facts` 97,842. With joint 36: `slice/case-facts` 97,952, `slice/case-document` 97,489. With the wizards: `ui/shell` 99,325. With 1268: `substrate/norms` 99,999, `slice/determinations` 98,419. With 12b: `slice/case-facts` 98,425, `slice/case-document` 75,398. Whoever opens one shortens its comments first; the next change to `slice/docket`, or to `slice/determinations` before 1268, splits the package.
- **Never start** the old runs of workflows (`waveNN-pieces.js`, `six-pieces.js`, `small-p2*`, `wizard-scripts`): they are done.

## With Bob

**One question was open in the viewer** at 05:15 UTC on 30 December, `qr4qt9eas`, on trying more AI models: Arch's, and none of our work hangs on it. To look: `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs questions`. That something waits for him is written only with his own words, and where he typed them (item 1160).

- **Before the trial installation** he is told first (item 1160, reading 4); so before anything of money or accounts.
- **Only he can do:** allow `www.calhr.ca.gov` and `grandjury.acgov.org` in the environment's network settings (item [1104](rulings/1104.md): "As recommended."; then `nnnrew9xp` is a small job); and [`OWED.md`](../engineering/slices/port/OWED.md), "Only Bob can do".
- **Who keeps the rule lists,** that is, who writes, checks and defends them, isn't decided (item [994](rulings/994.md)).
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.
- **Reserved by him:** the browser tool: "shouldn't be listed in the browser stores until I've confirmed that it's ready for general release" (in the viewer, 22 December, item [377](rulings/377.md)). Secret scanning by GitHub: "Extensive experience indicates that no scanning is needed." (to Port #7, 23 December, item [422](rulings/422.md)).

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. Arch alone numbers them, from the pull requests' descriptions. The next free item is **1275** (by Arch #34, 05:57 UTC on 30 December); ask Arch before you use one |
| What is owed; the job of each open flaw | [`OWED.md`](../engineering/slices/port/OWED.md) and the pages in `port/owed/`; [`faults-now.md`](../engineering/slices/port/faults-now.md), section 8 |
| How a contract, a package and a unit are made | [`RULES.md`](../engineering/slices/contracts/RULES.md); [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| **To take the runs over** | From `claude/p35-scratch`, never merged. (1) Under your own scratchpad `S`, put what stands in `scratch/p35/` into `S/p18`, but the contents of its `units/` straight into `S/p19`; so the units' notes stand in `S/p19/units/`. (2) In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, replace with `sed` `/tmp/claude-0/s/611683455686/scratchpad` by `S`, and `session_012hdw2SbUxpiSH7PKYqi9Tg` by your session's id. (3) In `runs/save.sh` change p35 and "Port #35" to your number, and in `runs/worker.md` "Port #35"; begin your own list, `todo-p36.md`. (4) The first paragraph of `runs/later.md`, to which every worker is sent, is of 30 December, 02:40 UTC: bring it up to `main` |
| How a worker is started | With the Agent tool. Its prompt names `runs/worker.md` first, which binds every worker, then the unit, the worktree, the branch, what to read, what it closes, and what to return |
| The units' notes | `units/br-*/` for the rebuild, `units/notices/` for the notices (`plan-32.md` first): `left.md`, `findings.md`, and `body.md` for the pull request. What items 1083 to 1129 ask of each unit: `units/rulings-1083-1129.md`. The screens' are under `units/screens-*/` |
| `runs/save.sh`, `runs/saveloop.sh`, `runs/push.sh` | `save.sh` pushes the scratch to your branch, of `units/` the `.md` files and little else. `saveloop.sh` runs it every 20 minutes, and `push.sh` with it: start it with `setsid`, again after each restart of the container. `push.sh` pushes your branches' commits that GitHub lacks, but none with an open pull request |
| `runs/merge26.sh <pr> [<ids>]` | Merges by the rule of item 1005, and closes the notices named. Run it in the background; it ends with `MERGED`, `CONFLICT`, `CLOSED` or `CI FAILED`. If the permission check refuses a merge, tell Arch its words and go on with the rest |
| `runs/after.sh <pr waited for> <pr> [<ids>]` | Waits until the first is merged, then runs `merge26.sh` for the second |
| `runs/cifail.sh <pr>`; `runs/tree.sh <branch without claude/>` | What failed in `ci`; makes a worktree at `/home/user/<name>`, with its packages |
| The limit on whole checks | `runs/pnpm-limit-p24.sh`: copy it to `/root/.local/bin/pnpm`, executable, with the real pnpm in its line `R=` |
| Bob's two private pages | Port state, slug `69a1e05e-cf29-4a3a-99bf-0dfa51148fac`; the AI model map, slug `f4c0fa5b-7363-4d4e-a7f7-437e2b126d91`. How each is updated: `units/pages/left.md`, and [`port-state-notes.md`](port-state-notes.md) |
| Arch, the discussion session | Arch #34, which follows Arch #33 (`session_012hdw2UzW88ENrdk9TnxQ8e`) at about this time: `list_sessions` shows it, and [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md) says who hands over to whom. It numbers decisions, folds, and orders the merges: ask it for a number for each merge with code, and send one line at each merge with the entries to fold |
| The second session | Port B #17, `session_012hdw2SyeiPDhzh9xSavtvd`, or whoever follows it, whom Bob starts (`list_sessions` shows it, and [`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md) names it once it is brought up to date). Short messages about which files are whose, and what has landed, go straight to it; all else through Arch |
