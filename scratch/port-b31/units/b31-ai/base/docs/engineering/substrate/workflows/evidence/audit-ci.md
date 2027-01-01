# CI audit: believeinoakland/civicsmith-next

Window: 22 Dec 2026 12:00 UTC to 24 Dec 00:51 UTC. 474 runs, 477 job executions (all logs read), 280 on pull requests, 194 on pushes to main. Read-only; nothing was run. Links: `https://github.com/believeinoakland/civicsmith-next/actions/runs/<run>`.

**Measured** = read from GitHub's timestamps or the logs. **Computed** = the cache's own fingerprint code (`beneath.ts`) applied by me to the merged trees of past runs, no test executed. **Inferred** = my reasoning.

"Test-seconds" are suite durations as logged, i.e. while up to 3 other suites ran beside them; they overstate what a suite costs alone.

## When each change reached main (UTC, 23 Dec)

| Merged | PR | Change |
|---|---|---|
| 17:39 | #314 | Shared cache of passes. Before it: "Remote caching disabled", every affected package ran every time |
| 21:17 | #330 | Tests rest on contracts, not the code beneath; slow suites split in parts (12 packages today); the walk leaves CI (items 416, 438) |
| 21:59 | #332 | Tests rest only on the contract *items* used (items 440, 447) |
| 22:14 | #333 | Passes don't expire; type checks still rest on code beneath (items 448, 449) |

Periods: **A** no cache (to 17:39), **B** cache, code beneath still counts (17:39-21:17), **C** all changes (from 21:17). C is only 3.6 hours: 28 PR runs, 15 of which reached the packages step. The later periods are small samples of different work, so the medians are not like-for-like. Section 2's per-run comparison is.

## 1. Runs

One job per run, no shards, `ubuntu-latest`. The runner's core count isn't printed. Turborepo runs one task per processor and 3.6-3.8 task slots were busy, which fits GitHub's 4-vCPU public runner (inferred).
**Billing: nothing.** Public repository, standard runner; the one run whose timing I asked for reports `total_ms: 0`. The cost is waiting, not money.

| Measured | A | B | C |
|---|---|---|---|
| PR runs / with packages step | 236 / 165 | 19 / 16 | 28 / 15 |
| Wall, all PR runs, p50 / p90 | 170 s / 1,239 s | 319 / 1,622 | **32 / 595** |
| Wall, completed runs with packages, p50 / p90 | 416 / 1,492 s (n=134) | 1,245 / 1,704 (n=11) | **103 / 866 (n=13)** |
| Longest | 3,339 s | 1,949 | 1,144 |
| Queue, p50 / p90 | 7 / 16 s | 8 / 20 | 7 / 18 |
| Failed / cancelled PR runs | 27 / 33 | 1 / 5 | 3 / 2 |
| PR runner-minutes in failed / cancelled runs | 445 / 415 of 1,763 | 2 / 52 of 214 | 29 / 3 of 75 |
| PR runner-minutes per merged PR | 10.9 (162 PRs) | 17.8 (12) | **3.4 (22)** |
| Same, code PRs only, mean / p50 | 11.7 / 6 (96) | 23.4 / 27 (9) | 8.1 / 2 (9) |

B looks worse than A because its few PRs were large ones and it had to fill an empty cache.
Runner-minutes a day, with pushes: 22 Dec from noon 407 (109 merges); 23 Dec 1,676 (78 merges); 24 Dec, first 51 minutes, 40 (9 merges).
Documents-only PR runs: p50 7-10 s. Pushes to main run no tests: p50 10-30 s.
Queueing isn't a constraint: at most 6 jobs ran at once.

**Before the changes the trend was bad:** p50 wall of completed package runs was 203 s (22 Dec 18:00-24:00, n=61), 477 s (23 Dec 00-06, n=21), 1,026 s (06-12, n=18) and 851 s (12-17:39, n=29), while workspace projects went from 68 to 110.

## 2. Reuse

| Turbo tasks, completed runs | A | B | C |
|---|---|---|---|
| Total | 15,872 | 1,591 | 2,215 |
| From the cache | 911 (6%, all in the cache's own PR) | 1,200 (75%) | 1,656 (75%) |

**A, measured:** at least **29% of test time (117,000 of 399,000 test-seconds) repeated a suite that had already passed under the identical hash**, meaning same code all the way down. (Cache PR excluded.) Worst: [51376164358](https://github.com/believeinoakland/civicsmith-next/actions/runs/51376164358) attempt 2 repeated 10,767 of 10,767 test-seconds in 52 minutes, and failed. `found/formats` ran 7 more times on one hash (6,260 test-seconds).

**C, computed: true reruns are close to zero.** Of 13,286 test-seconds I found about 18 where a suite with the same fingerprint had passed in an earlier C run: `app/plane` `test:names` twice (4 s each: [51457132941](https://github.com/believeinoakland/civicsmith-next/actions/runs/51457132941), [51473872038](https://github.com/believeinoakland/civicsmith-next/actions/runs/51473872038)), `tools/checks` and `kernel/work` 1-2 s each. `edge/words`, `tool/case-checker` and `checks` also ran with neither own files nor used items changed (22 s in all); I did not find out why (probably files they declare outside the package).

**What did run in C, and why (computed):**

| Run | Wall | Test-s run | Own files changed | A used declaration changed | Only a contract's *words* changed |
|---|---|---|---|---|---|
| [notices-1](https://github.com/believeinoakland/civicsmith-next/actions/runs/51451209490) | 677 s | 2,373 | 0 | 0 | **2,373 (69 suites, 26 packages)** |
| [notices-2](https://github.com/believeinoakland/civicsmith-next/actions/runs/51456658761) (cancelled) | 128 s | 295 | 0 | 150 | 145 |
| [access, 1st](https://github.com/believeinoakland/civicsmith-next/actions/runs/51464723265) | 1,144 s | 4,139 | 523 | 3,587 | 29 |
| [access, 2nd](https://github.com/believeinoakland/civicsmith-next/actions/runs/51470099004) | 560 s | 1,911 | 1,233 | 678 | 0 |
| [access, 4th](https://github.com/believeinoakland/civicsmith-next/actions/runs/51472448126) | 388 s | 1,189 | 356 | 832 | 1 |
| [s-ai-rules](https://github.com/believeinoakland/civicsmith-next/actions/runs/51475412935) | 913 s | 3,259 | 137 | 2,661 | 461 |

notices-1 is the clearest case. A reworded comment on `AssistantRoute` in `packages/kernel/work/contract.ts` (3 lines) reached 57 of the 69 suites, and a re-wrapped header in `packages/fleet/keyholder/contract.ts` reached 10. With comments stripped from every contract, no fingerprint of those suites differs. This is the rule working as written (item 447 (a), "comments included", marked there as Bob's to overturn), not a fault. Across these six runs, words alone caused 3,009 of 13,166 test-seconds (23%).

**Same change, old rule against new (computed, from the last known suite times):**

| PR | Packages changed | Old rule: packages, test-s | New rule: packages, test-s |
|---|---|---|---|
| notices-1 | 9 | 95, 6,509 | 36, 2,807 |
| notices-2 (first push) | 8 | 55, 3,792 | 19, 1,983 |
| notices-2 (last push) | 5 | 47, 3,246 | 6, 215 |
| access (first push) | 15 | 92, 6,466 | 71, 4,195 |
| s-ai-rules | 10 | 57, 3,834 | 45, 3,666 |
| notices-4 | 2 | 6, 145 | 3, 57 |

So the item rule removes much of the work for narrow changes and little for wide ones (s-ai-rules: 4%).

**The shared cache drops requests.** 4 of the 13 completed C runs report "fetch failed" (11, 18, 4 and 20 times; B had 1 in each of two runs). At 20 the relay leaves the cache alone for the rest of the run: s-ai-rules kept 101 of 118 passes, notices-1 141 of 150, notices-2 31 of 43. The measured loss so far is a few seconds, because later PRs didn't need those passes. The cause isn't in the logs.

**Longest suites:** before the split, `slice/import` 445-802 s, `slice/inquiry` 402-776, `slice/steps` 391-489 (found/formats 1,113 once). In C, `slice/find` 118-199 s, `substrate/obligations` 150, `intake/acquisition` 120-137, `intake/file-safety` 129-131, `slice/content` 111-113.

## 3. Failures and retries

A: 27 failed runs with packages, all on one suite each.
- **9 are flaky for certain (measured):** the identical hash passed in another run. archive-worker (2), substrate/analysis, substrate/obligations, slice/contradiction, found/formats, tool/browser-capture (2), slice/import.
- **6 more are probably load (inferred from the message):** "Durable Object storage operation exceeded timeout" (3), a 300 s test timeout, and two tests of elapsed time.
- 12 are real or undetermined.
So a third to over half of the failures were not faults in the change.

B: 1 failure, formatting, on the branch that brought the split ([51439514635](https://github.com/believeinoakland/civicsmith-next/actions/runs/51439514635)). C: 3, all on `access`: one `slice/restore` test failing twice (real), and one key list out of step (21 s). **No flaky failure seen, in 13 completed runs**: encouraging, too few to conclude.

| Cost of the next run after a failure | Runs | Median |
|---|---|---|
| A | 27 | **808 s** (458 minutes in all) |
| B's one, then C's three | 4 | 38 s; then 560, 21, 388 s (the 560 and 388 also carried new changes) |

## 4. Inside a run

- **Slots (measured):** test-seconds divided by (packages step) is 3.2-3.8 of 4 in long runs, before (median 3.7, n=74) and after (3.2-3.7, n=5). Little is idle.
- **What sets the floor has changed.** Before the split, one suite of 450-800 s was the floor of any run that touched it. Now the longest is 118-199 s and the big runs take 370-1,130 s, so **the limit is the one 4-core machine, not a critical path**. More runners would now help; before the split they would not have.
- One job never uses a second runner. Inferred: s-ai-rules (3,259 test-seconds) would take about 4-5 minutes on four runners instead of 15; at no cost in money here.
- Type checks aren't in the later logs by time. In notices-2 (last push) 41 of 43 tasks that ran were type checks, in 0.7 minutes: small.
- **Fixed overhead, everything cached (n=5, one of them on the branch that brought the split):** 26, 38, 38, 48 and 59 s of wall. About: job set-up and checkout 5-6 s, tools 1-5 s, built files and key lists 1-6 s, install 3-4 s, **working out what to run and replaying it 9-30 s**, lint 2-5 s, upload and clean-up 2-3 s.

## 5. Growth law

Computed from the package graph on main (109 packages, 1,571 direct links counting tools; a package rests on 27 others on average) and last known suite times (7,264 test-seconds for everything, about 34 minutes on one runner). Fourteen packages have no suite time yet, most of them contracts without code (e.g. slice/action, slice/plans, slice/projects), so the total will rise even without new packages. "New rule" is an upper bound: it assumes the change touches an item every user of that contract takes.

| Change to | Packages above | Old rule, test-s | New rule, test-s at most | Wall today, at most |
|---|---|---|---|---|
| kernel/ops | 71 | 4,209 | 4,110 | 19 min |
| kernel/store | 72 | 4,230 | 4,230 | 20 min |
| kernel/work | 45 | 3,234 | 3,112 | 14 min |
| found/query | 53 | 3,695 | 1,369 | 6 min |
| slice/content | 25 | 1,831 | 1,715 | 8 min |
| A leaf (dist/ai-scorer) | 0 | 48 | 48 | 1-1.5 min |
| **Mean of all packages** | | **1,784** | **1,452** | 7 min |
| Mean, code only, contract untouched | | 1,784 | **66** | about 1 min |

The last line is the real gain: a change behind a contract now costs its own suite alone (27 times less), at any size of the program. Measured examples: access's 19-minute first run (contract of kernel/ops) against notices-4 (dist/ai-list), 50 s.

**With twice the packages (inferred):**
- *Flat:* a code-only change, a leaf, a documents-only PR, runs on main.
- *Linear in packages:* a change to a widely used contract item: about 38-40 minutes on one runner in place of 19-20. Also the fixed overhead's planning part (every package is fingerprinted twice a run): perhaps 60-90 s in place of 26-59.
- *Worse than linear:* the day's total from contract changes. If twice the packages also means twice the contract changes, and each reaches twice as many packages, it is about four times today's.
- *Not affected:* queueing. *Exposed:* each run stays on one 4-core machine, so none of the above is absorbed.

## The three largest wastes

1. **Rewording a contract reruns suites.** 23% of test time in the six large C runs; all of notices-1. It grows with the number of packages above.
2. **One machine per run.** 15-19 minute runs whose longest suite is under 3.5 minutes, on free runners, with at most 6 jobs ever in use at once.
3. **Contracts taken whole or by nearly everyone.** One new item in `kernel/ops` reached 86 of the 98 suites in access's first run (item 447 (b) says 36 packages take the whole of it, for a test of their ops' shapes).
Before the changes the largest were different: exact repeats (29%) and flaky failures (9-15 of 27, 808 s a retry). The first is gone; the second hasn't been seen since.

## Verdict

**For changes behind a contract: yes, it scales.** They cost the same whatever the size of the program. **For changes to a kernel or foundation contract: not yet.** They grow with the number of packages, on one machine, and the item rule helped least there. At today's size that is 15-19 minutes; at twice the size, about 40.

Confidence: high on what caused each rerun, the old/new comparison and the slot use. Low on C's medians and on the end of flakiness (3.6 hours, 13 completed package runs).

Not seen: the per-test output files of the runs (their storage host is blocked from this session), so C's type-check times and turbo hashes are missing.
