# Running units

How a package is built stands in [`BUILDERS.md`](BUILDERS.md). This page is for the session that coordinates: which way a unit goes, how it is run, and what has been learned.

## The route

Whoever launches a unit applies this (Bob, harvest map §6 items 486, 489 and 528):

1. **A package to be written, new or anew, whose `contract.ts` passes 100,000 bytes is split first.** The split is drawn on paper by [`DESIGN-BRIEF.md`](../../slices/contracts/DESIGN-BRIEF.md), and Bob sees it before anything is built. A small mend to a package that large goes by the workflow as it is.
2. **Every unit goes by the workflow,** and lands by itself. A unit that builds a package builds that one alone.
3. **If it returns `failed: 'COMPACTED'`,** nothing it made is used: its branch is left alone and its pull request, if any, closed. The package is split again, and the smaller ones are built from `main`, on new branches, without the old code; a unit that builds no package is divided. `UNCHECKED` is a failure too: its text says what to do.
4. **A unit changes at most five packages;** a wider change is divided. Two of the 13 compacted jobs changed many packages at once.

## Running a workflow

`units.js` runs chains of units, each landed by its own pull request. A unit says which it is:

- **`check: 'blind'`,** for a new package or a change to what a package promises: one worker builds, another checks it blind against the canon and the contract, a third fixes, a fourth lands. The checker writes its own findings first, and only then reads the builder's account and judges its tradeoffs and open points (`BUILDERS.md`, rule 7).
- **`check: 'halves'`,** for the same where the package is large (below): two blind checkers, and two fixers in line where they find more than 30 faults.
- **`check: 'none'`,** for a tool, a small fix or notices: one worker builds and lands.

Arguments used so far are in `../../slices/workflows/`; those from before 23 December say no `check`, so give one. `level.js` is history: it isn't kept in step.

**What the prompts hold every worker to** (Bob, harvest map §6 items 439, 440 and 447): every test, check, measurement and deployment is worth its cost, by something necessary that nothing else gives; a test that has passed isn't run again without cause; a measurement is proposed to him first; the program is walked only when everything is built and every notice settled. A test is written only when it proves something nothing else proves (canon `2nzkzj`), and a lacking test is no finding of the blind check. No worker writes a build or check report for the repository: findings pass to the fixer through the workflow, the builder's `account.md` and each checker's `findings.md` stay in the unit's scratch folder, and what lasts is the pull request's description, the unit's page of what is owed, and a ruling where something was decided. The coordinator takes the ruling's text from the description.

To run one: put your scratchpad path, commit trailer and session link in a copy of the arguments, make the worktree of each chain's first unit from `origin/main` (`git worktree add --no-track -b`, then `pnpm install`), write the script with `python3 mk.py units.js <args.json> <out.js> <name> "<description>"`, and run Workflow with `scriptPath` set to it. To try a change to the script, run it dry with stand-ins for `agent` and `parallel`.

**After every worker a short step reads its transcript** with `tools/checks/src/compacted.ts` and finds it by a mark in the worker's prompt, which `mk.py` makes the run's own. Pushes that mend a pull request and auto-merge wait for it, so nothing lands unread; no worker turns auto-merge on. The check is one step; only after its OK does a second one push and turn auto-merge on, each a call by itself with the pull request's number written out, and its prompt gives Bob's standing permission of 24 December to merge everything related to Civicsmith development. Where GitHub answers that the pull request "is in clean status", nothing is left to wait for, and the step merges it itself. Any other call that is refused is left alone and told of after "Letting it out:" in what the unit returns: then merge with `merged.sh`, unless it was the push of a mend, which the pull request then still lacks.

**A change of the same imports in many packages** goes by `node move-imports.mjs <repo> [--write] [<tier/name>...]`, which takes each item from the new name that passes it on, with the manifests and references; without `--write` it only prints. What it marks `ODD`, and a contract taken whole (`import type * as`), is done by hand (456).

**What `read` names:** what the unit needs and its contract doesn't say, by the section. The package's rows of what is owed, its contract, its canon entries and the items it uses are in the prompt already. Old port and verify reports are history: `OWED.md` points to the part that still matters. For a package of screens: `contracts/ui-shell.md` ("The form every screen package keeps"), its own section of `survey/j-interface.md`, `port/e-words-port.md` ("How a slice still to be built adds its own"), rulings 431, 455 and 471, and its screens' entries.

## A large package

A package is large when its `contract.ts` passes 75,000 bytes (harvest map §6 items 472 and 473); past 100,000 it is split ("The route"). A smaller one that uses many packages may be large too. A `ui/` package's contract says little of its size: it keeps one writer and one checker (`ui/entry` ended at 673,000 tokens, so divide its like).

- **Checked in halves:** `check: 'halves'` with `halves`, two texts that name sections of `contract.ts` by their section lines, never by line number (one checker stopped short where a number fell between two), about equal in bytes and in canon entries, every section in exactly one. The first also checks what crosses them.
- **Written in parts:** `parts`, likewise: two. The writers follow each other on one branch, each leaving `left.md`.
- **What a checker left goes to another.** A unit that returns `failed: 'verify'` still has a part unchecked.
- **Already written:** `from: 'check'` starts at the check, with the builder's account in `left.md`.

## Waiting

No worker waits for `ci`, another unit, a notice or a merge: a worker that sleeps holds its whole context, and pays for it again whenever the cache lapses. It pushes, leaves `left.md` in its scratch folder, and ends. The session starts a fresh one when it can go on:

- **A unit that returned `landed` with a pull request:** run `bash merged.sh <pull request> <ids of the notices it met>` in the background, with the longest timeout. It costs nothing while it waits, merges where auto-merge doesn't fire, and closes the notices. It merges by itself as soon as `ci` passes, so start it only once the unit's own workflow has returned: 509 was merged before its worker had ended. After "CI FAILED" or "CONFLICT", run the unit again with `from: 'mend'` and `pr`, then `merged.sh` again.
- **Several at once:** `python3 land.py <transcripts' folder> <workflow id>:<label of its last worker>:<branch>[:after=<branch>] ...`, in the background, merges them one at a time by `merged.sh`, and prints and leaves alone each that was compacted or says that it waits. Whoever coordinates reads why one waits, and then merges it by `merged.sh` or mends what it waits for.
- **"WAITS TO LAND":** an open pull request holds a unit back only if it changes code in a package that the unit changes too (`app/plane` and `edge/words` among them), or is the one named in `after`; documents alone, and those left open on purpose, hold nobody. Once what it names has merged, run the unit with `from: 'land'`. A known fault that it names is mended first, with `from: 'build'` as below and the fault in `left.md`; if a question to Bob holds it, after his answer.
- **"WAITS":** likewise with `from: 'build'` (and `part`, the number it names, or the last if it names none, where the writing is divided), and after it the rest of its chain, which stopped there. A builder that has written everything and still ends so has skipped its check: then run `from: 'check'`.

These runs take the same arguments, cut to the units that go on.

## The session that coordinates

How Bob works with it, and what he has asked of it:

- He is an experienced architect. Say plainly what is wrong and what it costs, give a view, push back. Plain words, short reports, no list of keys. He edits no file and types no command: give exact clicks. Say what was checked and what was only produced.
- **He wants to be told of failures and changes of plan, plainly,** and watches how long steps run. Look at a step that has run for an hour before he does, and tell him why.
- He decides what is built, and when (313). Put nothing off. Only what he typed is his: look at the canon, his rulings and the old log before asking him (208, 243), and raise what is his by the root `CLAUDE.md`, "Questions for Bob". **While he is away** (494, from 24 December until he is back) follow your own recommendation, and in the same step raise a question in the viewer: the issue, the options, what was decided and why, how to undo it, and last "Do you agree, Bob?" Bob, 25 December 2026, typed to Port #16: "I'm going to be away from my computer for an extended period. Keep development moving. If you face a question that you would normally need my input on, you have my permission to decide based on your recommendation. But when you do, add the issue to the viewer questions list with context, the full set of options considered, and the option you chose. The question for these entries should be "Do you agree, Bob?" [...] Remain careful about filling your context when you can avoid doing so through the use of workers rather than doing the work yourself."
- **Building keeps its momentum** (488): it goes on while flaws in the process are found and mended.
- **Keep your own session small.** Use workers wherever that is reasonable, on Opus at medium effort, for whole jobs. Send them paths; a worker returns at most 10 lines, and only when done, stuck or stopped; the rest is in files. Start few units, each sized so that its chain ends well before half your context, and replace yourself at about half (391; `docs/harvest/NEXT-SESSION-PROMPT.md`). Only one porting session works at a time.
- **What a worker can do, the session doesn't do itself.** Bob, 24 December 2026, typed to Port #13: "anything Port can do in a worker rather than in it's own context extends the life of the session", since a refresh waits for all that runs. Port #13's session was filled, by its own account, by writing and trying scripts, by reading whole drawings, contracts, pull requests' descriptions and the handoff, by small mends made by hand, and by some 25 notices of pull requests answered one by one, each about 2,500 tokens, which come even where the worker unsubscribes at once. So each of these is a worker's job, which returns at most 10 lines: preparing a run (worktrees, arguments, scripts), reading what workers returned, small mends, records, landing.
- **A handoff lands while the last jobs still run,** and names them, so that the next session starts at once. The two sessions don't write to each other, which would fill both: how a job ended is read from GitHub.
- **Settle the open notices on a unit's packages, and on the items they use of others, before you start it** (`canon notices --below`). No job begins while a notice is open that will change an item its packages use of a contract beneath them: that change goes first, or the unit's page says why it waits (item 1442). Whoever hands out a unit runs the command, and puts what it named, and what was decided of each, at the head of the brief.
- **Waves can overlap:** writing needs contracts alone, and the machine is idle while workers write. A chain may start writing on a finished branch that isn't on `main` yet, and a landing may go beside another where they share no package. That kept eight workers busy while the landings went one by one.
- Technical questions are yours (208, 243, 309): each is an item of harvest map §6, numbered by the discussion session first. What a unit decided is in its pull request's description, worded for one.
- **Usage isn't held back.** Bob, 24 December 2026, typed to Port #14: "don't worry about running out of tokens prematurely"; he has more than one account. At about 90% of an account's quota, "we'll stop all development here and move to the next account." So work is neither slowed nor shrunk to save usage, and by then everything is pushed or merged and the handoff is on `main`.
- **A question doesn't stop the work.** Bob, 24 December 2026, typed to Port #13, which had waited two hours on one: "I was expecting you to be doing real work while I was away from my computer. BUt I come back to find that you're halted waiting on something you should have been able to figure out yourself (or at least put aside for the time being while you do other productiive work)."
- **No known flaws** (525, 531, 557). Bob, 25 December 2026: "We're not going to commit with known flaws, etc." A flaw found is mended while its job is open (533).
- **Merging needs no word from him** (542).
- **When a question's text is revised with him in chat,** the viewer gets the current text after each round. Beside a question's key, say what it asks, with its link in the viewer.
- **No test, check, gate, walk or report that he hasn't asked for** (439, 440, 447). Where something seems to need one, ask him in one line and don't build it. Merged work on `main` is taken as passing (311). Code and canon are kept in step by process, not by cross-checks (122).
- **Where rulings, terms or requirements contradict each other, the latest governs:** date both sides, and raise only what dates can't settle.
- **What a rule of process says stands here, in BUILDERS.md or in a skill,** and handoffs carry only state (488).

## Lessons

- **A step that the permission check refuses is left alone and told of** (item 491): not done in smaller steps, with another tool or by a script. A worker did so once, and the whole unit waited for Bob's word. Say it in every worker's prompt. A refused merge is the exception for the coordinating session, never for the worker: it merges by itself, without asking Bob, once `ci` and the check for compaction have passed and no known fault stands (item 542).
- **Tell every screen unit of the design** (item 471): its screens' drawings in `docs/development/ux-substrate/` of the old repository, named in `read`, drawn by `tools/design/draw.mjs` and set beside the screen as built. The first entry screens' units were told only of the old code, the words and the canon, and the screens had to be rebuilt.
- **Look at any unit that hasn't merged half an hour after it was ready.** What stands in its way is often small, and everything above it waits.
- **Every pull request costs the coordinator a long notice,** even when unsubscribed at once. Make units fewer and larger, and answer such notices in a few words.
- **A running workflow takes no messages.** Put everything in the prompt, the words that this is Bob's approved plan among them: without them a fixer once declined its task.
- **Give each agent its own scratch folder,** and keep your scripts where no agent writes. A worker's script once stood in the place of the coordinator's and was run.
- One worktree a branch, removed only after its workflow has ended. A stray `.claude/worktrees/*` with its own `biome.json` stops Biome at the root. On a merge, rebuild `tsconfig.json`'s references from both sides and regenerate `pnpm-lock.yaml` with `pnpm install`.
- The container has four processors: eight workers at once are the most, fewer where they run suites. Ten brought the load to 18.
- **Whole checks at once run the machine out of memory,** and then tests fail falsely ("storage operation exceeded timeout") or hang. Let two or three `pnpm check` run at once, by a lock.
- **A script that pushes branches leaves alone each that has an open pull request:** auto-merge would land commits that nobody has checked. 577 and 606 came of pushing or merging while the unit's workflow still ran.
- **Push running branches before a session might end:** agents commit and don't push. Before a move to another account, push every branch. The scratch folder, with its arguments, accounts and `left.md`, goes to `claude/p<N>-scratch` by itself all along (Bob, 26 December 2026).
- **A workflow can't be told to stop after its current unit.** Near the end of a quota, watch its journal and stop it as the next unit starts.
- **The auto mode classifier refuses a worker's auto-merge now and then.** The worker leaves it; the coordinator then merges with `merged.sh` (542).
- A workflow's saved output can be cut: read each unit's pull request.
- The blind check finds leaks of sight in almost every new package. Keep asking for them, and for the opposite fault. A layer's finding sometimes needs a change in the core below it: make it there once.
- New code has been larger than the old. Size a package by that.
- `ci`'s runner is several times slower than the container: a test near the 30 s storage limit fails there only. Thousands of writes in one Durable Object call run as one transaction, so yield to a timer every hundred. Measure before calling a failure a flake.
- **A test that has passed isn't run again,** here or in `ci`: `pnpm check <folder>` and a package's own `test` script go through one cache (`tools/build-cache`, harvest map §6 item 416). The totals say what came from it, and name a package whose script goes past it or that reads what it doesn't declare: mend that in the same unit. A run that says "CUT OFF" has shown nothing. A package's tests rest on its own files and on the items it uses of the contracts beneath it (item 447), so a contract is changed only where it must be (its comments don't count, item 470); and a package that takes a contract whole (`import * as ops`, handed on as it is) rests on all of it. The walk of the whole program (`pnpm walk`) and the run of every test (`pnpm test:all`) are made when asked for and before a release, never for a unit. Merging main into a branch, and pushing twice where once would do, are what still cost runs.
- `NODE_OPTIONS` on this machine raises Node's memory and hides failures that a small heap would show: the command above runs tests without it.
- When merging main turns a test's "undetermined" into an answer, read the change below before suspecting the unit.
- **A worker once sent requests under a browser's name after a site refused it** (V12 in `s-place-data-port.md`), so the prompt now forbids it.
- **Pull requests that change code in the same package land one at a time,** the one the most packages rest on first; the others land side by side. On 23 December several that touched each other landed together: each merge put the others in conflict or behind, and each went through `ci` again, for hours. On 24 December every unit waited for any open pull request, and four finished ones stopped in one evening for others they had nothing in common with, each needing a new run.
- **A script that merges heeds a worker's "WAITS TO LAND",** and not only the compaction check and `ci`: pull requests 446 and 459 were merged past one, the second after the script had been told to let some reasons through. `land.py` lets none through.
- **A package rewritten behind the same contract doesn't rerun its users' tests, so `main` can hold a failing test unseen.** 445 found one in `intake/capture`, and behind it a fault of the program: `begin_upload` took any words for the kind of a browser's copy. So a failure that `main` has too is read as a possible fault, and mended. 582 left some so too: whoever changes a behavior behind an unchanged contract runs the tests of the packages that use the changed item before the pull request.
- **A watcher's last command never hides a failure:** run `merged.sh` alone, or keep its exit code and end with it. 687 was told as merged when `ci` had failed, since the command after `merged.sh` succeeded.
- **Nobody cancels a run,** which loses the tasks under way.
- **A test that depends on a random gap, the order of random ids or a clock is mended at its cause,** with the bad draw held fixed to show it. Running it again until it passes only hands it to the next unit.
- **What a unit met, owes or is owed goes in a file of its own,** `../../slices/port/owed/<unit>.md`. `OWED.md` is the records worker's alone: while every unit edited it, every merge made a conflict.
- **Open notices are cleared in batches** (item 448): one worker and one pull request for several related packages of a tier, those that ask nothing closed first, and a package that holds its batch up taken out.
- **No unit's code merges past an open notice** on its own packages or on the items they use of others (`canon notices --below`, item 440). Settle those first, or the unit can't land. During the port alone, it may land past a notice on a flaw, or on a changed requirement, that it doesn't touch and that can't be met at once (item 533; its reading for requirements is the session's, 25 December, for Bob to overturn).
- **A unit that writes a wrong statement because of a flaw elsewhere touches that flaw,** so it doesn't land past it (533): take the act that writes it out, and land the rest. 512 did so with "Hold an order as an obligation".
- **Before a pull request is opened, `canon package-keys --check --since origin/main` runs over every package the branch touches,** a test file or a manifest included, since `ci` compares them all. 499 failed so, and 503 would have.
- **A unit that adds a type of codes to a contract runs the tests of `packages/edge/words` before its pull request,** since they hold every code to its words. 599 and 660 failed `ci` so.
- **A new handle type in a contract of the kernel also goes into the two lists of `tools/lint/handles.grit`.** 503 failed so.
- **Units whose branches settle each other's notices wait in a circle,** since none can pass that gate first. Join them on one branch and land them as one pull request (343 joined five).
- **A merge that changes a contract of the kernel raises a notice for each user of each item:** 296 from one merge on 24 December. So gather such changes in one unit, and have whoever settles the notices read each changed item once, not once for each package.
- **Where a compacted builder's lines stand between others', take them off first** (item 495): with the merge's diff reversed (`git diff <merge> <merge>^1 | git apply -3`, which is reversed already, so without `-R`), by a worker who writes a list of what is now missing, by contract item. The writer gets that list and the ban on the old code.
- **Size a unit by what must be read as well as by its contract.** The old Word and Excel readers have a contract of 63 KB and five published file formats behind them, and their writer was compacted at 950,000 tokens; the providers' programs, each to be got and run, took their writer to 833,000.
- **A point added to a finished package is designed against the whole contract first** (item 496, condition 3). One brought three of the docket's four serious faults: it asked its question of a document's bytes, and not of one sending.
- **The workflow turns auto-merge on even where a lander's answer begins with "UNCHECKED CHANGES"** (854, 858). So look at once, turn it off (`gh api -X DELETE repos/believeinoakland/civicsmith-next/pulls/<n>/ccr/auto_merge`), read the change, and then merge.
- **A test that makes many calls of a Durable Object in one** stores each call's writes before the next (`state.storage.sync()`): otherwise they are one transaction, which `ci`'s slow runner doesn't finish in time (860).
- **Watch a new check in its first live run.** Claude Code indents a workflow's prompt, which broke the compaction check until pull request 385.
