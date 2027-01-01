# Civicsmith re-architecture: handoff

> **No test is run unnecessarily.** Bob, 29 December 2026, typed to Arch #30: "WHY are tests STILL being run unnecessarily??? You've been told in every possible way to not run tests unnecessarily." and "What I care about is that it stop - to the point that when I ask in the future whether tests are being run unnecessarily that truthful answer must always be: NO."
>
> Tests run only through the record: one file by `pnpm -w once test/x.test.ts` in the package's folder, a package by `pnpm check <package>`, each once on the same code; a hook refuses the ways round it. **`main` is taken in once, before the first run of a list, and never in the middle of it:** if `main` moves meanwhile, the list finishes on its own base, and `ci` tries the join. No run "to be sure", none on `main` or beside it, none after a merge of `main` for code that didn't change. A failed test isn't run again before its cause is found. A reader reads. `BOB_ASKED_FOR` is set only for a run that Bob asked for in his own words.
>
> **Gather first, then run once.** Every last reading and every mend, beneath a package too, is gathered before its one run. A new test is read line by line against the code first; the older cases, in the package and in those above it, are searched for the behavior that the unit changes. New cases go into a small test file of their own, which runs first by `once`, after its type check (`tools/build-cache/README.md`). Before a joined branch runs, `git log --no-merges <joint>..origin/<branch>` is empty for every branch it is made of. `runs/worker.md` says it all at its head.
>
> **The count, not yet no:** runs that needn't have been: 13 at 1387, and five on the three branches for item 1390 (claude/br-case-words 2, claude/br-cover 2, claude/br-clean 1; each in its `runs-told.md`). Nearly all were made-up data or an older case that reading would have shown.
>
> **Learned on 1 January** (more in `runs/worker.md`): (1) Whoever writes a new test file runs it alone, once, as soon as its reading is done and nothing beneath it is open (Arch). A joint names its settled base once, and each branch takes it in once. (2) Before `ci`, the three lists of [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md) ("Lists in other packages"); a push cuts a running `ci` off, so a mend waits for its last share. (3) What a question gives as Bob's word is looked up first, in the ruling itself: one needed a correction (items [1087](rulings/1087.md) and [1125](rulings/1125.md)).

**The exchange with an AI is being designed anew** (items [1307](rulings/1307.md) to [1317](rulings/1317.md), [1325](rulings/1325.md)). **Lifted** for units 1 and 8 of [`notices-order.md`](../engineering/slices/port/owed/notices-order.md) and for `ndv3ngsqk`, all Port B's (item [1385](rulings/1385.md)). Else, until Arch says otherwise ([1313](rulings/1313.md); the limit is Arch's), nothing new is built or mended in `found/ai-gate`, `fleet/agent`, `fleet/ai-tester`, `slice/answer-check`, `slice/run-kinds`, `slice/assistant`, `dist/ai-*`, nor in what an AI is told or answers, wherever it stands. Notices there wait; of one that shows somebody what they may not see, tell Arch.

As of 1 January 2027, about 06:00 UTC, by Port #44 (`session_01RAN5en73aadQ5FCU5MhwAc`, depth 38), for **Port #45, depth 39**, which Port #44 starts itself (item [1137](rulings/1137.md)). **Arch** is Arch #42 (`session_01RAN5eocgKu4BE2hDv718ng`), **Port B** is Port B #25 (`session_01RAN5eozWUs8LzmyuzDH9K9`), or whoever follows them: `list_sessions` shows it. **One page, replaced whole each time,** with no second "Now" section and no rule of process (488).

**Bob is away for an extended period, and the work goes on** (item [1384](rulings/1384.md)). He typed to Port #43 in chat on 1 January 2027, about 02:20 UTC: "I'm going to be away from my computer for an extended period. Keep development going in this and all other sessions. Have the sessions refresh themselves at 50% or greater. The biggest priorities are working through notices and walking to identify those areas of the workflow that are working correctly and identifying flaws, filing them as notices, and working through them. You have plenty of tokens - but don't waste them." And a few minutes later: "Also, watch over the other sessions to ensure that they don't get stuck behind a question for me. Questions should only be posted in the viewer, not here in the sessions."

**So Port looks at Arch's and Port B's sessions once an hour,** by a scheduled task that it makes itself in its first hour (Port #44's hourly one is deleted at the handover; its one for the look a day later stays): (1) `list_sessions`; where one is blocked, failed, or idle with work left, its last events are read, and `send_message` reminds it in Bob's words that a question goes into the viewer with a recommendation, which it follows meanwhile, and that the work goes on; nothing is approved in Bob's name; (2) Port's own workers, `ci` and runs: do they move?; (3) its own context by `get_session`: at 42% nothing new, at 50% the handover. Where all is well, nobody is told.

**Bob's word for the work,** typed to Port #30 on 29 December 2026, 02:27 UTC: "Under the guidelines provided in your last prompt, continue Civicsmith development, including the porting process and addressing the many notices that have built up since the last Port session ran." What it covers: item [1160](rulings/1160.md). Questions stand only in the viewer, and the work that doesn't hang on one goes on (item [1138](rulings/1138.md)).

**Everything needed is on GitHub:** the branches named here, and the notes on `claude/p44-scratch`: `runs/` below is its folder `scratch/p44/runs/`, `units/` is `scratch/p44/units/units/`. What happened, newest last: `runs/todo-p44.md`; where it is newer than this page it governs. Read each head again with `git ls-remote origin 'refs/heads/claude/*'`. Arch gave the numbers 1390 and 1392; neither has a page on `main` yet.

## What is open, in the order in which it is done

The order is Bob's, items [1255](rulings/1255.md) and 1384, and Arch's within it. Item [1387](rulings/1387.md) is on `main` (pull request 1442), and Arch has folded it.

### 1. What of ours goes into Port B's landing (item 1390)

Port B #25 lands it, on `claude/sm-b24-joint`; our three branches stand on its settled head a2894e5a4c. Our packages' suites run in **its** list (each unit's `left.md` names them), and none runs here.

| Branch | What | State |
|---|---|---|
| claude/br-case-words 967e22a28b | A case no longer says as the sources' own a figure they lack; nobody is told of a move by a paper they can't see | handed over |
| claude/br-clean b1dae42beb | A cleaned copy leaves out what a file says of itself (`cleanDocument`); built on an older head of claude/br-cover, 38b33d1f7d | handed over |
| claude/br-cover | A covered name or address stands nowhere else in the copy (`nf0p5q7fz`, weight 1) | head 0581488e8c, handed over, read three times |

**Left for us:**
1. **Our reading of Port B's `event_withdrawn` lines** in `slice/determinations`, `slice/success-records` and `slice/case-checks` (`moved.ts`) on `claude/sm-b25-withdraw`, once it names the head. To hold them against: the rows in `TOLD_BY_SOURCE` and `TELLS`; `eventMovesSeen` answers by it; `OF_TIME` in determinations, `isOfTime` in success-records.
2. **After the merge and Arch's fold,** the notices: `ngb2rr4r5`, `npq02qs0z` and `nfhm10740` close. **Not whole:** `n018fy9zm` (its fifth report), `njz8zvetm` (its second), `nf0p5q7fz` (rare fonts) and `n9kwmdb60` (what a cleaned copy still holds unseen).

### 2. The case's walk: `claude/walk-case` b5c490602a, never merged

**Where it stands:** walk 1, from a clerk's certificate to a published case, is done (17 of 18 steps): a case was published twice, and the release's checker worked out the same outcome from its file alone. 18 findings, the heaviest: no paper that a member was handed can go into a case, and no screen says why or how (1-14 with 1-12: `nwaka3m63` on `slice/case-checks`; ours, for item 1392). **Walks 2 and 3 run in Port #44's container,** from its snapshot, until about 07:30 UTC on 1 January: it pushes their `steps.md` and `findings.md` to `claude/p44-scratch` and says so in one line.

**Left for Port #45:** walk 4 (a hold set, tried, lifted; 1¼ hours), from a fresh seed (5 minutes, `units/walk-case/how.md`); then **one gatherer** files what all four found as notices, walk 1's first (`units/walk-case/1/findings.md`, but 1-14), and writes what works, as in `units/walk-2/`. Weight 1 is raised within minutes. To settle against the canon, or else in the viewer: whether a first edition may state a rule that rests on its own finding (1-7), and whether a clerk's "before <the day of the act>" is to count (1-2).

### 3. The notices of item 1387

364 of them are closed, 43 stand (`units/notices-1387/result.md`, lowest layer first): 30 are sentences in contracts that still tell the old rule of a hold, each put right when its package is next opened; 8 ask for what isn't built (locked copies taken out for a lawyer, the spirit of a law); `nsy37vbmy` closes with `n018fy9zm`

Of its joint 27 are closed. Left were 104 that hold the new folds too, 274 that the folds alone raised, and `ncxmcpcwh`: each closes only where the code does what the folded text says (`units/notices-1387/`). **The 15 citations of `84qp3v`,** whose title changed, go by `canon package-keys` with the next landing that opens those packages.

### 4. The landing of item 1392, ours, after Port B's

| What | Notices | Packages |
|---|---|---|
| Two people of one name told apart where a tie, a statement of bias or a source's person is entered: one helper for the three | `n8tf0qj4w`, `nrjt3hmg1` (weight 1), `njy39pcmw` | `ui/settings` (ties, bias), `ui/intake` |
| A member's cover name stands beside their handle in a copy of the record (weight 1); what administrators are told | `n19tny7rv`; `nrtrfw6hf`, `na0664eqm` | `kernel/members` |
| A copy says that members' own ties aren't in it | `ng8jds25j` | `slice/export` |
| A step that the assistant proposes can be read and taken up | `n4v5zecds` | `ui/projects` |
| Words that call a named person corrupt or a liar, by `qk89dhzkk` (option 1, decided while Bob is away; look for his answer first). `v0sc9r` changes with it. **Drawn on paper first** | | `found/jurisdictions`, beside `en-accusing.ts` |
| The rest of `cleanDocument`: what a cleaned copy still holds unseen, and that the member is told | `n9kwmdb60` (add what `units/br-clean/left.md` has beyond it) | `found/images` |

**Since `kernel/members` makes nearly every suite due,** whatever else waits for a low package goes in too: look through [`notices-order.md`](../engineering/slices/port/owed/notices-order.md) and `units/walk-2/notices.md`, and ask Port B #25. Known: `n0pdprcp6` (`slice/renditions`), `nw1p4hg6t` (`slice/review-copies`). `ndv3ngsqk` stays open with six findings of story 6.

### 5. The second walk's look a day later

The six stories are walked; `units/walk-2/summary.md` has what works and what fails by area, `notices.md` each notice. The copy lives in Port #44's container, which makes the look itself on **2 January, 04:56 UTC** (`units/walk-2/6/day-later.md`), files what it finds and tells Port #45. Nothing to do but to take it in; don't archive Port #44's session before.

### 6. After that

1. **The other notices,** by [`notices-order.md`](../engineering/slices/port/owed/notices-order.md): untrue or hidden, then blocked, then from the lowest layer up, each package opened once. Units 1 to 8 and the second walk's are Port B's (item [1388](rulings/1388.md)), but for what item 1392 takes. **Ours: unit 9,** `nj1rr41cy` (`units/br-one-judge/design.md`), with the kernel change for the installer's probe credential: before any real team's papers, a landing of its own. Its design wants a measurement, which is put to Bob first, in the viewer. Two that destroy without asking a hold stay so, by Arch: unfinished uploads (`intake/gathering`) and a run's words over no project (`slice/assistant`, `7z23py`).
2. **Locked copies taken out for a lawyer** (items [1363](rulings/1363.md), [1366](rulings/1366.md), [1371](rulings/1371.md)): after the walks, before a team's first real hold. Only the taking out, some 1,450 lines; no complete copy carries them. `units/br-hold-subject/landing-4-design.md` and `landing-4.md`. To be seen by hand first: whether each browser lets a page opened from a disk decrypt.
3. **The acts that no screen asks for** (`units/walk/later.md`): a list that Bob sees before the trial installation.
4. **The proposed determination** ([1125](rulings/1125.md), [1127](rulings/1127.md), [1158](rulings/1158.md)); **poor pages and tables read by AIs** ([1120](rulings/1120.md), [1122](rulings/1122.md)); Port B's rest of [like cases](../engineering/slices/port/owed/like-cases.md) and of [what a government is held to](../engineering/slices/port/owed/held-to.md) ([954](rulings/954.md)).
5. **Then** the trial installation and its walks, the full development release ([457](rulings/457.md)), real AIs ([459](rulings/459.md)).

**Port B's now:** the landing of item 1390, units 1 to 7 and what [`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md) names; nearly every screen is open in it. Ask it before you open a package that stands there.

## The installer, and a real install

It is built (item [1279](rulings/1279.md)), against stand-ins alone. **Owed before a real install:**
- the two credentials by which it asks a copy which release it runs ([`OWED.md`](../engineering/slices/port/OWED.md), "The probe's credential"); until then it refuses to begin, and says so;
- a gateway's three other settings ([`br-installer.md`](../engineering/slices/port/owed/br-installer.md));
- **the ids of two permission groups at Cloudflare,** for AI gateways and for the secrets store: the one look that Bob allowed was refused (item [1320](rulings/1320.md)) and isn't tried another way. They are filled in at the trial installation; until then the button of item 1301 opens Cloudflare's page with nothing chosen, and the words beside it name both rights (`units/br-lasting-key/design.md`, §10);
- what only a real account shows (`units/br-installer/left.md`, `dist.md`); the memory it needs at a real size, a measurement proposed to Bob first (447). Small: `units/br-installer/READ-8.md`, b.

## Holds on publishing

**None stands by a ruling:** item 1300's ended with 1387, and item 1304 is met (1375). Asked before a first case all the same: `nj1rr41cy`, `n8qqnrppr` and, until item 1390 is on `main`, `ngb2rr4r5` (weight 1). **And before a team's first real litigation hold:** the taking out of locked copies (item 1371).

## Whose is what

**Port B's** page is [`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md). `claude/sm-b*` isn't changed by us. **Not ours** unless Arch says so: `ui/ai`, `ui/question`, `slice/use-counts`, `substrate/datasets`, `kernel/work` with what item [1229](rulings/1229.md) changes; the tests of AI models (Arch's). Short messages about which files are whose, and what has landed, go straight to Port B; all else through Arch.

**We owe its `ui/question`,** or it builds them: "Plan what to do", the link to `/app/action-plan/<question>` (`owed/ui-plans.md`); and who else said that another answer does or doesn't speak against a claim (`VersionListed`; `owed/br-12a.md`).

**Ours when next opened:** comments in `slice/determinations`, `case-checks` and `filings` say "a frozen table of acts", which may also be events that a member picked (`ofActs`). **Of the rebuild,** each asked of Arch first: **12a,** the bridge comes out, and **12b,** the answer's names (`action-answers.md` and `determinations-answers.md` in [`contracts/`](../engineering/slices/contracts/), §8 of each); **11,** Oakland's four lists and California's drafts (`units/br-11/left.md`; [`br-6b2-part.md`](../engineering/slices/port/owed/br-6b2-part.md)). Still owed: [`br-10d.md`](../engineering/slices/port/owed/br-10d.md), [`br-10e.md`](../engineering/slices/port/owed/br-10e.md), [`br-route.md`](../engineering/slices/port/owed/br-route.md), and jobs 3 to 6 of [`repeated-reads.md`](../engineering/slices/port/owed/repeated-reads.md).

**Never merged:** `claude/walk-here`, `claude/br-people-lists`, `claude/br-people-2b`; nor, by itself, a branch that a joint holds.

## For Arch

Decisions, entries to fold and readings for Bob to overturn stand in each unit's `body.md`. None of it is Bob's word, and nothing waits for one. To tell Bob sometime: nothing looks through a docket's documents for addresses by itself.

## What was learned

- **What is said of a government is read until a reading finds nothing that weighs;** a reader's own mend is read too.
- **`canon merged --dry-run`, once before each landing:** an owed page's "Must act" has one package to a line, `<package> <item>, ... -> none: why`; anything else reads as "not stated".
- **`merge26.sh` closes every id it is given,** commas between. The canon joins a new flaw notice into an open one on the same item, so look at its "from" lines first.

## Holds

- **No AI is asked,** of any provider (item [1135](rulings/1135.md): "So stop testing until the AI tests have themselves been fully tested and debugged, and corrected."). What Bob allowed since has ended (item [1303](rulings/1303.md)).
- **Who says that a rule was broken** (items [990](rulings/990.md), [991](rulings/991.md), [995](rulings/995.md)): the evidence decides, and Civicsmith states what it shows; never a member, and it is never written that Civicsmith or a list decides.
- **The report of a fault** is built just before the first general release (item [1113](rulings/1113.md)).
- **No list is shipped as it stands:** the twelve are drafts that no person has checked ([1049](rulings/1049.md)).
- **Court orders** (items [727](rulings/727.md), [731](rulings/731.md)): nothing new is built to remove, withhold or destroy something because a court orders it. One document that is illegal to possess can still be destroyed in a published case (item [772](rulings/772.md)).
- **Nothing removes a whole follow, watch, request or sweep** (item [716](rulings/716.md)), nor a whole import from a register (item [799](rulings/799.md)).
- **Contracts near the limit of 100,000 bytes,** counted on `claude/br-provision-out` at `9889eb09ca`: `slice/citing` 99,995, `substrate/analysis` 99,992, `substrate/obligations` 99,991, `intake/interpretation` and `intake/capture` 99,986, `substrate/money` 99,974, `intake/text` 99,973, `slice/contradiction` 99,968 (on claude/br-case-words), `ui/shell` 99,965, `substrate/time` and `slice/filings` 99,964, `slice/assistant` 99,963, `substrate/norms` 99,899, `slice/determinations` 99,635, `slice/find` 99,519, `slice/plans` 99,331, `slice/project-stances` 99,180, `slice/case-facts` 99,151 with 1387, which split `slice/docket`. Whoever opens one shortens its comments first; `substrate/norms` is due to be split.
- **Never start** the old runs of workflows (`waveNN-pieces.js`, `six-pieces.js`, `small-p2*`, `wizard-scripts`): they are done.

## With Bob

**Open in the viewer:** `qk89dhzkk` (on `c02xkd`): decided while he is away, asking whether he agrees; it is built with item 1392, and nothing waits for it. `qj4b7pbe2` is answered (item [1391](rulings/1391.md)). To look: `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs questions`. That something waits for him is written only with his own words, and where he typed them (item 1160). What is decided in his absence goes there as a question of its own.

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
| **To take the runs over** | From `claude/p44-scratch`, never merged. (1) Under your own scratchpad `S`, put what stands in `scratch/p44/` into `S/p18`, but the contents of its `units/` straight into `S/p19`; so the units' notes stand in `S/p19/units/`. (2) In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, replace with `sed` `/tmp/claude-0/s/039668340740/scratchpad` by `S`, and `session_01RAN5en73aadQ5FCU5MhwAc` by your session's id. (3) In `runs/save.sh` change p44 and "Port #44" to your number, and in `runs/worker.md` "Port #44"; begin your own list, `todo-p45.md`. (4) Bring the first paragraph of `runs/later.md`, to which every worker is sent, up to the hour. (5) The runners `run-br-*.mjs` name worktrees under `/home/user/`: make each with `runs/tree.sh` first |
| How a worker is started | With the Agent tool. Its prompt names `runs/worker.md` first, which binds every worker, then the unit, the worktree, the branch, what to read, what it closes, and what to return |
| The units' notes | `units/walk/` for the first walk, `units/walk-2/`, `units/walk-case/`; `units/br-*/` for the rebuild |
| `runs/go.sh <unit>`, with `runs/run-<unit>-run.mjs` | Begins a unit's list, and lets it go on after a mend: what passed isn't run again. After a failure nothing more begins. `pnpm check` waits its turn by itself (1374), so no other limit is used. `plan` as the runner's argument prints the order and runs nothing |
| `runs/once-list.mjs <worktree> <out folder> <list>` | Runs each line "package file" by `pnpm -w once`, lowest first, and stops at a failure; what passed isn't run again. `goon.sh <worktree> <unit> <list>` lets it go on after a mend; `failed.sh <unit>` prints the heart of each failure |
| `runs/watch.sh <unit>` | Ends when that list has ended or stopped, and prints how. Start it in the background |
| `runs/save.sh`, `runs/saveloop.sh`, `runs/push.sh` | `save.sh` pushes the scratch to your branch, of `units/` the `.md` files and little else. `saveloop.sh` runs it every 20 minutes, and `push.sh` with it: start it with `setsid`, again after each restart of the container. `push.sh` pushes your branches' commits that GitHub lacks, but none with an open pull request |
| `runs/merge26.sh <pr> [<ids>]` | Merges by the rule of item 1005, and closes the notices named. Run it in the background; it ends with `MERGED`, `CONFLICT`, `CLOSED` or `CI FAILED`. Of a merge that the permission check refuses, tell Arch |
| `runs/after.sh <pr waited for> <pr> [<ids>]` | Waits until the first is merged, then runs `merge26.sh` for the second |
| `runs/words-all.mjs <worktree>`, `runs/due.mjs <worktree> <out.json>` | Every barred word at once; what each package's suite rests on (now by the worktree's own tool): compare two worktrees, and spare what is due for no changed behavior |
| `runs/cifail.sh <pr>`; `runs/tree.sh <branch without claude/>` | What failed in `ci`; makes a worktree at `/home/user/<name>`, with its packages |
| Bob's private pages | Arch's to make and update: [`port-state-notes.md`](port-state-notes.md) |
| Arch, the discussion session | It numbers decisions, folds, and orders the merges: ask it for a number for each merge with code, and send one line at each merge with the entries to fold and the count of avoidable test runs. [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md) says who hands over to whom |
