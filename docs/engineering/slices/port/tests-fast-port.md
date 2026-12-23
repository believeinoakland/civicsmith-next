# Tests that cost less, and are retried in parts

Harvest map §6 items 121, 123 and 416; canon `6arkxn`. How parts work: `tools/build-cache/README.md`. No package's contract changed, and the canon was not folded.

**Not done:** the figures from `ci` on this branch. The task asks for them on "this very pull request", but the branch has none and the task forbids me to open one. I asked the coordinator and had no answer. The branch is pushed. Whoever opens the pull request takes them (see "Still to measure").

## What was done

- **The cause of most of the time was in `kernel/store`, not in `tools/workers-test`.** For every table it made, a start read the whole schema twice, and added `write_order` afterwards, which makes SQLite read its whole schema again. Every case starts some hundreds of tables. Now a statement that only adds is checked by what it added, and `write_order` is made with the table. This also shortens a team's own first start.
- **Eleven suites run in parts** (five of them since the verifier's findings; see "Fixes"), each a task that passes, fails and is kept by itself: `slice/inquiry` 7, `slice/import` 7, `slice/following` 6, `slice/steps` 5, `intake/capture` 6, `found/formats` 7, `slice/operations` 6, and `slice/contradiction`, `case-drafts`, `docket` and `registers` 5 each, counting `test`, which runs whatever is in no part. A new test file runs there by itself.
- **A part's inputs** leave out only the other parts' tests. `src/reaches.ts` checks this: a part that leaves out something it may rest on makes its package run every time, with a warning.
- **Other causes mended:** SHA-256 in `kernel/grammar` (about twice as fast on a large file) and its reading of front matter; `found/civil-time` no longer asks the runtime about UTC; its tests make one calendar reader per zone.
- **What a run prints:** `ci` prints a line per suite, then the failures and totals; the whole log is the run's file `output`, for 7 days. A failing case in workerd now names its own file and line, which it never did.
- **One task per processor** on workers' machines too, as `ci` had. Turborepo's ten at once slowed suites about threefold here.

## Measured

On this machine unless it says `ci`. The two differ in speed, so compare a column only with itself.

| | Before | After |
|---|---|---|
| Six cases of `slice/inquiry` (`kinds`) | 38.0 s | 5.9 s |
| `slice/import`, whole | 459 s in `ci` | 153 s |
| `slice/inquiry` | 456 s in `ci` | 130 s |
| `slice/steps` | 444 s in `ci` | 82 s |
| `slice/following` | 384 s in `ci` | 124 s |
| `intake/capture` | 334 s in `ci` | 201 s, before the faster SHA-256 |
| `found/calc`, its heap measurement | 104 s | 17 s |
| `found/civil-time`, `values.test.ts` | 172 s in `ci`, busy | 24 s |
| Retry after one failure in `slice/import` | its whole suite: 461 s in `ci` | 38 s for the part, 44 s for the command |

- **The retry** was tried by changing the slowest cases file, `bringing`: 71 tasks, 56 from the cache, 15 ran (14 type checks and the one part).
- **A full run, before:** 28.1 minutes for 58 tasks run in `ci` (51407594794). **After: not measured.**
- `found/formats` is no faster in itself: its time is real reading of very large documents, many times over. Its parts run side by side; the longest, `pictures`, takes 169 s alone.

## Tests

All that were there are kept: the counts per package are the same as in `ci`'s logs, but for those added (`found/formats` 573, `slice/inquiry` 103, `slice/import` 93, `slice/steps` 102). None dropped, no assertion changed.

- **Moved:** nine tests of `found/formats`' `many` and `stretches` are now in four files, so that they can be parts.
- **Added:** 4 in `tools/build-cache/test/parts.test.ts` (one of 12 cases), 1 for the line per suite, 1 in `tools/workers-test`, 1 case in `kernel/store` and 2 more refusals in another.
- **Changed limit:** the pictures tests had 300 s by the clock, and one took 294 s here beside others. A reading that hangs is now ended by the processor's time it has taken, so load doesn't count (`56px7a`; V7 below).
- **Run:** the ten changed packages by `pnpm check` (109 tasks, 0 failed), then `tools/build-cache` and `test:pictures` again after later changes to them. `found/calc` was changed only through `found/civil-time`; its tests as a whole have not run. Nothing above the changed packages has run: `ci` will run nearly every suite once.

## Decisions

- **Parts are named, not numbered,** so a failure says what failed. Cost: a package's `turbo.json` names the other parts in each part, about 8 lines a part.
- **Parts are asked for by the command, not by Turborepo's `with`,** so that one can be run without the others. `pnpm exec turbo run test` would therefore miss them; the README already forbids it.
- **`write_order` is now a new table's first column;** in a table made before, it stays where it was. Everything reads it by name. A statement written in a form not recognised gets the column afterwards, as before.
- **The cases near the 30-second limit:** the one I could identify in the failed logs (`slice/inquiry`, "one question holds so many legs") already yields between acts. It took 28 s, and 27 s when profiled after the store's change, before the faster SHA-256; I did not time it alone again. I found no log of the other two failures by that message.

## Several jobs side by side, weighed and not done

- **For:** the repository is public, so standard runners cost nothing, and a full run would wait less.
- **Against:** each job spends about 38 s before its first test. GitHub's Free plan runs 20 jobs at once for the whole account, so eight units of four jobs would queue (I could not read the account's plan). Dividing by what is missing from the cache needs a first job that decides, or a task could fall to none.
- **Recommendation:** look at the first full run. If it still takes over about 12 minutes, divide it in two.

**A larger runner, for Bob (none turned on):** Linux with 8 processors costs $0.022 a minute, 16 cost $0.042. They are never free, even for a public repository, and are offered only to organizations on the Team or Enterprise plan; this repository belongs to a personal account, so it can't use one today.

## Still to measure, on the pull request

1. The first run: its minutes, and the totals' `slowest` line; split any part that still takes over 60 s, those of `found/formats` apart.
2. Push a change to one small package, and note what came from the cache.

## Contract changes, notices, questions

No contract changed. No question for Bob. I took no notices: `kernel/grammar`, `kernel/store`, `intake/capture`, `slice/following`, `slice/import` and `slice/inquiry` have some open (31 in all), which I did not read; they are for those packages' own units.

## Fixes

The blind verifier's findings (`tests-fast-verify.md`): nine fixed, and one (V6) fixed but for a figure that needs the pull request; none rejected. No contract changed.

- **V1, fixed:** only `test/<part>.test.ts` is now taken for a part's own, so a like-named file in a deeper folder keeps its package from being kept, with the warning. Tested with one that is made to fail.
- **V2, fixed:** `<package>#test` asks for that package's parts too. Tested.
- **V3, fixed:** cancelled tests count as failures in a suite's line. Tested.
- **V4, fixed in the code, so the contract needs no word:** `write_order` is made with the table only where the outstanding migrations do nothing but make and alter it. Where one writes rows, or names that column, it is added after them, as before. Tested in one step and in two.
- **V5, fixed:** exclusions from the root, and of a whole folder, are matched; a name made from values is recognised by its joined or unfinished ending, and its values are looked for as words, in quotes or not. Where none is found, every test counts. Five cases added; the README states what is still not seen.
- **V6, fixed but for the full run:** the five suites are split; figures below. In `slice/operations` the cases imported helpers from each other's files, which the check refused, so those five helpers moved to `test/workers/acts.ts`; no case changed. The full run needs the pull request, and no suite may be run whole here for a figure. The retry's two figures in the table are from different machines and prove no ratio.
- **V7, fixed:** the limit by the clock is gone. `support/small-heap.ts` ends a reading after 900 s of the processor's time, which waiting for other work doesn't use up. Tested with a limit of 1 s. `stretches.test.ts` has one limit of 300 s by the clock, from before this change; its test took 63 s beside others, and I left it.
- **V8, fixed:** `continue-on-error` on the upload. Tested by reading the workflow; not tried on GitHub.
- **V9, fixed:** a long failure names the run's file `output` in `ci`, and the run's whole log elsewhere. Tested.
- **V10, fixed:** the three texts give the reason for the present form alone.

**Measured** in one run on this machine, four tasks at a time (107 tasks, 7.7 minutes, 0 failed). "Before" is a `ci` run of 23 December (51415144214; `operations` was not among its slowest eight). The two machines differ, so the columns give no ratio.

| | Before, whole, in `ci` | After, here: longest task | After, here: all its tasks together |
|---|---|---|---|
| `slice/contradiction` | 408 s | 53 s | 134 s |
| `slice/case-drafts` | 393 s | 28 s | 89 s |
| `slice/docket` | 387 s | 60 s | 138 s |
| `slice/registers` | 362 s | 45 s | 132 s |
| `slice/operations` | not listed | 61 s | 128 s |

The counts of tests in the five are what they were in `ci` (84, 83, 88, 112, 137).

**Run:** type checks and tests of the ten packages changed since the verifier's report. Main was merged in once, before them. The packages above `kernel/store` have not run on its new code, but for these five; `ci` will.

**Found beside this:** `biome check` refuses five casts to a handle's type in `packages/slice/registers/src/items.ts`, which is main's and untouched here. `ci` looks only at changed files, so it will refuse the next change to that file.

**Contract changes:** none. **Questions for Bob:** none.

## What a test rests on (harvest map §6 item 438)

Bob's two sentences of 23 December are in `../../../harvest/rulings/438.md`. How it is built is in `tools/build-cache/README.md`; this says what was decided and found.

**The rule.** A new task, `beneath`, takes the place of `code`. Before a run `src/beneath.ts` writes in each package a list of what counts beneath it, with a digest of each thing, and Turborepo counts that file. `src/values.ts` loads every contract in a program of its own and writes down the values it gives. All 109 load in plain Node; the whole takes 4 s a run.

| A change | Whose tests run |
|---|---|
| the code of `kernel/store`, its contract as it was | 4 packages (`since`, dry): its own; and those of `edge/words`, `dist/bundler` and one part of `app/plane`, which read every package's code and declare it |
| its contract, a comment too | 73 packages: its own, and those of every package that the contract reaches |
| a profile of Oakland's (what broke `slice/following` that day) | 86 packages: those of every package that `found/jurisdictions`' contract reaches: its functions answer with that data, found by the type it is exported under |
| the table of Oakland's addresses | `found/jurisdictions`' own: it stands behind a function, as code does |
| `tools/workers-test` | 66 packages: those of every package that uses it |

**`ci`** takes the tests whose list or own files differ from main's, and no longer all that rest on a changed package. Type checks still follow the code beneath, since the compiler reads it.

**The walk** is `pnpm walk`, and every test `pnpm test:all`. `e2e/journeys` has no `test` script any more, so neither `ci` nor `pnpm check` can run it. Nothing was walked here. Both are named in the release's steps (`packages/dist/bundler/CLAUDE.md`, `../contracts/dist.md`). `dist/bundler`'s `contract.ts` has no list of steps, only that a release is cut from a passing main line (`6p2xrn`), so it is unchanged.

**The passes carried over.** Each entry ends with a note of the hash and the commit it was taken from. Two things to know:

- `tools/workers-test` changed on this branch, and by the rule a shared tool runs everything again. As the task asks, that didn't stop a pass from being carried; each note says so. Many packages have passed here on the changed tool.
- Main's last commit held no pass for some packages, so the commits since the cache began were looked through too, for the same package over the same contracts.

**Where it stands:** of 165 test tasks 152 now have a pass under their new hash: 125 carried over, the rest run here, once, with no failure at the end (the first run failed one new test of this tool's, which read a comment of `ci.yml` as a command). Run here were the packages whose own files this branch changes and that held no pass (`app/plane`, `slice/import`, `slice/inquiry`, `slice/steps`, `tools/build-cache`), two that read files of other packages (`edge/words`, `tool/case-checker`), and three for which no pass was held anywhere (`tools/checks`, `found/redaction`, `slice/case-document`).

Of the other 13, `ui/feed` has no test, and 12 packages count the programs of the machine, so no pass made here can serve `ci`: `dist/ai-list`, `dist/bundler`, `fleet/ai-tester`, `archive-worker`, `browser`, `file-scanner`, `provider-programs`, `found/formats-container`, `found/signatures`, `slice/seal-format`, `tool/browser-capture` and `ui/shell`. `ci` carries over by itself those that its own runs of main passed on the same programs, and runs the rest; `dist/bundler` runs in any case, since it reads the code of `kernel/store`. That part has not been seen in `ci`: look at the totals of the pull request's first run.

**Tests:** none dropped. Added: `beneath.test.ts` (3, one of 15 cases), `carry.test.ts` (1), `walk.test.ts` (1), two in `cli.test.ts`, one in `workflow.test.ts`, one case in `parts.test.ts`. Changed because the rule did: three cases in `passes.test.ts` (code beneath no longer runs a test, a comment in a contract does), one test there and one in `reaches.test.ts` (a file declared outside counts for its own package alone), and one case in `parts.test.ts` (a part needn't declare what only another part's test reads).

**Decisions.** (1) Values are loaded and not read from the text: exact, against running the contracts' modules before each run. A first try that followed constants through the text counted hundreds of functions, and was removed. (2) A contract that doesn't load counts all of its package's code. (3) `test/names.test.ts` of `app/plane` is a part of its own, so that the rest of that package follows the rule. (4) `pnpm test:all` counts all the code beneath, so it runs again only what hasn't passed on exactly that.

**Left open:** a constant that isn't exported, or is of a type the contract doesn't name, isn't seen, nor is what an op keeps in private fields.

**Contract changes:** none. **The canon:** `6arkxn`, `z0v3vz` and `axb1ex` folded (`cme7x4340`, `fold-438.json`). **Notices:** the fold raised `nb4zzktph` on `e2e/journeys`, which this change meets: whoever lands it closes it. **Questions for Bob:** none.
