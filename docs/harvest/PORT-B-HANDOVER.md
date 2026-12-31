# Port B: where it stands (30 December 2026, 16:15 UTC)

**The exchange with an AI is being designed anew** (items [1307](rulings/1307.md) to [1312](rulings/1312.md)). Item [1306](rulings/1306.md) had held back every Port session until that is settled. On 31 December Bob asked Arch #35 in chat, "Should I strt the 2 Port sessions now to continue working on bringing the notices down and other development tasks?", and was advised to start both, with this limit, which is Arch's: **until Arch says that the design is decided, nothing new is built or mended in `found/ai-gate`, `fleet/agent`, `fleet/ai-tester`, `slice/answer-check`, `slice/run-kinds`, `slice/assistant`, `dist/ai-*`, nor in what an AI is told or answers, wherever it stands.** Notices on those wait, but for one that shows somebody what they may not see: tell Arch of it. What is built already lands as planned: joint 40, and Port B's joint with its changes to `slice/assistant`. Branches `claude/arch35-*` are Arch's.

For a session that starts with nothing but this repository, on a Claude account that has none of the old one's sessions, saved memories or settings. Port B #18 (`session_012hdw2TKGfrfo71shr4rqwv`, on the old account) followed Port B #17, beside the main chain ([`HANDOFF.md`](HANDOFF.md)), and stopped when Bob said that development moves to another account. Nothing here waits for Bob's word (item [1160](rulings/1160.md)) but what its reading (4) keeps held: asking an AI model (item [1135](rulings/1135.md)), money and accounts, the trial installation, and what CLAUDE.md reserves. Read heads, notices and pull requests again: what is said here is of the hour above.

**Before anything else:** the account is made ready by [`setup/README.md`](setup/README.md), once for all sessions. If `check.sh` doesn't answer for the canon, no code lands.

**The order** is Bob's of 30 December 2026, by Arch #33's record (item [1255](rulings/1255.md)): the open notices **from the bottom up**, flaws first within each layer. The rest of like cases and of what a government is held to waits until after the first internal walk. The case's packages are Port's. Items are numbered by Arch alone: the next free one was 1306; 1305 is the ruling of `b18-votes/pr.md`.

`b18-<x>` below is the folder `scratch/port-b18/units/b18-<x>/` on branch **claude/port-b18-scratch**. What came last stands at the end of `scratch/port-b18/runs/todo-port-b18.md` there, which governs where it is newer than this page.

**Merging is allowed.** Asked whether Port B may merge its own later pull requests, Bob typed to Port B #17 on 30 December 2026, about 05:40 UTC: "Why are you asking to merge? You have standing approval to do development." So its own pull requests, each read by somebody else and green on today's `main`, are merged by `bg.sh` without asking him. Should the permission check of auto mode refuse one all the same, it is left alone and Bob is told in one line.

## First: land what is built

**Nothing of Port B #18's is on `main` yet.** It is all pushed, in one joint branch, **claude/sm-b18-joint**, which stands on Port's joint 39 (claude/br-joint-39, pull request [1330](https://github.com/believeinoakland/civicsmith-next/pull/1330), merged on 30 December, 16:14 UTC). **No code and no `pnpm-lock.yaml` goes onto `main` before joint 40 is merged.**

| Branch | What | Closes | Read by |
|---|---|---|---|
| claude/sm-b18-acts | 1261 in `substrate/office-acts` | `npew2w5we` `nsdaxann7` | one, sound |
| claude/sm-b18-registers | 1261 in `slice/register-imports`, `slice/wizard-scripts`; a purge takes a project's proposals along | `n3v6fnjdj` `nadpqm78t` `n40tqppme` `ntent8925` | one, and the coordinator; sound |
| claude/sm-b18-plans | 1261 in `slice/plans`, `slice/plan-replies` | `ngpzzn8xs` `ny5w4h65b` `nxafsmf0y` `nnn5phdzm` | three; sound but for the last commit, 419ffccdaf |
| claude/sm-b18-packets | 1261 in `slice/counsel-packets`, `slice/assistant` | `neyk2314k` `nrx31hdpd` `n617azccf` | three, and the coordinator; sound |
| claude/sm-b18-votes | a vote taken back, or two events merged, is told to what rests on it (`substrate/time`; lines in `slice/determinations`, `norm-answers`, `case-checks` by Port's yes) | `nagh8xrps` `nqbktftv5` | one, sound but for the reader's own 8a40581790 and e691e19804 |
| claude/sm-b18-merged | merged events in `takenBack` (`substrate/norms`) | `ncxnaaaq0` | fb2a9c24b1: see the joint's reader |
| claude/sm-b18-aside | what was set aside in Calculation can be taken up (`ui/subjects`, `ui/projects`) | `n9405thrp` | one, sound but for the reader's own last commit, 65e2ce3b16, which the coordinator read |

The joint stands at **3b6a044502**: the seven branches and Port's joint 39 at 9b8194ac25. Their heads: acts ea71a00763, registers df1d1be50f, plans 419ffccdaf, packets d9502293f3, votes e691e19804, merged fb2a9c24b1, aside 65e2ce3b16; all pushed, no worktree dirty. Its reader found the joining sound, and 419ffccdaf, 8a40581790, e691e19804 and fb2a9c24b1 too, as far as read (`b18-joint/read.md`). aside was merged in after that, with no conflict.

What is left to do, in this order:

1. 1330 has merged. **Port's joint 40 lands first** (Arch #34, 30 December): wait for it, reading and mending meanwhile, so that your suites run once. Then take `main` into claude/sm-b18-joint (`owed/b16-why.md` may conflict: the joint's wording is right; in `app/plane` `src/tools.ts` both sides stay).
2. Somebody new reads what the joint's reader left unread, by reading alone: the cases of `merged-votes.test.ts` in `substrate/norms` line by line; that the new case of `slice/case-checks` gives `standard_changed` alone; how an AI's words go under a hold in `slice/wizard-scripts` (`src/removing.ts`) and `slice/register-imports` (`src/words.ts`); and `canon merged --dry-run` once more.
3. The types: `pnpm install`, then `pnpm turbo run typecheck --concurrency=2 --continue '--filter=...[origin/main]'`. They passed over the first four branches; what votes, merged and aside change hasn't been checked in the joint.
4. **No whole suite has run for any of this.** Each runs once, on the joint, with `main` in it: `pnpm check packages/substrate/office-acts packages/substrate/time packages/substrate/norms packages/substrate/norm-binding packages/slice/register-imports packages/slice/wizard-scripts packages/slice/plans packages/slice/plan-replies packages/slice/counsel-packets packages/slice/assistant packages/slice/determinations packages/slice/norm-answers packages/slice/case-checks packages/app/plane packages/edge/words packages/ui/subjects packages/ui/projects`, two at a time. What rests on them runs in `ci`. Old cases changed and never run: `options.cases.ts` of plans, `world.ts` and `plan-replies.cases.ts` of plan-replies, `telling.cases.ts` of assistant. Each unit's `left.md` has its own list.
5. One pull request: its text, from the units' `pr.md`, is `b18-joint/pr.md` (made by `runs/joint18.py`), the 17 ids are in `b18-joint/ids.txt`. `bg.sh` lands it and closes the notices.
6. One line to Arch: the folds (`5sn82d`, last paragraph: office acts, plans, and the other packages are built; `fgqh1e`, one sentence, in `b18-votes/pr.md`; `b386fv` and `x6e7zq`, in `b18-aside/pr.md`), the ruling in `b18-votes/pr.md` (item 1305), and the count of avoidable runs: 1, of one second (a new case exported under a wrong name).

## Then, in order

1. **`nzwg3fyp6`** (`slice/counsel-packets`): a packet doesn't tell that a law in it was renumbered or moved. Drawn and read: `b18-packets/paper.md`, `paper-read.md`, `left.md`. It needs `endOn` of `substrate/norms`, which comes with joint 39.
2. **The pages that promise what no page lets a member do,** as Calculation did: Power (`screen.power.aside-help`), and what is set aside of figures and of rules. Raised as `nm5w1896p` (Power) and `nekfe2qxh` (Money trail). The third, for Standard, is `n88p1v700`. `claude/sm-b18-aside` is the form to follow.
3. **`n3d4cwks4`** (U7, `substrate/analysis`), once joint 40 (claude/br-joint-40) is merged. `substrate/obligations`, `substrate/calendar` and `substrate/analysis` are left alone until then.
4. **`nb0k0387x`** (`substrate/norm-binding`: a repeal told only by a hidden paper still moves the answer) waits for item 1304, which is Port's (`nc0vjnr8f`): a case has to state that a rule's law conflicts with a record not shown, or the mend would let a case say "not followed" with nothing beside it. Half B of `b18-votes/paper-read.md`, which governs over its `paper.md`.
5. **`npn2recxk`**: a later version or an override of a law that only a hidden paper tells of. It wants a list of a norm's versions, which no read gives: a paper first.
6. **What of the open notices is then left and ours,** flaws first, asked of Port and Arch before it is begun. All are sorted in `scratch/p38/units/units/notices/sorted-38.md` on claude/p38-scratch, in units U1 to U12. What readers of 1261 kept finding stands in `b18-1261/`.

**Port's, not to be built again:** all of joints 39 and 40, item 1304, `nvbjty6hx` (`ui/matter`, light), and in joint 40 the holds in `slice/action-dates` and `slice/guides` (5qbxm3: an AI's own words are kept while any hold stands in the team).

**Waiting, with its reason:** `n8qqnrppr` (`found/passages`, an extent's `ref` holds any text): after the walk, by Arch, but before a real AI works for a team and before a first case is published. Step 5 of 1261, the lock, comes last of 1261. `nk11dd1v5` waits for unit 5d after the walk. What else waits is in section D of `sorted-38.md` and in `b15-notices/work.md`.

**After the first internal walk (item 1255):** the rest of like cases and of what a government is held to, by [`like-cases.md`](../engineering/slices/port/owed/like-cases.md) and [`held-to.md`](../engineering/slices/port/owed/held-to.md): duties step 4 (`nk11dd1v5`), the count in a project (9b: `b13-papers/unit-9b.md`; `nd557aecj`), rules asked of the assistant (`nn913fa1k`), 10a, 10b, 6, 11, 12, 13.

**What the assistant and its panel don't do yet** stands under "Owes" of [`ui-ai-panel.md`](../engineering/slices/port/owed/ui-ai-panel.md); no real AI has been called. `looksTested` stays `false` until its test (Arch's) and Bob's word on `mhtmea`.

## How it is run

- **Take the scratch over** from claude/port-b18-scratch, `scratch/port-b18/`, into your scratch folder S: the contents of `units/` to `S/p19`, the rest to `S/p18`. Replace `/tmp/claude-0/s/046475667376/scratchpad` and the session id above by yours, but not in todo-*.md; `port-b18` in save.sh; `sm-b18` in tree-new.sh and push.sh. `open18.sh` opens the branches of sm-b18, the joint one too: make a copy for your own. Outside `runs/`, save.sh keeps only .md, .txt, .patch and .diff, so no script or picture of a unit is there. Bring worker.md and the head of later.md up to date. Start saveloop.sh by setsid; put `runs/pnpm-limit-b5.sh` at /root/.local/bin/pnpm. What happened: `runs/todo-port-b18.md`.
- **No test runs that isn't needed** (item [1191](rulings/1191.md)): the rule stands at the head of `runs/worker.md`, and holds for the coordinator too. On 30 December 13 runs were avoidable at Port B #17's, each told to Arch, all of three causes: a slip in a new case's made-up values; an old case that the change made untrue; a run before the writer's own reading was finished. **So, by Arch #34: a writer runs the types and its own new small test files alone; the whole suites of the changed packages run once, by the last reader, after the findings are mended.** Before a new case first runs it is walked through the code by hand, and the package's old cases are searched for what the change makes untrue. By Arch #33: new cases go into a small test file of their own, which runs first, by `pnpm once`, once its types have passed; the package's other files run after it is green. A slip in a new case then costs seconds and not the suite, since a file that passed counts by itself (tools/build-cache/README.md, "The files of a suite"). No made-up value in a test is cast past its type. Where a file must hold old cases and new ones together, the pull request says why. The count of needless runs goes to Arch in one line with the next merge. `pnpm check <folder>` or `pnpm once <file>`; a hook refuses the rest. Main is taken in before the first run, never after.
- **The briefs of a unit** stand in `b18-1261/`: `brief.md` (the paper), `blind.md` (its reader), `build.md` (the code), `code-read.md` (its reader). A new worker each time: drawing one paper took 320,000 to 400,000 tokens. **Every worker's prompt** names `runs/worker.md` first; a reader's, `read-brief.md` in `S/p19` as well. At most four workers and two test suites at once. `runs/ctx.sh` tells the context of all.
- **`runs/open18.sh <unit>`** opens a pull request from `S/p19/b18-<unit>/pr.md` (first line "# title"); with a number as second word brings that one's text up to date. **`runs/bg.sh <pr> <notice ids>`** lands it by item 1005 and closes the notices (the ids by commas, nothing else); start it a minute after a push. `after6.sh <first> <pr> <ids>` queues the next. Start it by the Bash tool with run_in_background: one started with `&` dies with its shell. `joint18.py` joins several descriptions into one.
- Every commit that only its writer has read is read by somebody else before it merges; a reader's own mends too. A session merges its own pull requests, and leaves one that the permission check refuses.
- Arch alone numbers items and folds the canon: one line to it when a pull request has merged. It is the Arch of your own account, whom `list_sessions` shows; the sessions of the old account can't be reached from there.
- The packages of the main chain aren't changed (the list is in worker.md) but by agreement: what is needed there is a notice. `edge/words` and `app/plane` are shared.

## Learned here

- **What tells who may learn of what, or numbers that tell of people, takes a second reader:** the comparison (1252) had real faults in its second reading too, and Port's reader found two serious ones in 8b after ours had called it sound.
- **Ask whose a notice is before it is built:** `ny1hrh6fv` was built twice, here and by Port.
- **Two sessions that number items by themselves cross:** let one line stand and say so.
- **A worker with a paper larger than asked stops and says so** (5e: from 3,040 lines to 1,000 by a blind reading).
- **A contract is read blind on paper before its code.** Each had faults that would have cost a rewrite, and what was taken out so would have cost the most. A drawer adds more than was asked: the reader looks for that too.
- **Nearly every unit's first reader found something real, and a reader's own mends need a reader.**
- **Changes low in the tiers** (`kernel/work`, `substrate`) run nearly every suite: finished branches land as one pull request, and such a change goes into the joint branch last, or each of its moves runs all the others again.
- **A test world that doesn't store each call's writes before the next (`apart`) passes the platform's 30 seconds only on a fast runner** (1271 failed on it once).
- **Package times differ up to 2.5 times between runners of `ci`:** compare suites that don't rest on the change before blaming it.
- **Look whether a red `ci` log is of the present head** before anything is mended.
- **"Built already" is checked against the code, package by package:** 2 of 71 notices weren't met. A notice listed for its old title alone may ask more: read it whole.
- **Two workers in one worktree see each other's uncommitted edits.** Give each its own, or say which files are whose, and commit by file name.
- **A branch stacked on another takes the lower one in by a merge** each time that one moves, and main once it has landed.
- **Look at `pnpm-lock.yaml` before a commit:** it changes only by the links that a changed package.json asks for.
- **Hand every changed binding of a program to `dist/bundler`** (`src/programs.ts`): else `ci` alone finds it.
- **Where reader after reader finds faults in what is kept, taken or worded, one rule and a table replace the patches,** and the code is held against it.
- **The canon joins a new flaw notice into an open one on the same item:** look at a notice's "from" lines before closing it, and raise what waits for later on another item.
- A contract at 99,9xx bytes takes no more words: shorten first (time, money, norms, contradiction, capture, intake/text, assistant, plans).
- **Open a pull request only when it is to land:** each push to an open one runs `ci`.
- **A branch "clean" by GitHub can still not start:** 1227 brought a table in `app/plane` that needs a row for each kind of work (`8q441g`). Main is taken in before a merge, always.
- The formatter holds Markdown under `packages/` too.
- **Deepen the clone before the first merge** (`git fetch --shallow-since=2026-12-20 origin main <branch>`): on a shallow one git makes conflicts by the dozen where there is none.
- **Where numbers tell of people, a second and third reading are worth it.**
- **A sorted list is older than the packages it speaks of:** ask before building in another's reach.
- Stop your own waiting lander (`pkill -f "land6.sh <pr>"`) before you push to its branch: it may have taken main in on GitHub meanwhile.
- **A mend that hides something is read until a reading finds nothing, and that took four readers for 1264 and five for 1265.** What ended it was turning the rule round: a place is listed unless it is shown to be safe, a change is told only where every sight allows it.
- **Type-check a joint branch here before its pull request opens** (`pnpm turbo run typecheck --concurrency=2 --continue '--filter=...[origin/main]'`, after `pnpm install`): it found a missing row in `app/plane` for 1294 in minutes. The hook refuses `pnpm exec turbo`.
- **A reader asked one narrow question finds what a whole reading passes over:** 1261 came from a line that a first reader had taken as normal.
- **What decides who may learn of what is read by somebody new until a reading finds nothing that weighs:** three readers for the AI's words, five for the stale calculations, seven for the covered PDFs. Each time the end came by turning a list of patches into one place: one table typed so that a new kind doesn't compile without its row (`limitsUnder`, `freeWordsOf`), or a font written anew from a list of what may stand in it.
- **A reader is given one narrow question once the great faults are out** ("what is kept, and what later makes it untrue?"), and the last one mends what is small and runs the suite, or the rounds don't end.
- **A worker past 400,000 tokens is told to stop at a clean point:** two passed 550,000 before that was seen. `runs/ctx.sh` every half hour.
- **A coordinator's prompt can contradict its own paper:** name the paper that governs, and don't retell the rule.
- **Two branches that change one table in Markdown conflict by its padding alone:** squeeze the blanks, merge the three by `git merge-file`, and let the formatter pad it again.
- **A page written in the morning is no guide in the afternoon:** a handover was brought up to date by a message hours old, and told the next session to build what was on `main` already. Before a page or a prompt is given out: the hour, `git log --first-parent origin/main`, `list_sessions`, and one question each to Arch and Port.
- **Where a hold keeps a part of what an act removes, three things are asked:** what the member is told, what removes the rest once the hold has ended, and whether a repeated act shows in a history that something had still stood (item 1261, `slice/plans` and `slice/counsel-packets`).
- **A mend that takes a leak away may make a sentence firmer:** ask of each "not known" that goes what is then said of a government, and what must stand beside it (1286, 1304).
- **Don't merge into a worktree while a check runs in it:** 15 passes of a type check didn't count on 30 December.
