# Port B: where it stands (29 December 2026, 17:45 UTC)

For a session that starts with nothing but this repository. Port B #11 (`session_012hdw2Ry4TxseUR1TP3dhuf`) did the repairs and the plans, beside the main chain ([`HANDOFF.md`](HANDOFF.md)), and stops with this page at half its context (item [1137](rulings/1137.md)). Nothing here waits for Bob's word (item [1160](rulings/1160.md)) but what its reading (4) keeps held: asking an AI model (item [1135](rulings/1135.md)), money and accounts, the trial installation, and what CLAUDE.md reserves. Read heads, notices and pull requests again: what is said here is of the hour above.

`<x>` below is the folder `scratch/port-b11/units/<x>/` on branch **claude/port-b11-scratch**; its `left.md`, where there is one, is read first, then `pr.md`, `read.md` and `account.md`.

**On main from Port B #11:**
- **1187:** plans never waited for Bob's word.
- **1194** (item 1165): a counsel packet carries Civicsmith's own statement, whole, or says why there is none. **1202** (1169): the passages behind it are exhibits.
- **1196** (1166): small flaws of the assistant and of duties; 25 notices that asked nothing more were closed with it.
- **1199** (1167): an administrator's link used on an account in the last 90 days is told before anybody agrees to make its member an administrator (item 1159).
- **1203** (1173): material limited to some projects bears on a question by every name but a government's (item 1161, part 1); the days of an act in `ui/ai`.

## What is left, in order

1. **`slice/plans`,** pull request 1211 (item 1177), claude/sm-b11-plans: built whole, read by three, the mends read too. One case of `slice/success-records` alone stops its `ci`, by running out of time (102 s); Port #32 was asked to mend that (`nks0t6wat`, item 1193) and tells you once it is on main. Don't run `ci` again before. Then, in one push: merge claude/sm-b11-slow-case (pull request 1219, item 1186, read: `kernel/store` judges a statement's text once) and main into it, so that the suites run once for both, as Arch agreed. `b8-plans/left.md` has each step, the notices it closes and two flaws to raise after it.
2. **`slice/plan-replies`** with the assistant's plan parts, claude/sm-b11-replies, `1e4fe3670`: built and read. Its pull request is opened after 1211 has merged (`b8-replies/left.md`). Its two acts that ask the assistant for work are refused in the running program until the member's route is there (`np97jx0rb`, the main chain's, claude/br-route); whichever of the two lands second adds the row for `PLAN_WORK` in `app/plane`.
3. **`n398sbkkq`** on `substrate/obligations`, claude/sm-b11-third, over plans: who sees one of two documents on a law's end may never be told that a duty is overdue. The design stands in `b11-third/design.md`, and how far the code is in `left.md` beside it. It is read by somebody else before it lands, after 1211.
4. The small notice below, and what is new on Port B's packages.

**Like cases and what a government is held to,** claude/sm-b9-like, `f632a8ccf` (`b9-like`, `b8-like`), come after the main chain (item 954). Contracts and pages alone, read and folded (items 1057, 1058). Each of the new packages `slice/policy-use`, `slice/use-counts`, `substrate/like-cases`, `substrate/office-acts` needs its CLAUDE.md as its unit begins; until then `package-keys --check` fails there. Unit 2 adds a member's kept match to `EventOutside`, as `NotOwed` has it. Then Arch is told which package implements which of the ten rules (left.md). B9 of b8-like/arch-all.md goes with unit 13.

**The notices** were sorted on 29 December (`b11-sort`: `sorted.md` says of each of 144 what it asks, with its proof, `units.md` the small ones). Of the small ones one is left: `Unbound` out of `substrate/norms` (`units.md`, 5; closes 3): simple, but it reruns nearly every suite, so it goes with something else that does.

The rest wait: held to and like cases (item 954); the units that Port #31 or its successor has ([`HANDOFF.md`](HANDOFF.md)); the proposed determination (items 1125, 1127), which wants a design first; and the AIs that read poor pages (items 1120, 1122), which `HANDOFF.md` puts after the installer. Those items say that nothing is begun without Bob's word: that is a session's line, not his, and item 1160, reading (2), goes before it. `n7bb45kqx`, `nbxh6a7e9`, `nw7g5vgd9`, `n271fb665`, `nsexf7gv1` and `nqm1bkcbw`, which `sorted.md` still lists, are closed. `nph9mm9rt`, `n55th7vrx` and `n9h90bf2f` stay open as the only notices of their entries (Arch agreed). `nhh7ff29p`, the AI's part of item 1161, waits until Arch says so (item 1135).

**With the main chain:** `nxm6pafvn` (slice/norm-answers) and `nks0t6wat` (slice/success-records) are why one case of slice/success-records can break off on a busy ci machine. A letter's exhibits keep a passage that gave way, and a letter recorded as sent without its text isn't known as sent: both noticed on `slice/filings`. The member's route in `kernel/work` (`np97jx0rb`, claude/br-route).

**What the assistant and its panel don't do yet:** search registers (`REGISTERS_WAIT.assisted`, until several AIs are judged to work, `3gq50j`); judge pairs or name respects; expunge a run's words from a screen (`expungeFromAssistant`, with `DeviceKept.drop`); use accepted standards (`n8aa83yzx`); "Help me write this", speech and the rest under "Owes" of [`ui-ai-panel.md`](../engineering/slices/port/owed/ui-ai-panel.md). The check of answers still withholds some right ones, and the panel was seen on its bench alone. No real AI has been called.

## How it is run

- **Take the scratch over** from claude/port-b11-scratch, `scratch/port-b11/`, into your scratch folder S: the contents of `units/` to `S/p19`, the rest to `S/p18`. Replace `/tmp/claude-0/s/555847949125/scratchpad` and the session id above by yours, but not in todo-*.md; `port-b11` in save.sh; `sm-b11-` in tree-new.sh. In push.sh and open.sh keep `sm-b11-` and `b11-` until plans, replies and third have landed, since their branches and folders are so named: let push.sh match both, and give open.sh a copy for your own units. save.sh leaves out files that end in .ts, so keep none there that you need. Bring worker.md and the head of later.md up to date. Start saveloop.sh by setsid; put pnpm-limit-b5.sh at /root/.local/bin/pnpm. What happened: `runs/todo-port-b11.md`.
- **No test runs that isn't needed** (item [1191](rulings/1191.md)): the rule stands at the head of `runs/worker.md`, and holds for the coordinator too. `pnpm check <folder>` or `pnpm once <file>`, not both on the same code; a hook refuses the rest (1224).
- **Every worker's prompt** names `runs/worker.md` first; a reader's, `read-brief.md` in `S/p19` as well. At most four workers and two test suites at once. `runs/ctx.sh` tells the context of all.
- **`runs/open.sh <unit>`** opens a pull request from `S/p19/b11-<unit>/pr.md` (first line "# title"); with a number as second word it brings that one's text up to date. **`runs/bg.sh <pr> <notice ids>`** lands it by item 1005 and closes the notices; start it a minute after a push. `after6.sh <first> <pr> <ids>` queues the next.
- Every commit that only its writer has read is read by somebody else before it merges; a reader's own mends too. A session merges its own pull requests, and leaves one that the permission check refuses.
- Arch alone numbers items and folds the canon: one line to it when a pull request has merged. [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md) names the present one.
- The packages of the main chain aren't changed (the list is in worker.md): what is needed there is a notice. `edge/words` and `app/plane` are shared.

## Learned here

- **Nearly every unit's first reader found something real:** a day told that one project's document alone says (1152), a way round the reset link (1159), untrue sentences (1155), a hint at a hidden project (1160). A mend is read again too.
- **A design read before any code** (unit 7) took out several faults cheaply; one would have shown a document's words to people it wasn't shared with.
- **"Built already" is checked against the code, package by package:** 6 of some 340 weren't, and several proofs were wrong though the notice could close. A notice listed for its old title alone may ask more: read it whole.
- **Two workers in one worktree see each other's uncommitted edits.** Give each its own, or say which files are whose, and commit by file name.
- **A branch stacked on another takes the lower one in by a merge** each time that one moves, and main once it has landed. Its pull request shows the lower one's changes until then. It lands behind it.
- **A list of who must act ages:** `slice/assistant` came onto main after `n3127b7gv` was written, and stood in its way unseen.
- **Look at `pnpm-lock.yaml` before a commit:** an install here once dropped 970 lines of it, every platform's build tools (mended in 1153). It holds only the links that a changed package.json asks for.
- `pnpm check` of six packages at once ran out of time: a few at a time.
- **Hand every changed binding of a program to `dist/bundler`** (`src/programs.ts`): else `ci` alone finds it.
- **Where reader after reader finds faults in what is kept, taken or worded, one rule and a table replace the patches,** and the code is held against it (1085, 1089, 1108, 1110).
- **Redaction is mended by construction** (Arch): a copy holds only what the reader reached and judged; the rest is left out, or the file refused with its reason.
- **The canon joins a new flaw notice into an open one on the same item:** before closing, look whether others stand in it; raise what waits for a later unit on another item.
- A test world that doesn't store each call's writes before the next (`apart`, as in slice/escalation) runs past 30 s in `ci` alone.
- A contract at 99,9xx bytes takes no more words: shorten first (time, money, norms, contradiction, capture, intake/text).
- A branch stacked on packages that wait is landed without them by taking its files onto a new branch from main. The branches claude/six-* are history.
- **Closing a notice can close another that was joined into it** (`nfzahd6gp` held two): look at its "from" lines before a merge, and raise the one that stays on an item of its own first.
- **Open a pull request only when it is to land:** each push to an open one runs `ci`, and one low in the tiers runs nearly every suite. Order the landings so that the lowest runs once.
- The formatter holds Markdown under `packages/` too.
- `contract.ts` of `slice/plans` has 99,452 bytes: shorten first.
