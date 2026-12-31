# A pass is dropped only where the changed file bears on it, and one group of suites runs at a time

Two changes in `tools/build-cache` alone (item 1321), and a third small one by Arch (at the end). No suite of any package runs again for them: `suite.ts`, `parts.ts`, `turbo.json` and every hash are as they were.

**What changed**

- `watchOf` names the files that changed, came or went since a run began, where it said only whether any had. `src/bears.ts` (new) tells whether such a file bears on a task or on a test file that runs by itself.
- `src/turn.ts` (new): whoever has a suite to run on a worker's machine waits for its turn, which all worktrees of the main checkout share.
- The README tells what an edit during a run costs, and who waits. New: `test/bears.test.ts`, `test/turn.test.ts`. `test/changes.test.ts` and `test/beneath.test.ts` are brought up to lists of files, and `test/single.test.ts` has a case for decision 3.

**Decisions**

1. *A test's pass goes by what its hash rests on.* It is dropped for a file of its own package, a contract, a `package.json` or a shared tool beneath it, a file in `src/` that a contract it uses takes a type from, what it declares outside itself, and whatever belongs to no known package. It is kept when other code behind a contract beneath it is edited. Tradeoff: such a pass may have run on half-edited code beneath; its hash claims nothing of that code, and the same pass would stand if the edit had come a minute later.
2. *A type check's pass is dropped for any file of any package beneath it,* tests included, since its hash counts them, and for any file that one of those declares outside itself.
3. *A failure of a package's tests is remembered only where nothing at all changed.* For a suite that is as before; for one test file it is new, since it too may fail on code half written behind a contract. Tradeoff: some failures are forgotten and may run again; kept wrongly, one would bar a test from running on mended code.
4. *A list `.turbo/beneath` that another run in the same checkout wrote anew before this run's hashes were taken, also one put back since, counts as a changed file:* of its own package, and of whoever declares that package's whole folder, whose hash holds it. One written later bears on nothing that is planned, since the hashes hold the lists as they stood and no test reads one; so a run that waits for its turn costs the one before it no pass. Before Turborepo starts, the run puts its own lists back. *Carrying passes over, and the canon tool's own tests, stay at the whole.* The first looks once, seconds after the watch begins, and only for branches from before item 470; the second runs in `ci` alone. A hash that wasn't planned (the code changed before Turborepo began) also goes by the whole.
5. *Of a suite, the other test files keep their passes when one test file is edited.* The suite's own pass is dropped.
6. *`pnpm once` goes by the same rule.* It now also drops a pass when a contract beneath, or for a check program any `package.json`, was changed and put back, which it did not see before. A pass of the whole suite counts for one of its files only where nothing that the file rests on changed since the run began.
7. *The turn is an exclusive lock of SQLite, which Node brings (`node:sqlite`), on `.turbo/turn.db` beside the passes.* The system frees it when its process ends, by `SIGKILL` or a restart too, so a file left behind holds up nobody. Tradeoff: Node still calls the module experimental; `flock` would be a program of the machine.
8. *A run waits where it has a suite to run:* `check`, `part`, `these`, `all`, `walk`, `turbo run test`. Not `once` (two processes at most), a run with only type checks to do, a run whose suites have all passed, `canon` (it never runs on a worker's machine) or `ci`. Tradeoff: a type check of everything can still run beside a group of suites.
9. *Whoever waited looks everything up anew,* so what the other run passed isn't run twice, and edits made while waiting cost nothing. Tradeoff: the planning is done twice.
10. *A runner started by the one that has the turn is known by its line of parent processes* (`ps`), since Turborepo hands no variable on to a task.
11. *Children that outlive a runner killed by `SIGKILL` don't hold the turn.* Otherwise one that hung would hold everybody up. Tradeoff: they may run beside the next group until they end; they keep no pass.

**What a reader should weigh**

- Decision 1, the line between `src/` and the rest beneath a contract (`onTask` in `src/bears.ts`).
- Those who wait have no order among them: each asks once a second.
- A worktree whose branch lacks this change takes no turn until it takes main in.

## A third, small one, by Arch #36 (31 December 2026, 18:16 UTC)

**On a worker's machine half as many tasks run at once as it has processors.** `slice/assistant`, `counsel-packets`, `plan-replies` and `plans` were red twice with all four side by side, by "Durable Object storage operation exceeded timeout" alone; two at a time they pass. The lock alone wouldn't have mended that, since they stood in one group. One line in `src/cli.ts`; no option is new, and `ci` is as it was. *Tradeoff:* a list of light suites takes longer on a worker's machine. This goes beyond the two changes that Bob approved in his words; he is told of it.
