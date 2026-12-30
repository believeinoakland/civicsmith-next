# Civicsmith re-architecture: handoff

> **No test is run unnecessarily.** Bob, 29 December 2026, typed to Arch #30: "WHY are tests STILL being run unnecessarily??? You've been told in every possible way to not run tests unnecessarily." and "What I care about is that it stop - to the point that when I ask in the future whether tests are being run unnecessarily that truthful answer must always be: NO."
>
> Tests run only through the record: one file by `pnpm -w once test/x.test.ts` in the package's folder, a package by `pnpm check <package>`, each once on the same code; a hook refuses the ways round it. `main` is taken in before the first run and before `ci` starts, not after. No run "to be sure", none on `main` or beside it, none after a merge of `main` for code that didn't change. A failed test isn't run again before its cause is found. A reader reads. `BOB_ASKED_FOR` is set only for a run that Bob asked for in his own words.
>
> **Gather first, then run once.** Every last reading and every mend, beneath a package too, is gathered before its one run, and a new test is read line by line against the code first. New cases go into a small test file of their own, which runs first by `once`, after its type check; the package's other files run once it is green, and a file that passed counts by itself (`tools/build-cache/README.md`). No made-up value in a test is cast past its type. Before a joined branch runs, `git log --no-merges <joint>..origin/<branch>` is empty for every branch it is made of. `runs/worker.md` says it all at its head.
>
> **On Port #36's own account:** the truthful answer was not yet no. **Joint 36: 22 runs of a test file could have been avoided;** each cause could be read in the text beforehand. **Joint 37:** [JOINT 37 RUNS]. The installer's units 1 to 4: none. Arch gets the count in one line with each merge. **The lesson: before the first run, search the older cases, in the package and in those above it, for the behavior that the unit changes.** The four causes in joint 36, to be looked for by name:
> 1. **An old case expects what held before** (`tool/case-checker`, 7 runs).
> 2. **A new refusal that no older case or test helper knows:** a passage nobody compared with its page no longer counts for a finding (`slice/case-checks`, 9; `slice/case-signing`, 1).
> 3. **The package's own rules, not read:** words that Civicsmith avoids, codes without words (`edge/words`, 3).
> 4. **A name taken for another's:** an act of another package that is called the same (`ui/case`, 1).
>
> The last of the 22, in `slice/success-records`, was a fault of the program that the test rightly found, and that a reading could have.

As of 30 December 2026, [TIME] UTC, by Port #36 (`session_012hdw2RmZueQtGHr6jm3b8v`, depth 30), for **Port #37, depth 31**, which Port #36 starts itself (item [1137](rulings/1137.md)). **This is one page, replaced whole each time;** never add a second "Now" section. It carries no rule of process (488).

**Bob's word for the work,** typed to Port #30 on 29 December 2026, 02:27 UTC: "Under the guidelines provided in your last prompt, continue Civicsmith development, including the porting process and addressing the many notices that have built up since the last Port session ran." What it covers: item [1160](rulings/1160.md). Questions go into the viewer, and the work that doesn't hang on one goes on (item [1138](rulings/1138.md)).

**Everything needed is on GitHub:** the branches named here, and the notes on `claude/p36-scratch`: `runs/` below is its folder `scratch/p36/runs/`, `units/` is `scratch/p36/units/units/`. What happened, newest last: `runs/todo-p36.md` (hours UTC); where it is newer than this page it governs. Read each head again with `git ls-remote origin 'refs/heads/claude/*'`.

## What Bob answered, for the work that is left

His words, and how each was read, stand in the rulings; read those before you build on one. **The order of the work:** [1255](rulings/1255.md), read whole. **For 13 part C, 15 and 6c:** [1087](rulings/1087.md), [1088](rulings/1088.md), [1099](rulings/1099.md). **For 14b:** [1090](rulings/1090.md).

## What is open

In the order in which it lands. "Read" means by somebody other than its writer. For each unit, `units/<folder>/` has `left.md` with **the one list of runs**, `body.md`, the pull request's description, and `ids-final.txt`, one line of ids for `merge26.sh`.

### 1. Joint 36: `claude/br-joint-36`, pull request 1313, items 1256, 1257, 1258

A case states no more than its evidence bears; what an AI suggested against it is decided on before signing, and the case says what it leaves out; a person is told of by name, title or both. Folder `units/br-joint-36/`. Head `7e041101a0`; read to the end; all 24 packages of its list have passed.

**LAST STATE of joint 36** (08:45 UTC): `ci` running, `merge26.sh` waiting for it (`runs/merge-1313.log`). [LAST STATE 1313]

When it merges, the 78 of `ids-final.txt` close, `nzaxfgg19` among them; `natt9wj3h` and `nypft64td` stay open. Tell Arch, with the entries of `body.md` "For the canon, to fold", and Bob the readings below.

### 2. The installer, unit 5: `claude/br-installer-5`, pull request 1312, item 1279

It ends its work and removes a copy. Head `8efd3f5fb8`, read to the end, `ci` green. Folder `units/br-installer/`. No notice closes with it. The rest of the installer: 5, below.

**LAST STATE of 1312** (08:45 UTC): `merge26.sh` waits for 1313, then takes `main` in (`runs/merge-1312.log`). [LAST STATE 1312]

### 3. Joint 37: `claude/br-joint-37`, items 1262, 1263, 1268, 1270, and `naabq7n28`

The plan's screen; the wizards; a rule asked on every day of an act; a member's claim of a breach out of the actions; and a new Civicsmith that knows its team from its founder's claim on. It holds `ui-wizards`, `br-claim-out`, `br-every-day` and `br-record-team` whole. Folder `units/br-joint-37/`. Head `a594e4cf65`.

**LAST STATE of joint 37** (08:45 UTC): its whole list has passed (`runs/progress.txt` in its folder says `ended`), `main` up to 1311 is in, no pull request is open. [LAST STATE JOINT 37]

1. Somebody else reads what its lander alone has read: `a594e4cf65`, and what `left.md` names. The avoidable runs go into `body.md` where RUNS stands; then the pull request.
2. Joint 36 comes in with `main` first: git joins the two without a conflict (tried at these heads). `ci` runs what that touches, not we.
3. When it merges, close the 26 of `ids-final.txt`, `n98e54kzd` among them. **Tell Port B at once:** its 1266 step 2, 1272, 1275 and 1276 wait for it.
4. For Arch: the canon's list in `body.md`; whether the norm's own answer (`NormThen`) stays as it is, whomever an overriding policy binds.

### 4. What the case still lacked: `claude/br-14b`, items 1269 (12b), 1278 (13, parts A and B), 1282 (14b)

One landing for three units: a case says that a cited duty's law had ended, names the events left out of its timeline, and has its statements confirmed for each edition; the publisher confirms what is marked as fact and what as opinion; and every owner reads the prepared case and agrees or objects. New package: `slice/case-words` (`jy9404`). Folder `units/br-14b/`; `br-13/left.md` and `br-12b/left.md` say what is doubtful; their own lists of runs are given up. Head `f34060b63a`, read to the end. **No test of it has run.**

**LAST STATE of 12b, 13, 14b** (08:45 UTC): a fresh lander has begun. [LAST STATE 14B]

1. Joint 36 on `main` first; then `main` is taken in. It conflicts with joint 36's last commits in two files: `edge/words` `src/words/screens.ts` and `ui/case` `src/ceremony-left-out.ts`. Somebody else reads the joining.
2. The older cases of the 15 packages are searched for what the three units change (the lesson above).
3. The runs: `runs/run-br-14b-run.mjs` (`plan` prints the order and runs nothing).
4. Close the 47 of `ids-final.txt`; `nebxk0z4n` stands in joint 36's list too. `nme2dn68p` and `nypft64td` stay open. Tell `tool/case-checker`'s "Must act" (`owed/br-13.md`).

**Until it is on `main` a project with several active owners can publish nothing.**

### 5. The rest of the installer: item 1279

`units/installer/design.md` is the paper: §4 what others owe, §5 what only a real account shows, §6 the units, §7 the decisions.

| Unit | State |
|---|---|
| **6a,** the pages of installing | Built: `claude/br-installer-6`, `20ba41af4f`, on 1312's branch, no pull request. No run; `ci` runs `dist/installer`. [LAST STATE 6A]. A reading to the end, `main` in once 1312 is there, then the pull request (`body-6a.md`) |
| **6b,** the pages of what is there, removing, updating | Not begun. `left.md`, "For 6b" |
| **7,** the built Worker with the release in it | Not begun, after 6a. `left.md`, "For unit 7" |
| **8,** the images made in the account | Not begun, last. The largest unknown: only a real account shows whether it can work |

**Owed before a real install,** none of it the units': the two credentials by which the installer asks a copy which release it runs (a caller class in the kernel, the look whether a copy is claimed, `app/plane`, `dist/bundler`: [`OWED.md`](../engineering/slices/port/OWED.md), "The probe's credential"), which land with another change of the kernel, never alone; a gateway's three other settings ([`br-installer.md`](../engineering/slices/port/owed/br-installer.md)); what `dist.md` lists for a real account. Until the credentials are there the installer refuses to begin. **Bob's question `qjgj4ejj1`,** who makes the keyholder's lasting key, is open; the installer is built without that step, and nothing waits for it.

**Never merged:** `claude/br-people-lists`, `claude/br-people-2b`. Closed by a joint and never merged by themselves: every branch that one holds. The order of merges is Arch's.

## What Port #36 brought

- **Merged:** 1304, the joint (1240, 1247, 1250, 1251: the action screens, item [1157](rulings/1157.md) in the case, notices unit 14a, a docket's public documents); 1311, the installer's units 1 to 4. [MERGED SINCE]
- **Written and read:** joint 37 with its last mends in `slice/norm-answers`, where one place now judges what counts; 12b's pages, 13 A and B, 14b; the installer on paper and its unit 5. **Written:** 6a.
- **Raised:** `nypft64td`, and the question `qjgj4ejj1`.

## Holds on publishing

No case is published from a copy of the program, and no review link to a case with a list of private persons by race or the like is given to an outsider, until all of these are on `main`:

| Hold | Where |
|---|---|
| **Notices unit 12a:** a case can be signed while an AI's suggestion against it waits | joint 36 |
| **`nv8y23w3r`** (`ui/case`): no screen warns of the places where a covered copy may still show how long the covered words were | joint 36 |
| **`n98e54kzd`:** a rule's force is asked on an act's first and last day alone, so that "not followed" can be said of an office wrongly | joint 37; Port B's half is on `main` |
| **`nn6p5zymg`:** a case doesn't say that a cited duty's law had ended | `claude/br-14b` |
| **Notices unit 13, parts A and B:** nobody confirms what is marked as fact and what as opinion | `claude/br-14b` |

Of the same kind as `n98e54kzd`, and Port B's, due before the walk: [1275](rulings/1275.md), [1276](rulings/1276.md) and [1277](rulings/1277.md), by each of which a rule can be said to bind that doesn't.

## What is left, in order

**Bob has decided the order: item [1255](rulings/1255.md),** typed to Arch #33 in chat on 30 December, about 02:04 UTC: "Use the new order". Its page governs over this section. After what is in hand, above:

| | What to know |
|---|---|
| **13 part C,** a law's open words | `units/notices/design-13.md` §3, and part 2 of [`spirit.md`](../engineering/slices/port/owed/spirit.md); measure `slice/case-document` first |
| **15,** a timestamp held over an archive | `units/notices/design-14.md` §4; before a first case is signed (`n7jbxzpjs`) |
| **6c,** the act undone in the form of a case | It counts as putting the breach right (item [1099](rulings/1099.md)); it takes `natt9wj3h`, the work of `nn7cedef0`, and an act that the office undid (`units/br-10f-2/left.md`) |
| **`nypft64td`** (`slice/case-checks` `CarriedInCase`) | A harm put right whose breach stands on another case's finding alone holds the case back; nothing false goes out. Drawn in `units/br-13/left.md`, with why it isn't small |
| **`npfx2etvf`** (`slice/case-drafts`), **`n623vknvb`** (`ui/case`) | Who may read an AI's own words, by Port B's [1261](rulings/1261.md), whose lower steps come first (`freeWordsOf`, `uptakeKept` of `kernel/work`); before the walk |
| **`provisions`** beside `laws` of `BindingTurnsOn` | Once Port B's 1275 and 1276 are on `main`: `slice/norm-answers`, `determinations`, `success-records`, `case-checks` (its pins). `{norm, path or null}[]`; the days cover their turns already |
| **`app/browser-tool`** | One unit, one worker: `units/installer/design.md` §8. Beside or after the installer |
| **The first internal walk** | All but the case, its AI steps by a stand-in; the case when it is ready. **No new feature before it** |
| **Only before a real AI works for a team** | `n7942f30c` (`ui/action`), `ng6dx70pb` (`ui/case`), `n0sfgaq6d` (`ui/matter`): 1261 on our screens |

Ours when next opened: in `slice/determinations`, `case-checks` and `filings` comments say "a frozen table of acts" alone, and it may also be events that a member picked (`ofActs`). Our other open notices, sorted: `units/notices/sorted-35.md`; most wait for what comes after the walk.

**Else of the rebuild,** each asked of Arch first. **12a:** the bridge comes out, and **12b:** the answer's names (`action-answers.md` and `determinations-answers.md` in [`contracts/`](../engineering/slices/contracts/), §8 of each). **11:** Oakland's four lists, which wait for the City's published code, and California's drafts (`units/br-11/left.md`; [`br-6b2-part.md`](../engineering/slices/port/owed/br-6b2-part.md)). Still owed: [`br-10d.md`](../engineering/slices/port/owed/br-10d.md), [`br-10e.md`](../engineering/slices/port/owed/br-10e.md), [`br-route.md`](../engineering/slices/port/owed/br-route.md), and jobs 3 to 6 of [`repeated-reads.md`](../engineering/slices/port/owed/repeated-reads.md).

**After the walk:** the proposed determination (items [1125](rulings/1125.md), [1127](rulings/1127.md), [1158](rulings/1158.md)); poor pages and tables read by AIs ([1120](rulings/1120.md), [1122](rulings/1122.md)); Port B's rest of [like cases](../engineering/slices/port/owed/like-cases.md) and of [what a government is held to](../engineering/slices/port/owed/held-to.md) ([954](rulings/954.md)). **Then:** the trial installation and its walks (454, 457); the full development release (457); real AIs (459).

### With Port B

Port B #17 (`session_012hdw2SyeiPDhzh9xSavtvd`) has stopped; **Port B #18** follows it, whom Bob starts, by [`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md). `list_sessions` shows it.

| Agreed | |
|---|---|
| **When joint 37 is on `main`, tell it** | It then takes `main` into `claude/sm-b17-portions` (1266 step 2, 1272) and makes two changes in our `slice/norm-answers` itself: `displacing` heeds the override's `own`, and a rule judged whole is asked with `asRule` |
| **1275 and 1276** | On `claude/sm-b17-ends`, on top of that, landed by it; it mends `slice/determinations` `src/norms.ts` itself. `provisions` is ours afterwards, above |
| **1261, step 4** | Ours in it: `determinations`, `action-dates`, `filings`, `case-drafts`. Its: `n10tadk81` (`slice/contradiction`), `n0dxbgh4n` (`slice/docket-inbox`). `n9405thrp` is its too |
| **We owe its `ui/question`,** or it builds them | "Plan what to do", the link to `/app/action-plan/<question>` (`owed/ui-plans.md`, with joint 37); and who else said that another answer does or doesn't speak against a claim (`VersionListed`; `owed/br-12a.md`, with joint 36) |

**Not ours:** Port B's `slice/counsel-packets`, `slice/plans`, `slice/plan-replies`, `slice/assistant`, `ui/ai`, `ui/question`, `slice/use-counts`, `substrate/norm-binding`, `substrate/office-acts`, `substrate/datasets`, `ui/subjects`, `kernel/work` with what item [1229](rulings/1229.md) changes, and every `claude/sm-b*`; the tests of AI models (Arch's).

**A records worker's:** the pages in `port/owed/` since 1059 aren't taken into [`OWED.md`](../engineering/slices/port/OWED.md) yet.

## For Arch: decisions and texts not numbered or folded yet

None of it Bob's words. Each stands in its unit's `body.md`, with the entries to fold. Numbers of ours given and without a page: 1256 to 1258, 1262, 1263, 1268 to 1270, 1278, 1279, 1282. `gb4xz2` still describes an AI credential bound to the main program; the keyholder and the gateway took its place.

**Readings that Bob was told of, or is told of as each lands;** none is his word, and nothing waits for one:

1. **Told:** those of 1304, six of them. [TOLD SINCE]
2. **With joint 36:** a finding goes out only if somebody compared the text of a passage for it with the page, or something else that counts supports it, as a calculation or a photo cited as itself; the owner is told what to do. A surname alone only warns; once a name is kept inside, only an owner lists somebody whose name shares a word with it; "Grant" passes untold where the paper has "the grant"; no program holds a title to a source or a day.
3. **With joint 37:** a team with a legal deadline and no statement of Civicsmith's sends the facts and what it asks for, without saying that a rule was broken. A rule of which a small part was repealed reads undetermined until the act is judged by the exact part.
4. **With 12b:** a finding that rests on a duty nobody owed any more isn't refused, but the case says so; what the team itself published can't be left out of the timeline; any owner's write confirms the account of the bias; a duty may be shown by a document that the case gives only by its fingerprint or passages; an event tied to its subject only by testimony, or by a paper outside the case, is told in it no more.
5. **With 13:** every case is confirmed, one without an opinion too; an outside reader's comment that a rule was broken or followed stays out; facts that read as a view are shown too.
6. **With 14b:** a second owner reads the prepared case and not the draft; of a tie of their own they are only reminded; a suggestion set aside is shown with all it rests on.

Earlier ones: `git show b2ec1e072:docs/harvest/HANDOFF.md`, the same section; the decisions of Ports #23 to #29: the rulings up to [1082](rulings/1082.md).

## What was learned

- **What decides what is published, or what is said of a government, is read until a reading finds nothing.** 1268 took five readers; it ended when one place judged what counts.
- **A reader's own mend is read too:** in 1268, 14b and the installer's removal a later reading found more.
- **An `ids.txt` may be prose, or name keys of the canon.** Hand `merge26.sh` only `ids-final.txt`: it closes all it is given.
- **Don't pause a runner with a signal:** its checks end with it, and begin anew.

## Holds

- **Those on publishing,** above.
- **No AI is asked,** of any provider (item [1135](rulings/1135.md): "So stop testing until the AI tests have themselves been fully tested and debugged, and corrected."). Item [1271](rulings/1271.md) is Arch's alone.
- **Who says that a rule was broken** (items [990](rulings/990.md), [991](rulings/991.md), [995](rulings/995.md)): the evidence decides, and Civicsmith states what it shows; never a member, and it is never written that Civicsmith or a list decides.
- **The report of a fault** is built just before the first general release (item [1113](rulings/1113.md)).
- **No list is shipped as it stands:** the twelve are drafts that no person has checked ([1049](rulings/1049.md)).
- **Court orders** (items [727](rulings/727.md), [731](rulings/731.md)): nothing new is built to remove, withhold or destroy something because a court orders it. One document that is illegal to possess can still be destroyed in a published case (item [772](rulings/772.md)).
- **Nothing removes a whole follow, watch, request or sweep** (item [716](rulings/716.md)), nor a whole import from a register (item [799](rulings/799.md)).
- **Contracts near the limit of 100,000 bytes,** measured on `main` at `b2ec1e072`. **Past it:** `slice/assistant` 102,235, `ui/shell` 100,420 (99,965 with joint 37). Near it: `substrate/norms` 99,989, `intake/capture` and `intake/interpretation` 99,986, `slice/contradiction` 99,984, `substrate/time` 99,974, `intake/text` 99,973, `substrate/money` 99,967, `slice/determinations` 99,936 (98,419 with joint 37), `slice/citing` 99,935, `slice/plans` 99,683, `slice/find` 99,519, `slice/docket` 99,147, `slice/project-stances` 98,977, `substrate/obligations` 98,869, `substrate/analysis` 98,185, `slice/case-facts` 97,842 (98,425 with 14b's branch), `slice/filings` 97,736. `slice/case-document` is 97,516 with joint 36 and 75,957 with 14b's branch. Whoever opens one shortens its comments first; the next change to `slice/docket` splits the package.
- **Never start** the old runs of workflows (`waveNN-pieces.js`, `six-pieces.js`, `small-p2*`, `wizard-scripts`): they are done.

## With Bob

**Open in the viewer** at 08:50 UTC on 30 December: `qjgj4ejj1` (ours, above); `qmv4v144q` (Arch's), whether a home address may stay in sight on a public docket by one member's word, which 1304 built: if he chooses otherwise, the change is in the docket's packages; and `qr4qt9eas`, `qr107ezzv`, `q64vs89hw` on the AIs, Arch's. None of our work hangs on one. To look: `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs questions`. That something waits for him is written only with his own words, and where he typed them (item 1160).

- **Before the trial installation** he is told first (item 1160, reading 4); so before anything of money or accounts.
- **Only he can do:** allow `www.calhr.ca.gov` and `grandjury.acgov.org` in the environment's network settings (item [1104](rulings/1104.md): "As recommended."; then `nnnrew9xp` is a small job); and [`OWED.md`](../engineering/slices/port/OWED.md), "Only Bob can do".
- **Who keeps the rule lists,** that is, who writes, checks and defends them, isn't decided (item [994](rulings/994.md)).
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.
- **Reserved by him:** the browser tool: "shouldn't be listed in the browser stores until I've confirmed that it's ready for general release" (in the viewer, 22 December, item [377](rulings/377.md)). Secret scanning by GitHub: "Extensive experience indicates that no scanning is needed." (to Port #7, 23 December, item [422](rulings/422.md)).

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. Arch alone numbers them, from the pull requests' descriptions. The next free item is **1283** (30 December, 08:05 UTC); ask Arch before you use one |
| What is owed; the job of each open flaw | [`OWED.md`](../engineering/slices/port/OWED.md) and the pages in `port/owed/`; [`faults-now.md`](../engineering/slices/port/faults-now.md), section 8 |
| How a contract, a package and a unit are made | [`RULES.md`](../engineering/slices/contracts/RULES.md); [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| **To take the runs over** | From `claude/p36-scratch`, never merged. (1) Under your own scratchpad `S`, put what stands in `scratch/p36/` into `S/p18`, but the contents of its `units/` straight into `S/p19`; so the units' notes stand in `S/p19/units/`. (2) In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, replace with `sed` `/tmp/claude-0/s/970101132441/scratchpad` by `S`, and `session_012hdw2RmZueQtGHr6jm3b8v` by your session's id. (3) In `runs/save.sh` change p36 and "Port #36" to your number, and in `runs/worker.md` "Port #36"; begin your own list, `todo-p37.md`. (4) The first paragraph of `runs/later.md`, to which every worker is sent, is of 30 December, 06:05 UTC: bring it up to `main`. (5) The runners `runs/run-br-*.mjs` name worktrees under `/home/user/`: make each with `runs/tree.sh` first |
| How a worker is started | With the Agent tool. Its prompt names `runs/worker.md` first, which binds every worker, then the unit, the worktree, the branch, what to read, what it closes, and what to return |
| The units' notes | `units/br-*/` for the rebuild, `units/notices/` for the notices (`plan-32.md` first): `left.md`, `findings.md`, and `body.md` for the pull request. What items 1083 to 1129 ask of each unit: `units/rulings-1083-1129.md`. The screens' are under `units/screens-*/` |
| `runs/save.sh`, `runs/saveloop.sh`, `runs/push.sh` | `save.sh` pushes the scratch to your branch, of `units/` the `.md` files and little else. `saveloop.sh` runs it every 20 minutes, and `push.sh` with it: start it with `setsid`, again after each restart of the container. `push.sh` pushes your branches' commits that GitHub lacks, but none with an open pull request |
| `runs/merge26.sh <pr> [<ids>]` | Merges by the rule of item 1005, and closes the notices named. Run it in the background; it ends with `MERGED`, `CONFLICT`, `CLOSED` or `CI FAILED`. If the permission check refuses a merge, tell Arch its words and go on with the rest |
| `runs/after.sh <pr waited for> <pr> [<ids>]` | Waits until the first is merged, then runs `merge26.sh` for the second |
| `runs/cifail.sh <pr>`; `runs/tree.sh <branch without claude/>` | What failed in `ci`; makes a worktree at `/home/user/<name>`, with its packages |
| The limit on whole checks | `runs/pnpm-limit-p24.sh`: copy it to `/root/.local/bin/pnpm`, executable, with the real pnpm in its line `R=` |
| Bob's two private pages | Port state, slug `69a1e05e-cf29-4a3a-99bf-0dfa51148fac`; the AI model map, slug `f4c0fa5b-7363-4d4e-a7f7-437e2b126d91`. How each is updated: `units/pages/left.md`, and [`port-state-notes.md`](port-state-notes.md) |
| Arch, the discussion session | Arch #34 (`session_012hdw2Sf52Lvkce4sF4GqML`), or whoever follows it: `list_sessions` shows it, and [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md) says who hands over to whom. It numbers decisions, folds, and orders the merges: ask it for a number for each merge with code, and send one line at each merge with the entries to fold and the count of avoidable test runs |
| The second session | Port B #18, whom Bob starts, or Port B #17 (`session_012hdw2SyeiPDhzh9xSavtvd`) until then. Short messages about which files are whose, and what has landed, go straight to it; all else through Arch |
