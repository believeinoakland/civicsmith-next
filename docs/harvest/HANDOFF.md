# Civicsmith re-architecture: handoff

> **No test is run unnecessarily.** Bob, 29 December 2026, typed to Arch #30: "WHY are tests STILL being run unnecessarily??? You've been told in every possible way to not run tests unnecessarily." and "What I care about is that it stop - to the point that when I ask in the future whether tests are being run unnecessarily that truthful answer must always be: NO."
>
> Tests run only through the record: one file by `pnpm -w once test/x.test.ts` in the package's folder, a package by `pnpm check <package>`, each once on the same code; a hook refuses the ways round it. **`main` is taken in once, before the first run of a list, and never in the middle of it:** if `main` moves meanwhile, the list finishes on its own base, and `ci` tries the join. No run "to be sure", none on `main` or beside it, none after a merge of `main` for code that didn't change. A failed test isn't run again before its cause is found. A reader reads. `BOB_ASKED_FOR` is set only for a run that Bob asked for in his own words.
>
> **Gather first, then run once.** Every last reading and every mend, beneath a package too, is gathered before its one run. A new test is read line by line against the code first; the older cases, in the package and in those above it, are searched for the behavior that the unit changes. New cases go into a small test file of their own, which runs first by `once`, after its type check (`tools/build-cache/README.md`). Before a joined branch runs, `git log --no-merges <joint>..origin/<branch>` is empty for every branch it is made of. `runs/worker.md` says it all at its head.
>
> **On Port #42's own account the truthful answer was not yet no: three needn't have been:** two single test files, whose made-up data was wrong (a duty asked of in a window without its day; a made-up paper without a sentence), and one suite, `edge/words`, for an avoided word that no reader saw. What was learned:
> 1. **Before a branch is opened, its words are held against the lists of `say.test.ts`** by `node --no-warnings runs/words-all.mjs <worktree>`, which names every barred word at once.
> 2. **Which suites a change makes due is known without a run:** `node runs/due.mjs <worktree> <out.json>` writes what each package's suite rests on beneath it. Compare two worktrees, and spare what is due for no changed behavior. Branches whose suites are the same land as one.
> 3. **Where an op newly refuses somebody, or answers otherwise, every call of it in every case file is held against who calls it,** helpers among them. Each made-up argument is held, field by field, against the op's own parser in `src`, and each made-up paper against what the real reader makes of it.
> 4. **`once` comes last:** a file that ran before its package changed again, or before `main` was taken in, runs twice.
> 5. **Before a list begins, every source file is read as Node reads it:** `git ls-files 'packages/**/*.ts' | grep -v /test/ | node --no-warnings runs/parse.mjs`.
> 6. **A push cuts a running `ci` off:** the passes of a share that hasn't ended are lost. Wait for the last share, then push the mend.

**The exchange with an AI is being designed anew** (items [1307](rulings/1307.md) to [1317](rulings/1317.md), [1325](rulings/1325.md)). Until Arch says otherwise ([1313](rulings/1313.md); the limit is Arch's), nothing new is built or mended in `found/ai-gate`, `fleet/agent`, `fleet/ai-tester`, `slice/answer-check`, `slice/run-kinds`, `slice/assistant`, `dist/ai-*`, nor in what an AI is told or answers, wherever it stands. Notices there wait; of one that shows somebody what they may not see, tell Arch.

As of 1 January 2027, about 01:20 UTC, by Port #42 (`session_01RAN5ekF5xozhH8J6vGDZy6`, depth 36), for **Port #43, depth 37**, which Port #42 starts itself (item [1137](rulings/1137.md)). **Arch** is Arch #40 (`session_01RAN5ep4YZvBqXU8VbNax33`), **Port B** is Port B #23 (`session_01RAN5eohbz3byCSZxv8Ghri`), or whoever follows them: `list_sessions` shows it. **One page, replaced whole each time,** with no second "Now" section and no rule of process (488).

**Bob's word for the work,** typed to Port #30 on 29 December 2026, 02:27 UTC: "Under the guidelines provided in your last prompt, continue Civicsmith development, including the porting process and addressing the many notices that have built up since the last Port session ran." What it covers: item [1160](rulings/1160.md). Questions go into the viewer, and the work that doesn't hang on one goes on (item [1138](rulings/1138.md)).

**Everything needed is on GitHub:** the branches named here, and the notes on `claude/p42-scratch`: `runs/` below is its folder `scratch/p42/runs/`, `units/` is `scratch/p42/units/units/`. What happened, newest last: `runs/todo-p42.md` (its hours before 00:44 UTC run some ten minutes ahead); where it is newer than this page it governs. Read each head again with `git ls-remote origin 'refs/heads/claude/*'`. **Landed since the last page:** the first walk's gravest mends ([1421](https://github.com/believeinoakland/civicsmith-next/pull/1421), item 1358).

## What is open, in the order in which it is done

The order is Bob's, item [1255](rulings/1255.md), and Arch's within it. For each unit, `units/<folder>/` has `left.md` with its list of runs, `body.md`, the pull request's description, and `ids-final.txt`, the notices that it closes, for `merge26.sh`. **Everything below is built; nearly all is read to its end. What is left is landing it.**

### 1. Port B lands first

`ci` has 1418 (`claude/sm-b22-replies`); then, by itself, "money" (`claude/sm-b22-money`) in one landing with `claude/sm-b23-reads`. Port B #23 writes when both are on `main`. Nothing with code of ours merges before.

### 2. The joint of the screens: `claude/br-rest-joint`

It has "money" merged in already (`923a8e56ef`); drawing who holds an office, with a begin and no stated end, on the two office pages (row 9) was being built. As this page was written its last worker was ending: where it stopped stands in `left.md`, and at the end of `runs/todo-p42.md`.
It holds `ui/matter`, `ui/projects`, `ui/assets`, `ui/settings`, `ui/entry` ("not known" is no longer told as "no": `units/br-not-known/design.md`), item 1365 (who is no administrator any more is told so), one line of a PDF's page that can be marked, scans too (`units/br-line-of-page/`), redacted copies with Type 1 fonts, the rest of `ui/find` and `ui/intake`, and `nv8avwk1t`. 39 suites were due against `main` with 1421 (`units/br-rest-joint/left.md`).

**Left:** once Port B's two are in: `origin/main` in, once; types, `parse.mjs`, `words-all.mjs`, key lists, `canon merged --dry-run`; the new test files by `once`, in the order of `left.md`; the pull request, whose suites `ci` runs in four shares (1421 took 40 minutes); `merge26.sh`. Then tell Port B, Arch.

### 3. The case and the holds, one landing: `claude/br-case-holds`

Their suites are nearly the same (some 70 each), so they land as one; Arch agreed, if the walk's mends of weight 1 and 2 are on `main` before.
- **`claude/br-case`** (`3e3dfae452`): the whole case, read six times, to the end, with item [1348](rulings/1348.md) (an office's certificate), and every flaw that was to be met before a first case. It holds `claude/br-rest-joint` as of `979a269afe`. Pages: `units/br-case/`.
- **`claude/br-hold-2`:** item [1349](rulings/1349.md), a litigation hold goes by the subject of its dispute, landings 1, 2 and most of 3. The one place that answers is `kernel/store` (`units/br-hold-subject/design.md`, third edition, read blind twice). Every op that removes something is judged in `units/br-hold-2/reading-2.md`.
- **The joint** `claude/br-case-holds` stood at the case's head: six commits of `br-hold-2` (`c10b713de3` to `321c4dbab1`) were being read by somebody new, three items by which landing 4 will read the locked copies were being put into `kernel/store`, and then come the join and landing 3's last two packages (`slice/determinations`, `slice/docket-inbox`). As this page was written its last worker was ending: where it stopped stands in `left.md`, and at the end of `runs/todo-p42.md`.

**Left:** what `units/br-case-holds/left.md` says; `claude/br-rest-joint` or `main` in, once 2 has landed; `units/br-case/move-words.py`, which spares three suites; `ns5kmjtr4` (`ui/case`: four buttons name their acts by `opens`, possible once 1418 is on `main`); the new files by `once` (89 for the case alone); the pull request. With it go the texts for Arch, `for-arch.md`: 5qbxm3's title and 9vk4q9 still say that such a removal is refused. **Then the case is walked,** by a plan of its own, which isn't written yet.

**Of weight 1 and 2 of the walk were open at 01:17 UTC:** Port B's seven in 1418 and six in "money"; its second round of `ui/subjects` (`nk3s8n7w6`, `nq1n75gbs`, `nja34w65s`, `njtpakgw0`, `nwwdqtp4f`); ours `nrsnf3mcc` alone. Arch was asked whether the case waits for that second round.

### 4. Undoing what was joined by mistake: `claude/br-undo`

Being read blind and built. As this page was written its last worker was ending: where it stopped stands in `left.md`, and at the end of `runs/todo-p42.md`.

By `units/br-undo/design.md`: two events joined by mistake are parted, a participant who took no part and a proceeding entered twice are withdrawn (`nrsnf3mcc`, `ntzdaa84m`, `nk57g0z00`). It stands on `claude/sm-b23-reads`. Joining may not be offered on a screen before it is on `main`; what `ui/subjects` draws is Port B's (section 8 there).

### 5. Landing 4 of the holds (items 1363 and 1366, Bob)

Two members together take the locked copies out for a lawyer; a complete copy of a team carries them sealed. **Nothing is built before Arch has answered:** the first drawing came to some 2,850 lines, where Bob had been told some 500, so Arch asked for one of some 800 and no new package, and tells Bob the true size if it can't be had. The smaller drawing was being made. As this page was written its last worker was ending: where it stopped stands in `left.md`, and at the end of `runs/todo-p42.md`. All points settled: `units/br-hold-subject/landing-4.md`. To be seen by hand before building: whether each browser lets a page opened from a disk decrypt. It is needed before a team's first real hold, not before.

### 6. After that

1. **The notices:** `units/br-sort-42/sorted.md` has each flaw that was open on 1 January with whose it is; of the free ones none of weight 1 or 2 is left but `nj1rr41cy`. `ndv3ngsqk` (words in `ui/ai`) waits for a word of Arch's.
2. **Before any real team's papers:** what is left of **1297**, `nj1rr41cy` with `nxcq6f9rx` (`units/br-one-judge/design.md`), with the kernel change for the installer's probe credential. Its design wants a measurement, which is put to Bob first. `n8qqnrppr` wants a paper.
3. **The acts that no screen asks for** (`units/walk/later.md`): a list that Bob sees before the trial installation; and what is still to be walked, a day later and after the mends.
4. **The proposed determination** ([1125](rulings/1125.md), [1127](rulings/1127.md), [1158](rulings/1158.md)); **poor pages and tables read by AIs** ([1120](rulings/1120.md), [1122](rulings/1122.md)); Port B's rest of [like cases](../engineering/slices/port/owed/like-cases.md) and of [what a government is held to](../engineering/slices/port/owed/held-to.md) ([954](rulings/954.md)).
5. **Then** the trial installation and its walks, the full development release ([457](rulings/457.md)), real AIs ([459](rulings/459.md)).

**Port B's now:** `ui/subjects` (second round), `ui/wizards` and `ui/shell` (the guides, item 1354), `found/ai-jobs`, "unfound" (a date whose day isn't in its passage: `slice/action-dates`, `slice/plans`, and by our leave one file each of `ui/action` and `ui/matter`). Landings 1 and 2 of the holds change a few lines in `slice/assistant` (Arch allows it), `ui/action` and `ui/shell`: it knows.

## The open notices, counted

325 were open when this was written. Of the flaws, 13 closed with 1421, some 27 close with the joint of the screens, and 51 notices with the case; 101 notices of a changed requirement wait for item 1349 alone and close with the holds.

## The installer, and a real install

It is built (item [1279](rulings/1279.md)), against stand-ins alone. **Owed before a real install:**
- the two credentials by which it asks a copy which release it runs ([`OWED.md`](../engineering/slices/port/OWED.md), "The probe's credential"); until then it refuses to begin, and says so;
- a gateway's three other settings ([`br-installer.md`](../engineering/slices/port/owed/br-installer.md));
- **the ids of two permission groups at Cloudflare,** for AI gateways and for the secrets store: the one look that Bob allowed was refused (item [1320](rulings/1320.md)) and isn't tried another way. They are filled in at the trial installation; until then the button of item 1301 opens Cloudflare's page with nothing chosen, and the words beside it name both rights (`units/br-lasting-key/design.md`, §10);
- what only a real account shows (`units/br-installer/left.md`, `dist.md`); the memory it needs at a real size, a measurement proposed to Bob first (447). Small: `units/br-installer/READ-8.md`, b.

## Holds on publishing

**One stands: item 1300 holds up publishing a first case,** until the case lands. Item 1304 is met (1375). Asked before a first case too: `nj1rr41cy` and `n8qqnrppr`. **And before a team's first real litigation hold:** landing 4 (item 1363).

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

**Open in the viewer:** nothing of ours. He answered `qdgzh260m`, `q5eq7zzhp` and `qbe513xyn` on 1 January (items 1363, 1366, 1365). To look: `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs questions`. That something waits for him is written only with his own words, and where he typed them (item 1160).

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
| **To take the runs over** | From `claude/p42-scratch`, never merged. (1) Under your own scratchpad `S`, put what stands in `scratch/p42/` into `S/p18`, but the contents of its `units/` straight into `S/p19`; so the units' notes stand in `S/p19/units/`. (2) In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, replace with `sed` `/tmp/claude-0/s/152970904694/scratchpad` by `S`, and `session_01RAN5ekF5xozhH8J6vGDZy6` by your session's id. (3) In `runs/save.sh` change p42 and "Port #42" to your number, and in `runs/worker.md` "Port #42"; begin your own list, `todo-p43.md`. (4) Bring the first paragraph of `runs/later.md`, to which every worker is sent, up to the hour. (5) The runners `run-br-*.mjs` name worktrees under `/home/user/`: make each with `runs/tree.sh` first |
| How a worker is started | With the Agent tool. Its prompt names `runs/worker.md` first, which binds every worker, then the unit, the worktree, the branch, what to read, what it closes, and what to return |
| The units' notes | `units/walk/` for the walk, `units/br-*/` for the rebuild, `units/notices/` for the notices (`units/br-sort-42/sorted.md` first). |
| `runs/go.sh <unit>`, with `runs/run-<unit>-run.mjs` | Begins a unit's list, and lets it go on after a mend: what passed isn't run again. After a failure nothing more begins. `pnpm check` waits its turn by itself (1374), so `runs/pnpm-limit-p24.sh` is no longer used. `plan` as the runner's argument prints the order and runs nothing |
| `runs/watch.sh <unit>` | New: ends when that list has ended or stopped, and prints how. Start it in the background |
| `runs/save.sh`, `runs/saveloop.sh`, `runs/push.sh` | `save.sh` pushes the scratch to your branch, of `units/` the `.md` files and little else. `saveloop.sh` runs it every 20 minutes, and `push.sh` with it: start it with `setsid`, again after each restart of the container. `push.sh` pushes your branches' commits that GitHub lacks, but none with an open pull request |
| `runs/merge26.sh <pr> [<ids>]` | Merges by the rule of item 1005, and closes the notices named. Run it in the background; it ends with `MERGED`, `CONFLICT`, `CLOSED` or `CI FAILED`. Of a merge that the permission check refuses, tell Arch |
| `runs/after.sh <pr waited for> <pr> [<ids>]` | Waits until the first is merged, then runs `merge26.sh` for the second |
| `runs/words-all.mjs <worktree>`, `runs/due.mjs <worktree> <out.json>` | New: every barred word at once; what each package's suite rests on |
| `runs/cifail.sh <pr>`; `runs/tree.sh <branch without claude/>` | What failed in `ci`; makes a worktree at `/home/user/<name>`, with its packages |
| Bob's private pages | Arch's to make and update: [`port-state-notes.md`](port-state-notes.md) |
| Arch, the discussion session | It numbers decisions, folds, and orders the merges: ask it for a number for each merge with code, and send one line at each merge with the entries to fold and the count of avoidable test runs. [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md) says who hands over to whom |
