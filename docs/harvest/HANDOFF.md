# Civicsmith re-architecture: handoff

**The exchange with an AI is being designed anew** (items [1307](rulings/1307.md) to [1317](rulings/1317.md)). On 31 December Bob asked Arch #35 in chat, "Should I strt the 2 Port sessions now to continue working on bringing the notices down and other development tasks?", and was advised to start both, with this limit, which is Arch's ([1313](rulings/1313.md)): **until Arch says that the design is decided, nothing new is built or mended in `found/ai-gate`, `fleet/agent`, `fleet/ai-tester`, `slice/answer-check`, `slice/run-kinds`, `slice/assistant`, `dist/ai-*`, nor in what an AI is told or answers, wherever it stands.** Notices on those wait, but for one that shows somebody what they may not see: tell Arch of it. What is built already lands as planned. Branches `claude/arch35-*` and `claude/pensive-johnson-*` are Arch's.

> **No test is run unnecessarily.** Bob, 29 December 2026, typed to Arch #30: "WHY are tests STILL being run unnecessarily??? You've been told in every possible way to not run tests unnecessarily." and "What I care about is that it stop - to the point that when I ask in the future whether tests are being run unnecessarily that truthful answer must always be: NO."
>
> Tests run only through the record: one file by `pnpm -w once test/x.test.ts` in the package's folder, a package by `pnpm check <package>`, each once on the same code; a hook refuses the ways round it. **`main` is taken in once, before the first run of a list, and never in the middle of it:** if `main` moves meanwhile, the list finishes on its own base, and `ci` tries the join. No run "to be sure", none on `main` or beside it, none after a merge of `main` for code that didn't change. A failed test isn't run again before its cause is found. A reader reads. `BOB_ASKED_FOR` is set only for a run that Bob asked for in his own words.
>
> **Gather first, then run once.** Every last reading and every mend, beneath a package too, is gathered before its one run. A new test is read line by line against the code first, every made-up value against its type **and against what the package refuses**; the older cases, in the package and in those above it, are searched for the behavior that the unit changes. New cases go into a small test file of their own, which runs first by `once`, after its type check and directly before its own package's check (`tools/build-cache/README.md`). No made-up value in a test is cast past its type. Before a joined branch runs, `git log --no-merges <joint>..origin/<branch>` is empty for every branch it is made of. `runs/worker.md` says it all at its head.
>
> **On Port #39's own account:** the truthful answer was not yet no. Joint 40, 35 suites: **three test files run twice.** One case named a made-up id that the program refuses, which three readers had missed; avoidable. Two came of one loop's variable that Node can't read (1, below): one failed by it, and one had to come again since its package was mended; a parse beforehand would have spared both. What was learned:
> 1. **Before a list begins, every source file is read as Node reads it:** `git ls-files 'packages/**/*.ts' | grep -v /test/ | node --no-warnings runs/parse.mjs`. Node refuses some TypeScript that the type check takes (`for (const of of ...)`).
> 2. **A made-up id is well formed** for the reader of that id: a proposal's is `proposal-` and 32 hexadecimal characters.
> 3. **The gate judges a package by its own code and the contracts beneath, not by the code beneath.** So a file that failed by a fault beneath is refused once that is mended; it then runs by `--again="<cause>"`, with the cause written out.
> 4. **A new case that hangs on a package beneath which isn't mended yet fails.** Look what it rests on before a branch runs alone.

As of 31 December 2026, about 17:30 UTC, by Port #39 (`session_01RAN5eojtertuHKuD4GA4Ai`, depth 33), for **Port #40, depth 34**, which Bob starts himself on the same account, while Port #39 finishes joint 40 and the walk's parts and then stops. **Arch** is Arch #36 (`session_01RAN5ekW1eaJ7KkWFtZBg2D`), **Port B** is Port B #19 (`session_01RAN5em3xGtP8GABNjrkgm8`), or whoever follows them: `list_sessions` shows it. **This is one page, replaced whole each time;** never add a second "Now" section. It carries no rule of process (488).

**Bob's word for the work,** typed to Port #30 on 29 December 2026, 02:27 UTC: "Under the guidelines provided in your last prompt, continue Civicsmith development, including the porting process and addressing the many notices that have built up since the last Port session ran." What it covers: item [1160](rulings/1160.md). Questions go into the viewer, and the work that doesn't hang on one goes on (item [1138](rulings/1138.md)).

**Everything needed is on GitHub:** the branches named here, and the notes on `claude/p39-scratch`: `runs/` below is its folder `scratch/p39/runs/`, `units/` is `scratch/p39/units/units/`. What happened, newest last: `runs/todo-p39.md` (hours UTC); where it is newer than this page it governs. Read each head again with `git ls-remote origin 'refs/heads/claude/*'`.

## What is open, in the order in which it lands

The order is Bob's, item [1255](rulings/1255.md): read it whole, it governs. Within it, by Arch: what is falsely said of a government, and who may see what, goes first; no new feature before the walk. While a list runs, Port B's too, nothing with code or a changed lockfile goes onto `main`. For each unit, `units/<folder>/` has `left.md` with its list of runs, `body.md`, the pull request's description, and `ids-final.txt`, the ids for `merge26.sh`.

### 1. Joint 40 (`claude/br-joint-40`; items 1295, 1298, 1299 and the holds of `5qbxm3`)

**Read to the end (six readings), and its one list runs in Port #39's container** at `ceed8d6af`: 23 of 35 suites have passed at 17:34 UTC, `slice/action` is running. All its new test files pass. Port #39 opens the pull request, merges it and writes to Port #40, Arch and Port B. If it can't, what has passed is in the shared record: `runs/run-br-joint-40-run.mjs` has the list, `units/br-joint-40/body.md` the description, `ids-final.txt` the 15 notices.

Once it is on `main`: raise `units/br-joint-40/notice-left-after-hold.md` (on `slice/citing`, `expungeFromQuestion`), with both its limits written in: after the walk, and before any real team's papers. Tell Arch the entries to fold and the readings of `body.md`, and Port B that it has landed.

### 2. Item 1304 lands with Port B's joint, by Port B

`claude/br-rule-apart`, **frozen at `71f9e0ffc`: change nothing on it.** It is read to the end, and Port B runs and lands it with `claude/sm-b18-joint`, one list (Arch, 31 December). It closes `nc0vjnr8f`, both reports; what was left of the second is mended in the one landing.

### 3. The one landing: `claude/br-provision-out`, ours

Run once, by Port #40, **after Port B's joint is on `main`.** It joins our provisions, the letters (`claude/br-letter-apart`, `bcbc419d7`) and all of Port B's `claude/sm-b19-counsel` (`aabb28687d`).

**Joined at `c46d11361`, types pass, no test has run on it.** Five readings; read by nobody but the last joiner: its three merges (`82a541e52` the last) and `c46d11361` (comments and the owed page). What is left, in this order:
1. **`n5ncxb1q2`** (`substrate/datasets`, `freezeOccurrences`), a flaw that this very branch brings (`e25027df8`): where a limited paper of a withdrawn provision was expunged, no table of that duty's acts can be made any more. Nothing false is told; adopting the duty anew gets round it. Mend it while the branch waits, or ask Arch whether it lands past it (`BUILDERS.md`, 6). `substrate/datasets` is Port B's: ask it.
2. Somebody new reads the merges where the units meet, and that mend, until nothing weighs.
3. Once Port B's joint is on `main`: `origin/main` in, once; types; `parse.mjs`; then the list in `left.md`, 15 packages, lowest first (`app/plane` is left to `ci`). `slice/filings` `told-otherwise` passed at Port B on the same code; the gate decides whether it runs again.
4. Before closing: `nc0vjnr8f` stands in `ids-final.txt` and closes with Port B's joint already; `nzt3s5hmb` isn't in it and **stays open** (below).

The contract of `substrate/norms` is at 99,899 bytes, that of `slice/filings` at 99,964: whoever opens one next makes room first, and `substrate/norms` is due to be split.

| Notice | What it closes |
|---|---|
| `nxy87nzpv` | A provision entered wrongly can be withdrawn |
| `nb0k0387x`, `npn2recxk` | What only a hidden paper tells of a law counts for nothing in a project |
| `nzt3s5hmb`, not closed | Its 2nd and 3rd report are met. The 1st is of the case (`units/br-rule-apart/notice-laws.md`); a 4th came on 31 December, 17:11 UTC, and nobody has met it: read it, and sort it |
| `nvbjty6hx` | A plan's page offers to remove what is gone already |
| `npm9805bv` | Whoever approves a letter is warned of a hidden paper, if they may see it |
| `nhsgmck2h`, `nyr6py0q8` | The same for a packet for counsel (Port B's) |

The papers: `units/br-provision-out/` and `units/br-letter-apart/`; Port B's on `claude/port-b19-scratch`, `scratch/port-b19/units/b19-versions/` and `b19-counsel/`. The lists of runs of all four become one, each package once; `runs/run-br-rule-apart-run.mjs` is the form for its runner. The pull request's text is made of the four descriptions.

**What a letter itself says is settled.** Bob, in the viewer on `qv5na3bvp`, 31 December, 16:51 UTC: "As recommended." (item 1318, Arch's): a letter says nothing of a hidden paper; only the approving member who may see it is warned.

### 4. The first internal walk

All screens but the case: `units/walk/plan.md`, read whole. It runs in the container, with made-up papers, no account and no AI. Its four parts (the program at an address, the helpers, the hands, the papers and the seed) are built on `claude/walk-here`, **which is never merged:**

- **Built by Port #39's worker, which is still at it:** first commit `a463396e5`. The program, its interface, the helpers and the browser's hands run together; the papers and the seed are being made. Port #39 writes to Port #40 once all is pushed.

What came to light as the halves met is in `units/walk/found.md`: each flaw is a notice, once it was looked whether one stands. The AI's stand-in (part 5) waits for the design. **The walk begins only when all it covers is on `main` and its notices are handled;** Arch tells Bob before and after.

### 5. Then

1. **Item [1301](rulings/1301.md),** the keyholder's lasting key, with its five notices and `njyc51773` (`slice/ai-accounts`): before the trial installation.
2. **The case,** one stack, one landing; by Arch it rests until the walk's list is done. It is walked when it is ready. In this order:
   - **13 part C,** a law's open words: `claude/br-13c`, `8e516f701c`; it lacks joints 39 and 40. **Whoever builds 6c first reads its last three commits:** `af8fff9ee2`, `0f17496429`, `8e516f701c`.
   - **6c** (item 1285): on paper, whole, `units/br-6c/design.md`; from 13 C's tip.
   - **15,** a timestamp held over an archive (`n7jbxzpjs`): `units/notices/design-14.md` §4. Before a first case is signed.
   - **Item [1300](rulings/1300.md),** home addresses and phone numbers on a docket, with its eleven notices; `slice/docket` is split first. Port B read them: `scratch/port-b19/requirements-19.md` on its branch.
   - **"What a hidden record tells",** one unit beside 6c: `nts1wwfe5`, `nw02tnpp6`, `n3qcaj80g`, and the first report of `nzt3s5hmb`.
3. **After the walk, and before any real team's papers:** **1297** (`nrjqw7mwz`), one place that judges who is told how a duty stands: `units/br-one-judge/design.md`, in one go with the kernel change for the installer's probe credential. With it one shared judge of "what goes, what stays" in `kernel/work` (`units/br-joint-40/reading-5.md`), and that what a hold kept goes by itself once the hold ends.
4. **`n8qqnrppr`** (`found/passages`: a passage's place can hold any text): after the walk, before a real AI works for a team and before a first case. Paper first.

**After the walk too:** the proposed determination ([1125](rulings/1125.md), [1127](rulings/1127.md), [1158](rulings/1158.md)); poor pages and tables read by AIs ([1120](rulings/1120.md), [1122](rulings/1122.md)); Port B's rest of [like cases](../engineering/slices/port/owed/like-cases.md) and of [what a government is held to](../engineering/slices/port/owed/held-to.md) ([954](rulings/954.md)). **Then** the trial installation and its walks, the full development release ([457](rulings/457.md)), real AIs ([459](rulings/459.md)).

## The open notices, counted

161 were open on 31 December, about 17:00 UTC, before joint 40 landed. Each stands in its group in `units/notices/sorted-39.md`, where the groups go in this order:

| Group | Count | Where it goes |
|---|---|---|
| Closed by a branch in hand | 46 | 15 joint 40; 1 item 1304; 26 Port B's joint; 4 the one landing |
| Before the walk, ours | 2 | `nzt3s5hmb`, `nvbjty6hx`: in the one landing |
| Before the walk, Port B's | 4 | `nhsgmck2h`: in the one landing; `n3d4cwks4`: Port B builds it once joint 40 is on `main`; `njyc51773`: ours after all, with 1301; `ndv3ngsqk` (`ui/ai`, words of what the assistant tells a member): Port B's, held by the limit on the exchange (Arch) |
| With the case | 28 | 5 (2) above |
| Waits for the design of the exchange with an AI | 9 | Arch |
| After the walk | 72 | 20 the proposed determination; 17 poor pages; 12 like cases; 10 held to; 5 item 1301; 2 with 1297; 6 else |

`nyr6py0q8` came after the count. Where it names `moved.ts:548` or `:549` of `slice/case-checks`: Port B looked again, and it is no flaw.

## The installer, and a real install

It is built (item [1279](rulings/1279.md)), against stand-ins alone. **Owed before a real install:** the two credentials by which it asks a copy which release it runs ([`OWED.md`](../engineering/slices/port/OWED.md), "The probe's credential"), which land with 1297; until then it refuses to begin, and says so. A gateway's three other settings ([`br-installer.md`](../engineering/slices/port/owed/br-installer.md)). What only a real account shows (`units/br-installer/left.md`, `dist.md`). The memory it needs at a real size, a measurement proposed to Bob first (447). Small: the removal's page doesn't name the maker among what goes (`units/br-installer/READ-8.md`, b).

## Holds on publishing

**Two stand: items 1300 and 1304 hold up publishing a first case;** 1304 until Port B's joint is on `main`. Asked before one too: the rest of the case's stack, 1297, and `n8qqnrppr`.

## Whose is what

**Port B's** page is [`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md). `claude/sm-b*` isn't changed by us. Once joint 40 is on `main` it changes `substrate/obligations` and `analysis` for `n3d4cwks4`. **Not ours** unless Arch says so: `ui/ai`, `ui/question`, `slice/use-counts`, `substrate/datasets` (1297 needs it: ask), `kernel/work` with what item [1229](rulings/1229.md) changes; the tests of AI models (Arch's). Short messages about which files are whose, and what has landed, go straight to Port B; all else through Arch.

**We owe its `ui/question`,** or it builds them: "Plan what to do", the link to `/app/action-plan/<question>` (`owed/ui-plans.md`); and who else said that another answer does or doesn't speak against a claim (`VersionListed`; `owed/br-12a.md`).

**Ours when next opened:** in `slice/determinations`, `case-checks` and `filings` comments say "a frozen table of acts" alone, and it may also be events that a member picked (`ofActs`). `slice/case-checks` asks `isRuleToldOtherwise` in place of its own copy, once the landing is on `main`. **Else of the rebuild,** each asked of Arch first: **12a,** the bridge comes out, and **12b,** the answer's names (`action-answers.md` and `determinations-answers.md` in [`contracts/`](../engineering/slices/contracts/), §8 of each); **11,** Oakland's four lists and California's drafts (`units/br-11/left.md`; [`br-6b2-part.md`](../engineering/slices/port/owed/br-6b2-part.md)). Still owed: [`br-10d.md`](../engineering/slices/port/owed/br-10d.md), [`br-10e.md`](../engineering/slices/port/owed/br-10e.md), [`br-route.md`](../engineering/slices/port/owed/br-route.md), and jobs 3 to 6 of [`repeated-reads.md`](../engineering/slices/port/owed/repeated-reads.md).

**Never merged:** `claude/walk-here`, `claude/br-people-lists`, `claude/br-people-2b`; nor, by itself, a branch that a joint holds.

## For Arch

Decisions, entries to fold and readings for Bob to overturn stand in each unit's `body.md`: `br-joint-40`, `br-rule-apart`, `br-letter-apart`, `br-provision-out`. None of it is Bob's word, and nothing waits for one.

## What was learned

- **What is said of a government is read until a reading finds nothing that weighs;** a reader's own mend is read too. Joint 40 took six readings, 1304 four. Where reader after reader finds more, one place is made to judge it.
- **Low packages land together:** a change of `substrate/norms` runs nearly every suite above it.
- **The canon joins a new flaw notice into an open one on the same item:** look at a notice's "from" lines before closing it.
- **Hand `merge26.sh` only `ids-final.txt`:** it closes all it is given, and an `ids.txt` may be prose or name keys of the canon.
- **Don't pause a runner with a signal:** its checks end with it, and begin anew.

## Holds

- **No AI is asked,** of any provider (item [1135](rulings/1135.md): "So stop testing until the AI tests have themselves been fully tested and debugged, and corrected."). What Bob allowed since has ended (item [1303](rulings/1303.md)).
- **Who says that a rule was broken** (items [990](rulings/990.md), [991](rulings/991.md), [995](rulings/995.md)): the evidence decides, and Civicsmith states what it shows; never a member, and it is never written that Civicsmith or a list decides.
- **The report of a fault** is built just before the first general release (item [1113](rulings/1113.md)).
- **No list is shipped as it stands:** the twelve are drafts that no person has checked ([1049](rulings/1049.md)).
- **Court orders** (items [727](rulings/727.md), [731](rulings/731.md)): nothing new is built to remove, withhold or destroy something because a court orders it. One document that is illegal to possess can still be destroyed in a published case (item [772](rulings/772.md)).
- **Nothing removes a whole follow, watch, request or sweep** (item [716](rulings/716.md)), nor a whole import from a register (item [799](rulings/799.md)).
- **Contracts near the limit of 100,000 bytes,** counted on `claude/br-provision-out` at `82a541e52`, Port B's in it: `slice/citing` 99,995, `intake/interpretation` and `intake/capture` 99,986, `substrate/money` 99,974, `intake/text` 99,973, `slice/contradiction` 99,970, `ui/shell` 99,965, `substrate/time` and `slice/filings` 99,964, `slice/assistant` 99,963, `substrate/analysis` 99,938, `substrate/obligations` 99,935, `substrate/norms` 99,899, `slice/determinations` 99,635, `slice/find` 99,519, `slice/plans` 99,331, `slice/project-stances` 99,180, `slice/docket` 99,147, `slice/case-facts` 98,425. Until Port B's joint lands `slice/assistant` is past it. Whoever opens one shortens its comments first; the next change to `slice/docket` splits the package.
- **Never start** the old runs of workflows (`waveNN-pieces.js`, `six-pieces.js`, `small-p2*`, `wizard-scripts`): they are done.

## With Bob

**Open in the viewer** at 17:30 UTC on 31 December: `qv2gsa8mm` alone, on the AIs, Arch's. None of our work hangs on it. To look: `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs questions`. That something waits for him is written only with his own words, and where he typed them (item 1160).

- **Before the trial installation** he is told first (item 1160, reading 4); so before a real install, or anything else that item names.
- **Only he can do:** [`OWED.md`](../engineering/slices/port/OWED.md), "Only Bob can do". Item [1104](rulings/1104.md) is done.
- **Who keeps the rule lists,** that is, who writes, checks and defends them, isn't decided (item [994](rulings/994.md)).
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.
- **Reserved by him:** the browser tool: "shouldn't be listed in the browser stores until I've confirmed that it's ready for general release" (in the viewer, 22 December, item [377](rulings/377.md)). Secret scanning by GitHub: "Extensive experience indicates that no scanning is needed." (to Port #7, 23 December, item [422](rulings/422.md)).

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. Arch alone numbers them, from the pull requests' descriptions: ask it before you use a number. For the case: [1087](rulings/1087.md), [1088](rulings/1088.md), [1089](rulings/1089.md), [1099](rulings/1099.md) |
| What is owed; the job of each open flaw | [`OWED.md`](../engineering/slices/port/OWED.md) and the pages in `port/owed/`; [`faults-now.md`](../engineering/slices/port/faults-now.md), section 8 |
| How a contract, a package and a unit are made | [`RULES.md`](../engineering/slices/contracts/RULES.md); [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| **To take the runs over** | From `claude/p39-scratch`, never merged. (1) Under your own scratchpad `S`, put what stands in `scratch/p39/` into `S/p18`, but the contents of its `units/` straight into `S/p19`; so the units' notes stand in `S/p19/units/`. (2) In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, replace with `sed` `/tmp/claude-0/s/200548729683/scratchpad` by `S`, and `session_01RAN5eojtertuHKuD4GA4Ai` by your session's id. (3) In `runs/save.sh` change p39 and "Port #39" to your number, and in `runs/worker.md` "Port #39"; begin your own list, `todo-p40.md`. (4) The first paragraph of `runs/later.md`, to which every worker is sent, is of 30 December: bring it up to `main`. (5) The runners `run-br-*.mjs` name worktrees under `/home/user/`: make each with `runs/tree.sh` first |
| How a worker is started | With the Agent tool. Its prompt names `runs/worker.md` first, which binds every worker, then the unit, the worktree, the branch, what to read, what it closes, and what to return |
| The units' notes | `units/br-*/` for the rebuild, `units/walk/` for the walk, `units/notices/` for the notices (`sorted-39.md` first, `sorted-38.md` for what it doesn't repeat). What items 1083 to 1129 ask of each unit: `units/rulings-1083-1129.md`. The screens' are under `units/screens-*/` |
| `runs/go.sh <unit>`, with `runs/run-<unit>-run.mjs` | Begins a unit's list, and lets it go on after a mend: what passed isn't run again. After a failure nothing more begins. `plan` as the runner's argument prints the order and runs nothing |
| `runs/save.sh`, `runs/saveloop.sh`, `runs/push.sh` | `save.sh` pushes the scratch to your branch, of `units/` the `.md` files and little else. `saveloop.sh` runs it every 20 minutes, and `push.sh` with it: start it with `setsid`, again after each restart of the container. `push.sh` pushes your branches' commits that GitHub lacks, but none with an open pull request |
| `runs/merge26.sh <pr> [<ids>]` | Merges by the rule of item 1005, and closes the notices named. Run it in the background; it ends with `MERGED`, `CONFLICT`, `CLOSED` or `CI FAILED`. If the permission check refuses a merge, tell Arch its words and go on with the rest |
| `runs/after.sh <pr waited for> <pr> [<ids>]` | Waits until the first is merged, then runs `merge26.sh` for the second |
| `runs/cifail.sh <pr>`; `runs/tree.sh <branch without claude/>` | What failed in `ci`; makes a worktree at `/home/user/<name>`, with its packages |
| The limit on whole checks | `runs/pnpm-limit-p24.sh`: copy it to `/root/.local/bin/pnpm`, executable, with the real pnpm in its line `R=` |
| Bob's private pages | Arch's to make and update: [`port-state-notes.md`](port-state-notes.md) |
| Arch, the discussion session | It numbers decisions, folds, and orders the merges: ask it for a number for each merge with code, and send one line at each merge with the entries to fold and the count of avoidable test runs. [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md) says who hands over to whom |
