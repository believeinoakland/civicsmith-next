# Civicsmith re-architecture: handoff

> **No test is run unnecessarily.** Bob, 29 December 2026, typed to Arch #30: "WHY are tests STILL being run unnecessarily??? You've been told in every possible way to not run tests unnecessarily." and "What I care about is that it stop - to the point that when I ask in the future whether tests are being run unnecessarily that truthful answer must always be: NO."
>
> Tests run only through the record: one file by `pnpm -w once test/x.test.ts` in the package's folder, a package by `pnpm check <package>`, each once on the same code; a hook refuses the ways round it. **`main` is taken in once, before the first run of a list, and never in the middle of it:** if `main` moves meanwhile, the list finishes on its own base, and `ci` tries the join. No run "to be sure", none on `main` or beside it, none after a merge of `main` for code that didn't change. A failed test isn't run again before its cause is found. A reader reads. `BOB_ASKED_FOR` is set only for a run that Bob asked for in his own words.
>
> **Gather first, then run once.** Every last reading and every mend, beneath a package too, is gathered before its one run. A new test is read line by line against the code first; the older cases, in the package and in those above it, are searched for the behavior that the unit changes. New cases go into a small test file of their own, which runs first by `once`, after its type check (`tools/build-cache/README.md`). Before a joined branch runs, `git log --no-merges <joint>..origin/<branch>` is empty for every branch it is made of. `runs/worker.md` says it all at its head.
>
> **On Port #40's own account: the truthful answer was not yet no.** In the one landing's list of 25 packages **one test file ran that needn't have:** `withdrawn-paper` of `substrate/datasets`. [FILL: the final count, once the list and `ci` are through.] What was learned, here and in joint 40:
> 1. **Each made-up argument is held, field by field, against the op's own parser in `src`,** which refuses more than the type does. That file's trigger said `onlyWhere: null`, where the field has to be left out: copied from a default that no case had used, hidden from the type check by a helper that takes `args: unknown`, and missed by three readers. A default is copied only where a passing case uses it.
> 2. **A made-up id is well formed** for the reader of that id, and no made-up value is cast past its type.
> 3. **Before a list begins, every source file is read as Node reads it,** since Node refuses some TypeScript that the type check takes: `git ls-files 'packages/**/*.ts' | grep -v /test/ | node --no-warnings runs/parse.mjs`.
> 4. **The gate judges a package by its own code and the contracts beneath, not by the code beneath.** A file that failed by a fault beneath runs again, once that is mended, by `--again="<cause>"`.

**The exchange with an AI is being designed anew** (items [1307](rulings/1307.md) to [1317](rulings/1317.md), [1325](rulings/1325.md)). Until Arch says otherwise ([1313](rulings/1313.md); the limit is Arch's), nothing new is built or mended in `found/ai-gate`, `fleet/agent`, `fleet/ai-tester`, `slice/answer-check`, `slice/run-kinds`, `slice/assistant`, `dist/ai-*`, nor in what an AI is told or answers, wherever it stands. Notices there wait; of one that shows somebody what they may not see, tell Arch.

As of 31 December 2026, about 19:45 UTC, by Port #40 (`session_01RAN5en3V25993cSKvoeRtB`, depth 34), for **Port #41, depth 35**, which Port #40 starts itself (item [1137](rulings/1137.md)). **Arch** is Arch #38 (`session_01RAN5enBp51PUcpZwEeX536`), **Port B** is Port B #21 (`session_01RAN5emLqXA4pxo2NbwYpqX`), or whoever follows them: `list_sessions` shows it. **One page, replaced whole each time,** with no second "Now" section and no rule of process (488).

**Bob's word for the work,** typed to Port #30 on 29 December 2026, 02:27 UTC: "Under the guidelines provided in your last prompt, continue Civicsmith development, including the porting process and addressing the many notices that have built up since the last Port session ran." What it covers: item [1160](rulings/1160.md). Questions go into the viewer, and the work that doesn't hang on one goes on (item [1138](rulings/1138.md)).

**Everything needed is on GitHub:** the branches named here, and the notes on `claude/p40-scratch`: `runs/` below is its folder `scratch/p40/runs/`, `units/` is `scratch/p40/units/units/`. What happened, newest last: `runs/todo-p40.md` (hours UTC); where it is newer than this page it governs. Read each head again with `git ls-remote origin 'refs/heads/claude/*'`. **Landed since the last page:** joint 40 (1370), the new runner of tests (1374, item [1321](rulings/1321.md)), Port B's joint with item 1304 (1375).

## What is open, in the order in which it is done

The order is Bob's, item [1255](rulings/1255.md): read it whole, it governs. Within it, by Arch: what is falsely said of a government, and who may see what, goes first; no new feature before the walk. For each unit, `units/<folder>/` has `left.md` with its list of runs, `body.md`, the pull request's description, and `ids-final.txt`, the notices that it closes, for `merge26.sh`.

### 1. The one landing: `claude/br-provision-out`

**[FILL: pull request, merged when, at which commit; or where the list stands.]** It is Port #40's to land, and read to the end. It joins withdrawn provisions, what only a hidden paper tells of a law, letters, counsel packets, the five flaws that the first run of the whole program showed, and Port B's mends for the walk. `main` was taken in at `8af6850509`.

- **Its runs:** 25 packages, each once, by `runs/run-br-provision-out-run.mjs`. At 19:35 UTC every new test file had passed, and the whole checks had begun. [FILL: what is left of the list; how `ci` ended.]
- **Before it merges:** the line on `substrate/datasets` in its owed page (`countedThrough`, `freezeOccurrences` -> none: comments), and `canon merged --dry-run` once. [FILL: done?]
- **It closes** the 28 that are open of `units/br-provision-out/ids-final.txt` (`nc0vjnr8f` closed with 1375). `nzt3s5hmb` isn't among them and stays open for the case. [FILL: closed?]
- **It leaves a contract notice** on `slice/case-checks` (`isRuleToldOtherwise`): real work, met with the case (4, below).
- **Told when it merges:** Arch, and Port B, whose two landings wait for it. [FILL: done?]

### 2. The first internal walk, which Port #41 runs itself

`units/walk/plan.md`, read whole: seven groups of screens, A to G, all but the case; H, the AI's screens, waits for the design of the exchange, the AI's stand-in and item 1301. It runs on `claude/walk-here` (`27f7ca0710`, **never merged**), with made-up papers, no account and no AI, on one fixed commit, four groups side by side, each on a copy of its own (items [1322](rulings/1322.md), [1324](rulings/1324.md)). The order: **G, F, D, C** together; as each ends, the next of **A, E, B**. Reckoned: 2¼ to 2¾ hours, and ¾ hour of gathering. Bob was shown the order, and the flaws by group, on 31 December, 18:52 UTC.

**What must be true before it begins** (Arch, 31 December, 19:10 UTC):
- the one landing is on `main`;
- the seed is whole: its last lines have no `NOT IN THE SEED`;
- no open notice would be met on the screens of a group that begins; one that would holds up its group alone (1322). Port B's table sorts them by group: `scratch/port-b20/units/b20-flaws/table.md` on `claude/port-b20-scratch`. By it nothing is left for A to G once the one landing is in; look at what was raised since.

**The first steps:**
1. `runs/tree.sh walk-here`; in `/home/user/walk-here` merge `origin/main` in, once, and `pnpm install --frozen-lockfile`; type-check `here/`, as the plan's section 2 says. The walk stays on that commit, whatever lands meanwhile.
2. With one `HERE` for the whole walk: the release, the papers and the seed made anew (about 3½ minutes).
3. Read the seed's last lines, and look at the open notices of the groups' packages.
4. **Tell Arch at that moment that the walk begins, with the notices still open by group;** Arch tells Bob. Then start the walkers.

**No suite runs on that machine while the walk goes on:** suites run at Port B's. Correct the plan after the first group. Each finding is looked for on that day's `main` before it becomes a notice; one worker, who has walked nothing, gathers them (section 7). Arch gets `summary.md`, and tells Bob.

### 3. What Port B lands meanwhile, not ours to touch

- **`claude/sm-b20-lasting`** (`641165c886`): our item [1301](rulings/1301.md), a team's own lasting key, given to Port B to run and land. Keep off `claude/br-lasting-key` too. `ndaa5cdqj` stays open after it, on purpose.
- **`claude/sm-b20-kept`** (`661a494105`): what a hold kept goes for good once the hold has ended.

### 4. The case: one stack, one landing, after the walk

**`claude/br-case`** holds it all: 13 part C (a law's open words), 6c (item 1285), 15 (a timestamp held over an archive), item [1300](rulings/1300.md) (home addresses and phone numbers on a docket; `slice/docket-documents` is new), the one landing as of `8af6850509`, `claude/sm-b20-drafts`, and "what a hidden record tells". Types pass, package by package; **no test has run on what is the case's own.** Building and reading go on beside the walk; its one list runs after it.

**Its state:** joined at `73695fbcbd`; "what a hidden record tells" is built on it, all 12 steps, at `19061d4372`, but for one test (`stale-again`, which needs a prepared case over a money fact). `units/br-hidden-record/left.md` says exactly where it stands.

| Read to the end | Read by nobody but its writer |
|---|---|
| 13 C, 6c (`300f5d8401`), 15 (`8e21573acd`), 1300 (`edb4b3bf15`) | the join and its mend of the photo's words, `9d16cf8c41` (`units/br-case/join.md`) |
| | "what a hidden record tells": `7bf5e01ca8`, `2d1f37b5d9`, `b2198f5238`, `43d29c0550`, `7635888923`, `2210c75e54`, `4f19ada209`, `ad1651a18b`, `624f5ad663`, `19b03719cc`, `19061d4372` |

**What is left, in this order:**
1. The test `stale-again`; readers, somebody new each time, until a reading finds nothing that weighs: it decides what a case says of a government, and who learns of what. First for them: a hidden paper can still send owners to "look again" at a duty that then reads alike, since only the preparer's session can read it; that tells of it, a little.
2. **`nd7yzd3j9`** (`slice/renditions`, `ContainerCarried`: names of files and folders in an archive go with a case unasked): before a first case. Nobody has begun it.
3. What of `nd3fwv4gz` is ours: what a hold kept in `slice/case-drafts` and `slice/review-copies`, by the way of `claude/sm-b20-kept`. `nq8hwq8z2` (`slice/case-evidence`, `checkHomeDetails` keeps marked places as sent). And `n8tz6fynh` (`found/redaction`, Type 1 fonts: refused, nothing leaks).
4. `origin/main` in, once; types, `parse.mjs`, `canon package-keys`; then one list out of the `left.md` of `br-13c`, `br-6c`, `br-15`, `br-1300` and `br-hidden-record`, each package once, in the form of `runs/run-br-provision-out-run.mjs`.
5. One pull request, its text from their `body.md`, its notices from their `ids-final.txt`: 33 in all. `n018fy9zm` (`slice/case-checks`: another project's paper voids a prepared case) is among them, and **isn't left past a first case prepared by a real team** (Arch). The canon entry of `slice/docket-documents` is `ks0v6g`; `nfyh20jh5` closes with it.

Then the case is walked, by a plan of its own.

### 5. Then

1. **After the walk, before any real team's papers:** what is left of **1297**, `nj1rr41cy` (`substrate/obligations`: a list kept by hand of what must be seen to be told how a duty stood; the ways and their costs stand in the notice, the large design in `units/br-one-judge/design.md`), in one go with the kernel change for the installer's probe credential; and one shared judge of "what goes, what stays" in `kernel/work` (`units/br-joint-40/reading-5.md`).
2. **`n8qqnrppr`** (`found/passages`: a passage's place can hold any text): Port B's, step A next; before a real AI works for a team, and before a first case.
3. **The proposed determination** ([1125](rulings/1125.md), [1127](rulings/1127.md), [1158](rulings/1158.md)); **poor pages and tables read by AIs** ([1120](rulings/1120.md), [1122](rulings/1122.md)); Port B's rest of [like cases](../engineering/slices/port/owed/like-cases.md) and of [what a government is held to](../engineering/slices/port/owed/held-to.md) ([954](rulings/954.md)).
4. **Then** the trial installation and its walks, the full development release ([457](rulings/457.md)), real AIs ([459](rulings/459.md)).

## The open notices, counted

154 were open on 31 December, about 19:40 UTC, before the one landing:

| Group | Count | Where it goes |
|---|---|---|
| Closed by the one landing | 28 | 1 above |
| Closed by `claude/sm-b20-lasting` | 8 | Port B |
| With the case | 36 | 33 on `claude/br-case`; `nd7yzd3j9`, `n8tz6fynh`; `nswf8t7dg` (`slice/import-keeping`), which waits for `bcw5xd` |
| Held by the design of the exchange with an AI | 14 | Arch. Among them `ndv3ngsqk` (`ui/ai`), `ndcgpp9s7`, `nbbywq8as`, and two to be met before a first case is signed with a real AI, `n7dwgtf13` and `nbtmhyvq1` |
| New features, after the walk | 59 | 20 the proposed determination; 17 poor pages; 12 like cases; 10 held to |
| Else | 9 | Port B's: `n8qqnrppr`, `nvm8dm6fc`, `nm3f4yw4a`, `nd3fwv4gz` (in part). `nj1rr41cy` (5, above). `ndaa5cdqj`, open for Bedrock, Google Cloud and Foundry. `nn913fa1k`, a feature. `nef7ra074`, `ny8ssgn1b`: reports of a fault, before the general release |

Which stands where: `units/notices/sorted-39.md`, and Port B's table for the newer ones. [FILL: how many are open after the landing.]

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

**Open in the viewer** at 19:40 UTC on 31 December: `qp4ncvqsr` and `qh9h8tt1y`, both on the exchange with an AI, both Arch's. None of our work hangs on them; if he says yes to the first, ask Arch whether the limit of 1313 ends. To look: `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs questions`. That something waits for him is written only with his own words, and where he typed them (item 1160).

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
| **To take the runs over** | From `claude/p40-scratch`, never merged. (1) Under your own scratchpad `S`, put what stands in `scratch/p40/` into `S/p18`, but the contents of its `units/` straight into `S/p19`; so the units' notes stand in `S/p19/units/`. (2) In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, replace with `sed` `/tmp/claude-0/s/101465729753/scratchpad` by `S`, and `session_01RAN5en3V25993cSKvoeRtB` by your session's id. (3) In `runs/save.sh` change p40 and "Port #40" to your number, and in `runs/worker.md` "Port #40"; begin your own list, `todo-p41.md`. (4) Bring the first paragraph of `runs/later.md`, to which every worker is sent, up to the hour. (5) The runners `run-br-*.mjs` name worktrees under `/home/user/`: make each with `runs/tree.sh` first |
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
