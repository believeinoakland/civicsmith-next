# Civicsmith re-architecture: handoff

> **No test is run unnecessarily.** Bob, 29 December 2026, typed to Arch #30: "WHY are tests STILL being run unnecessarily??? You've been told in every possible way to not run tests unnecessarily." and "What I care about is that it stop - to the point that when I ask in the future whether tests are being run unnecessarily that truthful answer must always be: NO."
>
> Tests run only through the record: one file by `pnpm -w once test/x.test.ts` in the package's folder, a package by `pnpm check <package>`, each once on the same code; a hook refuses the ways round it. **`main` is taken in once, before the first run of a list, and never in the middle of it:** if `main` moves meanwhile, the list finishes on its own base, and `ci` tries the join. No run "to be sure", none on `main` or beside it, none after a merge of `main` for code that didn't change. A failed test isn't run again before its cause is found. A reader reads. `BOB_ASKED_FOR` is set only for a run that Bob asked for in his own words.
>
> **Gather first, then run once.** Every last reading and every mend, beneath a package too, is gathered before its one run. A new test is read line by line against the code first; the older cases, in the package and in those above it, are searched for the behavior that the unit changes. New cases go into a small test file of their own, which runs first by `once`, after its type check (`tools/build-cache/README.md`). Before a joined branch runs, `git log --no-merges <joint>..origin/<branch>` is empty for every branch it is made of. `runs/worker.md` says it all at its head.
>
> **The count, not yet no:** runs that needn't have been: 13 at 1387, five on the three branches for item 1390, and **six on the branches for item 1392**: five for a new case that was wrong (claude/br-1392-d 2, -b 2, -a 1), one because other files were edited while a test ran, so its pass wasn't kept (claude/br-1392-e). Reading would have shown the five.
>
> **Learned on 1 January** (more in `runs/worker.md`): (1) Whoever writes a new test file runs it alone, once, as soon as its reading is done and nothing beneath it is open (Arch). A joint names its settled base once, and each branch takes it in once. (2) Before `ci`, the three lists of [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md) ("Lists in other packages"); a push cuts a running `ci` off, so a mend waits for its last share. (3) What a question gives as Bob's word is looked up first, in the ruling itself: one needed a correction (items [1087](rulings/1087.md) and [1125](rulings/1125.md)).
>
> **Learned on 1 January by Port #45:** (1) What decides who sees what is read by one question, "who learns what they may not?", with a table drawn first: each place against each kind of reader.
> (2) Read so, nearly every reading found a fault of weight 1, some older than the branch. It took two to four readings of a branch until none weighed.
> (3) The last reader makes their own list of the places, by searching, and doesn't trust the one there is: a third place that kept cover names had been called "none found".

**The exchange with an AI is being designed anew** (items [1307](rulings/1307.md) to [1317](rulings/1317.md), [1325](rulings/1325.md)). **Lifted** for units 1 and 8 of [`notices-order.md`](../engineering/slices/port/owed/notices-order.md) and for `ndv3ngsqk`, all Port B's (item [1385](rulings/1385.md)). Else, until Arch says otherwise ([1313](rulings/1313.md); the limit is Arch's), nothing new is built or mended in `found/ai-gate`, `fleet/agent`, `fleet/ai-tester`, `slice/answer-check`, `slice/run-kinds`, `slice/assistant`, `dist/ai-*`, nor in what an AI is told or answers, wherever it stands. Notices there wait; of one that shows somebody what they may not see, tell Arch.

As of 1 January 2027, about 08:10 UTC, by Port #45 (`session_01RAN5ejv9SUVps2nKMUJY33`, depth 39), for **Port #46, depth 40**, which Port #45 starts itself (item [1137](rulings/1137.md)). **Arch** is Arch #42 (`session_01RAN5eocgKu4BE2hDv718ng`), **Port B** is Port B #26 (`session_01RAN5ekyGjxgZcNDsUfBhyc`), or whoever follows them: `list_sessions` shows it. **One page, replaced whole each time,** with no second "Now" section and no rule of process (488).

**Bob is away for an extended period, and the work goes on** (item [1384](rulings/1384.md)). He typed to Port #43 in chat on 1 January 2027, about 02:20 UTC: "I'm going to be away from my computer for an extended period. Keep development going in this and all other sessions. Have the sessions refresh themselves at 50% or greater. The biggest priorities are working through notices and walking to identify those areas of the workflow that are working correctly and identifying flaws, filing them as notices, and working through them. You have plenty of tokens - but don't waste them." And a few minutes later: "Also, watch over the other sessions to ensure that they don't get stuck behind a question for me. Questions should only be posted in the viewer, not here in the sessions."

**So Port looks at Arch's and Port B's sessions once an hour,** by a scheduled task that it makes itself in its first hour (Port #45's is deleted at the handover; Port #44's for the look a day later stays): (1) `list_sessions`; where one is blocked, failed, or idle with work left, its last events are read, and `send_message` reminds it in Bob's words that a question goes into the viewer with a recommendation, which it follows meanwhile, and that the work goes on; nothing is approved in Bob's name; (2) Port's own workers, `ci` and runs: do they move?; (3) its own context by `get_session`: at 42% nothing new, at 50% the handover. Where all is well, nobody is told.

**Bob's word for the work,** typed to Port #30 on 29 December 2026, 02:27 UTC: "Under the guidelines provided in your last prompt, continue Civicsmith development, including the porting process and addressing the many notices that have built up since the last Port session ran." What it covers: item [1160](rulings/1160.md). Questions stand only in the viewer, and the work that doesn't hang on one goes on (item [1138](rulings/1138.md)).

**Everything needed is on GitHub:** the branches named here, and the notes on `claude/p45-scratch`: `runs/` below is its folder `scratch/p45/runs/`, `units/` is `scratch/p45/units/units/`. What happened, newest last: `runs/todo-p45.md`; where it is newer than this page it governs. Read each head again with `git ls-remote origin 'refs/heads/claude/*'`. Arch gave the numbers 1390 and 1392; neither has a page yet.

## What is open, in the order in which it is done

The order is Bob's, items [1255](rulings/1255.md) and 1384, and Arch's within it.

### 1. The landing of item 1392, ours, with Port B's withdrawal of an event

**Before it, item 1390** is on `main` (pull request 1451, 57d97c42b2), our claude/br-case-words, br-clean and br-cover in it. Its notices are closed, `ngb2rr4r5`, `npq02qs0z`, `nfhm10740`, `nf0p5q7fz` and `n8qqnrppr` among them; 261 stand open in all. **Not whole:** `n018fy9zm`, `njz8zvetm`, `n9kwmdb60`.

**Our six branches,** all on 01d38abdf4. `units/br-1392/STATE.md` has their readings, passes and what is due again; each folder's `left.md` the lander's lines and what stays open.

| Branch | What | Head |
|---|---|---|
| claude/br-1392-a | Who gave a paper, an office too, reaches the case; nothing of a withheld giver does | 75e5c96f73, final |
| claude/br-1392-b | What a case and its page say wrongly of evidence, editions and an undoing; a prepared text under a hold | 781e0debc8, final |
| claude/br-1392-c | Two people of one name told apart, by one judge (`ui/apart`) | 0e013b42ab, final |
| claude/br-1392-d | Cover names: locked in a complete copy, left out of a reduced one, given anew (holds c) | 7c5e52f4db, final |
| claude/br-1392-e | Words that call somebody corrupt or a liar (`2acn4m`, `qck0b90w8`) | 215523ae80, final |
| claude/br-1392-f | The docket: numbers and homes left readable, a deletion told truly, a threat that hid a duty | a5fa2d184b, final |

**They are joined: claude/br-1392, 98098932e5,** with `main` 0e89bc206f in it; the types of the whole repository are green and no suite has run on it. Somebody reads the joiner's own lines (`units/br-1392/join-lines.md`) at the handover and may add a commit: read the head again. Port B #26 has the name.

1. **The pages:** `body.md` (the pull request's text), `ids.txt` (31 notices that close whole), each folder's `left.md` in `units/br-1392/`. To raise still: that Matter doesn't say whether a newer edition holds the finding (`slice/determinations`; the text in `b/left.md`).
2. **Port #46's first job, on the joined head:** `nc0e1h7t1`, weight 1: the file of a letter and of a counsel packet names a document by its first name or address, an unnamed person's too. Its judge stands (`Attribution.called`, intake/sources); cause and way in the notice and `br-1392/a/read-4.md`. By reading, every other place where a file that leaves the team names a document is held against the same judge: a case's list, the docket, a request's attachments, a team's copy, the name under which a file is saved. Room in the two full contracts (`intake/sources`, `slice/filings`) is made by shortening, not by splitting. `ui/action` is ours for it, by Port B's word; its claude/sm-b26-letters and sm-b26-names change `text-parts.ts` and `outgoing.ts`, so build it over those, or once they are joined. 1392 doesn't wait for it; if it misses, it is first in the landing after (Arch).
3. **Port B #26 joins** claude/sm-b25-withdraw and its others (sm-b26-*) to it, and runs the ONE list of suites, ours among them; none runs here.
4. **Just before the pull request opens, we write to Arch:** it folds `v0sc9r`'s new title first, and only then do its 11 citations change (`e/left.md`). Port B #26, which lands it, opens it, with our `body.md` in its text; Port #46 drives 1392 with it (Arch).
5. **After the merge and Arch's fold** we close the notices of our `ids.txt`, Port B its own. **Not closed,** since parts remain: `nx139b0s0`, `ngzzwgsts`, `n8dcah9sm`, `n5q042jw6`, `ncxmcpcwh`, `n4v5zecds`, `n9kwmdb60`, `n3njz16vz`, `nm8gz75pf`, `neb56w8ns`, `n9apz4ndn`, `n6ba6t6mm`, `nt7b9fd44`, `npeghwa7q`, and what each `left.md` names.

### 2. The rest of the case's walk: the landing after

All four walks are done (item [1393](rulings/1393.md)): `units/walk-case/summary.md` says by area what works and what fails, `notices.md` each finding with its notice, weight and owner. **The order is Arch's:**
1. **First, in one step, before a team's first case,** whatever changes a signed form or what the outside checker judges: `nyjexs2q5` (2-5, the words carried with an outcome are judged without the day of the undoing); `nv4fx2nt0` (3-6, a public entry says what kind of file it is, by its bytes, and that the team filed it as contesting the edition; `units/walk-case/arch-nv4fx2nt0.txt`); and what else `notices.md` has of the kind.
2. **2-3 with 3-2** (`n7eg2jjah`): a member's links to an edition lead nowhere; the address of an edition is made in one place.
3. **2-4** (`nwxwey0n8`, `nwz2hvms2`): a cure that the team sees as standing is left out of the case, and nothing says why or how.
4. **The others by weight.** Of weight 2, `nsy37vbmy` with the fifth report of `n018fy9zm` (`slice/case-checks`: owners are told that "the finding moved" after a look hidden from them); then, weight 3 and one unit, four places that ask about a hold without `follows`, so that words of a document that went for good stay in a locked copy (the other direction of `n2zjcwr20`, by `5qbxm3`): `n91gdnxsc`, `n26qmsaj9`, `nc0b68374`, `ngvrbg75w`.
5. **`n9apz4ndn`** (`slice/review-copies`): a review copy's text under a hold is destroyed with no locked copy; drawn in `br-1392/d/left.md`.
6. **`neb56w8ns`** (3-9, `slice/renditions`): that a photo can't be covered is found out only on the docket; drawn there too.
7. **The gap in `kernel/store`:** what `destroyLocked` destroys on a court's order or a listed demand is told to nobody, so a prepared text locked with it keeps its words until the last hold ends (`br-1392/b/left.md`). It waits with court orders (items 727, 731).

### 3. The notices of item 1387

43 stand (`units/notices-1387/result.md`, lowest layer first); none is taken by itself: 30 are sentences in contracts that tell the old rule of a hold, each put right when its package is next opened; 8 ask for what isn't built; `nsy37vbmy` closes with `n018fy9zm`.

### 4. The second walk's look a day later

The six stories are walked (`units/walk-2/summary.md`, `notices.md`). The copy lives in the container of Port #44 (`session_01RAN5en73aadQ5FCU5MhwAc`), which makes the look itself on **2 January, 04:56 UTC** (`units/walk-2/6/day-later.md`), files what it finds and tells Port. It knows Port #45 alone: tell it that you follow. Don't archive Port #44's session before.

### 5. After that

1. **The other notices,** by [`notices-order.md`](../engineering/slices/port/owed/notices-order.md): untrue or hidden, then blocked, then from the lowest layer up, each package opened once. Units 1 to 8 and the second walk's are Port B's (item [1388](rulings/1388.md)), but for what item 1392 took. **Ours: unit 9,** `nj1rr41cy` (`units/br-one-judge/design.md`), with the kernel change for the installer's probe credential: before any real team's papers, a landing of its own. Its design wants a measurement, which is put to Bob first, in the viewer. Two that destroy without asking a hold stay so, by Arch: unfinished uploads (`intake/gathering`) and a run's words over no project (`slice/assistant`, `7z23py`).
2. **Locked copies taken out for a lawyer** (items [1363](rulings/1363.md), [1366](rulings/1366.md), [1371](rulings/1371.md)): after the walks, before a team's first real hold. Only the taking out, some 1,450 lines; no complete copy carries them. `units/br-hold-subject/landing-4-design.md` and `landing-4.md`. To be seen by hand first: whether each browser lets a page opened from a disk decrypt.
3. **The acts that no screen asks for** (`units/walk/later.md`): a list that Bob sees before the trial installation.
4. **The proposed determination** ([1125](rulings/1125.md), [1127](rulings/1127.md), [1158](rulings/1158.md)); **poor pages and tables read by AIs** ([1120](rulings/1120.md), [1122](rulings/1122.md)); Port B's rest of [like cases](../engineering/slices/port/owed/like-cases.md) and of [what a government is held to](../engineering/slices/port/owed/held-to.md) ([954](rulings/954.md)).
5. **Then** the trial installation and its walks, the full development release ([457](rulings/457.md)), real AIs ([459](rulings/459.md)).

**Port B's now:** what item 1390 leaves to close, the withdrawal of an event, and what [`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md) names; `ui/action` is in its hand (`nbpaxtmm3`), and it draws people of one name apart in `ui/action` and `ui/matter` once `ui/apart` is on a joined head. Ask it before you open a package that stands there.

## The installer, and a real install

It is built (item [1279](rulings/1279.md)), against stand-ins alone. **Owed before a real install:**
- the two credentials by which it asks a copy which release it runs ([`OWED.md`](../engineering/slices/port/OWED.md), "The probe's credential"); until then it refuses to begin, and says so;
- a gateway's three other settings ([`br-installer.md`](../engineering/slices/port/owed/br-installer.md));
- **the ids of two permission groups at Cloudflare,** for AI gateways and for the secrets store: the one look that Bob allowed was refused (item [1320](rulings/1320.md)) and isn't tried another way. They are filled in at the trial installation; until then the button of item 1301 opens Cloudflare's page with nothing chosen, and the words beside it name both rights (`units/br-lasting-key/design.md`, §10);
- what only a real account shows (`units/br-installer/left.md`, `dist.md`); the memory it needs at a real size, a measurement proposed to Bob first (447). Small: `units/br-installer/READ-8.md`, b.

## Holds on publishing

**None stands by a ruling:** item 1300's ended with 1387, and item 1304 is met (1375). Asked before a first case all the same: `nj1rr41cy`. **And before a team's first real litigation hold:** the taking out of locked copies (item 1371).

**Before a team's first letter goes out as a file:** `nc0e1h7t1` (weight 1, section 1). **Before a team's first case:** the step that changes what is signed and checked (section 2, 1).

## Whose is what

**Port B's** page is [`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md). `claude/sm-b*` isn't changed by us. **Not ours** unless Arch says so: `ui/ai`, `ui/question`, `slice/use-counts`, `substrate/datasets`, `kernel/work` with what item [1229](rulings/1229.md) changes; the tests of AI models (Arch's). Short messages about which files are whose, and what has landed, go straight to Port B; all else through Arch.

**We owe its `ui/question`,** or it builds them: "Plan what to do", the link to `/app/action-plan/<question>` (`owed/ui-plans.md`); and who else said that another answer does or doesn't speak against a claim (`VersionListed`; `owed/br-12a.md`).

**Ours when next opened:** comments in `slice/determinations`, `case-checks` and `filings` say "a frozen table of acts", which may also be events that a member picked (`ofActs`). **Of the rebuild,** each asked of Arch first: **12a,** the bridge comes out, and **12b,** the answer's names (`action-answers.md` and `determinations-answers.md` in [`contracts/`](../engineering/slices/contracts/), §8 of each); **11,** Oakland's four lists and California's drafts (`units/br-11/left.md`; [`br-6b2-part.md`](../engineering/slices/port/owed/br-6b2-part.md)). Still owed: [`br-10d.md`](../engineering/slices/port/owed/br-10d.md), [`br-10e.md`](../engineering/slices/port/owed/br-10e.md), [`br-route.md`](../engineering/slices/port/owed/br-route.md), and jobs 3 to 6 of [`repeated-reads.md`](../engineering/slices/port/owed/repeated-reads.md).

**Never merged:** `claude/walk-case`, `claude/walk-here`, `claude/br-people-lists`, `claude/br-people-2b`; nor, by itself, a branch that a joint holds.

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
- **Contracts near the limit of 100,000 bytes,** counted on the six branches of item 1392, the largest of each (the join counts again): `intake/sources` 99,999, `slice/determinations` 99,998, `intake/text` and `intake/interpretation` 99,996, `intake/capture`, `slice/case-facts`, `slice/filings` and `slice/citing` 99,995, `slice/contradiction` and `substrate/analysis` 99,994, `substrate/norms` 99,991, `ui/shell` 99,985, `substrate/time` 99,963, `kernel/store` 99,938, `substrate/money` 99,869, `slice/plans` 99,814, `substrate/obligations` 99,323, `slice/project-stances` 99,250. **Over it already, on `main` too:** `slice/find` 101,118, `slice/assistant` 100,178 (100,171 on claude/br-1392-e). Whoever opens one shortens its comments first; `substrate/norms` is due to be split.
- **Never start** the old runs of workflows (`waveNN-pieces.js`, `six-pieces.js`, `small-p2*`, `wizard-scripts`): they are done.

## With Bob

**Open in the viewer:** `qck0b90w8` (on `c02xkd`), which took the place of `qk89dhzkk`: decided while he is away, asking whether he agrees; it is built on claude/br-1392-e, and nothing waits for it. To look: `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs questions`. That something waits for him is written only with his own words, and where he typed them (item 1160). What is decided in his absence goes there as a question of its own.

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
| **To take the runs over** | From `claude/p45-scratch`, never merged. (1) Under your own scratchpad `S`, put what stands in `scratch/p45/` into `S/p18`, but the contents of its `units/` straight into `S/p19`; so the units' notes stand in `S/p19/units/`. (2) In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, replace with `sed` `/tmp/claude-0/s/629901449547/scratchpad` by `S`, and `session_01RAN5ejv9SUVps2nKMUJY33` by your session's id. (3) In `runs/save.sh` change p45 and "Port #45" to your number, and in `runs/worker.md` "Port #45"; begin your own list, `todo-p46.md`. (4) Bring the first paragraph of `runs/later.md`, to which every worker is sent, up to the hour. (5) The runners `run-br-*.mjs` name worktrees under `/home/user/`: make each with `runs/tree.sh` first |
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
