## How it is run

- **Take the scratch over** from claude/port-b15-scratch, `scratch/port-b15/`, into your scratch folder S: the contents of `units/` to `S/p19`, the rest to `S/p18`. Replace `/tmp/claude-0/s/149517234607/scratchpad` and the session id above by yours, but not in todo-*.md; `port-b15` in save.sh; `sm-b15` in tree-new.sh; `sm-b1[345]` in push.sh by one that has yours too. `open15.sh` opens the branches of sm-b15 (`open14.sh` those of sm-b14): make a copy for your own. Outside `runs/`, save.sh keeps only .md, .txt, .patch and .diff, so no script or picture of a unit is there. Bring worker.md and the head of later.md up to date. Start saveloop.sh by setsid; put `runs/pnpm-limit-b5.sh` at /root/.local/bin/pnpm. What happened: `runs/todo-port-b15.md`.
- **No test runs that isn't needed** (item [1191](rulings/1191.md)): the rule stands at the head of `runs/worker.md`, and holds for the coordinator too. Four runs were avoidable on 30 December, each told to Arch: a suite run again before all its failures were read, and three times a slip in a new case's made-up values. So: before a new case first runs, hold every made-up answer against its type, field by field; gather all mends of a package, its reader's too; then one run. By Arch #33: new cases go into a small test file of their own, which runs first, by `pnpm once`, once its types have passed; the package's other files run after it is green. A slip in a new case then costs seconds and not the suite, since a file that passed counts by itself (tools/build-cache/README.md, "The files of a suite"). No made-up value in a test is cast past its type. Where a file must hold old cases and new ones together, the pull request says why. A needless run is told to Arch in one line when it happens. `pnpm check <folder>` or `pnpm once <file>`; a hook refuses the rest. Main is taken in before the first run, never after.
- **Every worker's prompt** names `runs/worker.md` first; a reader's, `read-brief.md` in `S/p19` as well. At most four workers and two test suites at once. `runs/ctx.sh` tells the context of all.
- **`runs/open15.sh <unit>`** opens a pull request from `S/p19/b15-<unit>/pr.md` (first line "# title"); with a number as second word brings that one's text up to date. **`runs/bg.sh <pr> <notice ids>`** lands it by item 1005 and closes the notices (the ids by commas, nothing else); start it a minute after a push. `after6.sh <first> <pr> <ids>` queues the next. Start it by the Bash tool with run_in_background: one started with `&` dies with its shell. `joinlow.py` and `joinui.py` join several descriptions into one.
- Every commit that only its writer has read is read by somebody else before it merges; a reader's own mends too. A session merges its own pull requests, and leaves one that the permission check refuses.
- Arch alone numbers items and folds the canon: one line to it when a pull request has merged. It is Arch #33 (`session_012hdw2UzW88ENrdk9TnxQ8e`), or whom [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md) names.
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
