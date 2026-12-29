# Flow of units through the civicsmith-next build

Read-only audit, data to 24 December 2026, 01:04 UTC. Raw data: /tmp/claude-0/s/388233823449/scratchpad/flow/. All times UTC. [M] measured, [I] inferred.

## Sources and samples
- 196 pull requests merged 22 Dec 12:00 to 24 Dec 01:02 (111 units of code, tools or notices; 85 records or documents). Sizes and merges from git, open and merge times and 480 `ci` runs from GitHub.
- Workers before the change: 45 finished, from 11 units and one unit's second round. 16 are from Port #5 (22 Dec 21:27-23:58), 29 from Port #7 (23 Dec 12:56-21:00).
- Workers after 21:19 on 23 Dec: 18 finished unit workers and 5 coordinator helpers, plus 8 writers still running. From Port #8's own table (00:58) and its progress events (01:03).
- Session cost at list price, from session records.
- Not read: Port #7's transcript before 19:00 (about 3 to 10 minutes a page). Its earlier workers are seen only where a workflow's last event listed them; its night is known from git alone.
- "Start" of a unit is the main commit its branch began from, so it is a little early. A branch of 22 Dec often held several packages, so units undercount that day's parallelism.
- Lines are added plus removed. "Production" includes contracts and configuration.

## 1. Pull requests (medians) [M]

| Kind | Period | n | Production / test / docs lines | Start to merge, min | First commit to merge | Ready to merge (max) | Commits | `ci` runs |
|---|---|---|---|---|---|---|---|---|
| New package code | 22 Dec | 11 | 10,546 / 5,379 / 800 | 166 | 79 | 5 (31) | 14 | 1 |
| | 23 Dec to 21:00 | 20 | 6,908 / 4,505 / 324 | 108 | 88 | 14 (93) | 8 | 2 |
| | after | 1 | 601 / 198 / 68 | 23 | 15 | 2 | 4 | 1 |
| Contract only | 22 Dec | 19 | 1,749 / 28 / 521 | 36 | 20 | 4 (23) | 6 | 1 |
| Change to packages | 22 Dec | 21 | 1,403 / 1,142 / 222 | 56 | 41 | 5 (37) | 8 | 1 |
| | 23 Dec to 21:00 | 21 | 1,269 / 625 / 223 | 83 | 62 | 28 (369) | 10 | 2 |
| | after | 5 | 1,151 / 561 / 195 | 49 | 30 | 4 (57) | 6 | 1 |
| Notices | 22 Dec | 4 | 438 / 306 / 226 | 44 | 28 | 8 (14) | 11 | 1 |
| | after | 3 | 67 / 85 / 14 | 29 | 13 | 5 (12) | 3 | 2 |
| Tool or process | 23 Dec to 21:00 | 3 | 99 / 63 / 196 | 6 | 2 | 1 | 2 | 1 |
| | after | 2 | 90 / 34 / 74 | 12 | 2 | 2 | 1.5 | 1.5 |
| Records, docs only | all | 85 | 0 / 0 / ~100 | 6-8 | 1 | 0.5 | 1 | 1 |

Kinds were assigned by rule (package gains its first `src`, branch name, files touched), so a few sit in a neighboring row: the largest process changes touched packages (314, 325, 330, 332).

**Packages getting their first code:** 23 on 22 Dec (from 12:00), 21 on 23 Dec before 21:00, 1 since (`ui/signing`, 01:00 on 24 Dec). The last before the hold was `slice/registers` at 17:52. So about seven hours passed without a new package.
**Why it stopped [M]:** Bob's hold (item 421: process updates, then notices, then packages). It is not a slowdown of the process.

**Share of a unit's life spent waiting between "ready" and "merged":** 9% on 22 Dec, 36% on 23 Dec before 21:00, 22% since.

## 2. Parallelism as it ran

Average units open in each hour, records excluded (from git) [M]:

| Period | Units open | Pull requests open | Units merged |
|---|---|---|---|
| 22 Dec 12-18 | 3-5 | 0-0.3 | 5 |
| 22 Dec 18-24 | 6.5-11 | 0.5-1.5 | 51 |
| 23 Dec 00-01 | 5 | 1.0 | 5 |
| 23 Dec 01-13 | 1.5-4 | 0.1-1.7 | 22 |
| 23 Dec 13-19 | 5-8.6 | 1.0-4.6 | 13 |
| 23 Dec 19-24 | 1-2.2 | 0-0.6 | 9 |
| 24 Dec 00-01 | 2.7 merged ones, 8-10 with those running | 1.0 | 4 |

Unit workers alive in Port #8, by ten minutes [M]: none 21:20-22:10; one 22:10-22:50; four at 23:00; three to 23:40; two to 00:10; one to 00:38; seven or more from 00:38; eight writers at 01:03. One to three coordinator helpers ran beside them.

**One unit or none, and why**
- 19:32-22:55 on 23 Dec (3.4 h). Until 21:17 only `tests-fast` ran; it was built, checked, stopped and begun again after Bob changed the rule. Then the change of session and the talk on tests and reports (332). Then `notices-1` and `notices-2`, run one after the other, lowest tier first. [M for what ran; I for the reason]
- 23:37-00:31. Five finished branches (`access`, `notices-2-intake`, `notices-3a`, `3b`, `3c`) each waited on notices that another one settled. They were joined and landed as 343: 57 minutes open, 5 `ci` runs, 3 failed. The workflows' README now records the circle and the remedy. [M]
- 23 Dec 01:00-13:00. Two to four units, because runs were two or three chains and each chain is serial. [I]
- Questions to Bob were not found to have stopped a whole workflow. They changed scope in flight (item 462 inside 343).

**The landing queue was the worst of 23 Dec [M].** From 15:00 to 19:00 three to five pull requests stood open at once.
- `contract-lookup` was built, checked and fixed in 23 minutes, then its lander lived 167 minutes, waiting for `build-checks`.
- `s-resting-readers2` was landed in 128 minutes, `build-checks` in 83, `ci-once` in 60.
- `s-place-data` was open 369 minutes: 11 `ci` runs, 5 failed, 5 canceled, 7 conflicted merges.
- Median ready-to-merge by other pull requests open at that moment: none 7 min (n=45), one 6 (38), two or three 9 (22), four or more 24 (6).

## 3. Workers and cost

Medians for finished workers [M]. "Context" is the size at the end of the run, not the tokens billed.

| Role | Before: n, minutes (range), context | After: n, minutes (range), context |
|---|---|---|
| Writer | 12, 43 (10-186), 396K (max 949K) | 4, 13 (8-24), 444K (max 612K) |
| Blind checker | 12, 6 (5-12), 259K | 4, 3 (1-4), 211K |
| Fixer | 11, 13 (5-42), 282K | 4, 4 (1-8), 146K |
| Lander | 10, 29 (9-167), 183K | 4, 10 (4-20), 130K |
| Single worker | none in sample | 6, 22 (9-71), 412K |

Median tool calls before: writer 107, checker 40, fixer 41, lander 39. The later table counts turns, not calls, so it can't be compared.

**Not like for like.** The four finished "after" units are small (600 to 2,400 production lines, against 7,000 to 10,000 for a slice). No large slice has finished under the new rules. `s-understanding` and `s-projects` were still being written after 25 minutes, with contexts of about 624K and 636K at 20 minutes.

**One package, start to merge**

| Unit | Writer | Check | Fix | Land | Total min |
|---|---|---|---|---|---|
| `slice/import` (before) | 76 | 11 | 42 | 13 | 142 |
| `slice/docket` (before) | 79 | 12 | 29 | 45 | 164 |
| `intake/file-safety` (before) | 47 | 7 | 26 | 9 | 88 |
| `intake/sources` (before) | 36 | 9 | 13 | 12 | 70 |
| `ui/signing` (after, small) | 7 | 1 | 2 | 12 | 22 |
| `s-entry-needs` (after, change) | 12 | 2 | 1 | 8 | 23 |
| `s-ai-rules` (after, change) | 15 | 4 | 6 | 20 | 45 |

Final contexts added over the four roles: 1.5M to 2.3M for a slice before, 0.7M to 1.4M for the small units after. In a blind-checked unit the four stages are serial.

**Money, list price [M, from session records]**

| Session | Hours | Cost | Per hour | Units merged meanwhile | Packages with first code |
|---|---|---|---|---|---|
| Port #5 and #6 together (18:10-02:05) | 7.9 | $1,134 | $143 | 62 | 15 |
| Port #7 | 19.2 | $1,060 | $55 | 34 | 19 |
| Port #8 to 01:04 | 3.7 | $199 | $53 | 10 | 1, with eight writers unfinished |

- All-in, Port #7 paid about $31 a merged unit or $56 a new package, coordinator and process work included. Ports #5 and #6 paid about $18 a unit, many of them contracts. [I: totals divided]
- Port #8's workers, priced from their token counts: `access` $17, `s-ai-rules` $11.5, `notices-1` $5.5, `notices-3b` $7. `s-projects` had used $10.9 and `s-understanding` $8.8 at 20 minutes.
- **Waiting costs money, not only time.** `notices-3a` and `3c` lived 71 minutes and wrote 1.6M and 2.5M tokens to the cache, against 0.4M for `3b`, which lived 16. That is $11.4 and $15.6 against $7.0. A sleep of up to 9 minutes outlasts the five-minute cache, so each wake pays for the whole context again. [M for tokens; I for the cause]

## 4. What is left

Read from `package.json`, contracts and `e-ui-port.md`. I count 10 slices with a contract and no code, `ui/feed` and `dist/installer` the same, `app/browser-tool`, and the screens. The order of screens in `e-ui-port.md` names 17 packages, though that page and the handoff say fourteen; `ui/signing` has merged, two are being written, and the others have no contract yet. I could not match the 16 named in the task to a list.

**Code dependencies among the ten slices [M]**

    understanding -> projects -+-> case-preparation -> case-signing
                               +-> determinations -> action -+-> filings ----+
                                                             +-> escalation -+-> plans -> assistant

- **Critical path:** understanding, projects, determinations, action, filings (or escalation), plans, assistant. Seven steps. The screens on action, filings and plans (`ui/action`, `ui/matter`), then `ui/wizards`, follow.
- At 23 December's pace of 108 to 164 minutes a slice, seven strictly serial steps are 13 to 19 hours. [I]

**Greatest useful width if each unit waits for merged code [I]**

| Step | Can run | Width |
|---|---|---|
| 1 | understanding; device signatures; installer; `ui/entry`, `interface`; `ui/intake`, `document`, `settings`, `find`, `feed`; most of `ui/question`, `subjects`, `published`, `ai` | 14 |
| 2 | projects | 1, plus what is left of step 1 |
| 3 | case-preparation, determinations, `ui/projects`, `ui/home` | 4 |
| 4 | case-signing, action | 2 |
| 5 | filings, escalation, `ui/case` | 3 |
| 6 | plans | 1 |
| 7 | assistant, `ui/action`, `ui/matter`, then `ui/wizards` | 3 |

So by merged code the slices alone never use more than two workers at a time. The width is in the screens.

**What Port #8 uses of it**
- Written plan: wave 1 (understanding, projects, three screens and what they need), wave 2 (case-preparation, determinations, action, device signatures), wave 3 (case-signing, filings, escalation), wave 4 (plans, then assistant): 2, 4, 3 and 1 wide for slices.
- **It has already improved on it [M].** Projects is written beside understanding. At 00:58 it started wave 2 before wave 1 had merged: the code is written against merged contracts, and only the tests that need the lower code wait. Its reason: the machine was idle (load 0.14 on four processors). Eight writers ran at 01:03.

**Where units could start earlier**
1. **Waves 3 and 4 now, in the same way.** All five contracts (case-signing, filings, escalation, plans, assistant) are merged. The critical path then becomes the slowest writer, plus serial testing and landing in dependency order: about 4 to 7 hours in place of 13 to 19. [I] Cost: rework where a contract changes on landing (the code of import and docket each changed some items), and writers that wait with large contexts (section 3). Better that a writer ends when the code is written, and a fresh one tests and lands it.
2. **Nine screens of steps 2 and 3, and the installer, wait for no code.** The screens are held by Bob's wish to see the first one before the rest (458), and by having no contracts. Writing their contracts doesn't need that look. Whether to begin is his to say.
3. **`ui/case`'s docket part** and a first `ui/home` can precede their slices, by the survey.

**Ceiling:** the workflows' README says about eight workers on this machine, fewer when suites run. So starting waves 3 and 4 beside the present eight means more than one machine, or accepting slower tests. The low load says that writing alone would fit. [I]

## 5. Shared bottlenecks

**Merges of main into branches, replayed with git [M]**

| Period | Merges | Conflicted | Units with a conflict |
|---|---|---|---|
| 22 Dec | 162 | 43 (27%) | 24 of 56 |
| 23 Dec to 21:00 | 109 | 58 (53%) | 24 of 44 |
| since | 17 | 2 (12%) | 1 of 11 |

Files in conflict, of 103 conflicted merges: `OWED.md` 46, root `tsconfig.json` 20, `HARVEST-MAP.md` 11, `pnpm-lock.yaml` 9. No other file more than 3.

- **`OWED.md`: solved.** 34 of 44 units edited it on 23 Dec. Each unit now has a page of its own, and only the records worker edits it.
- **`HARVEST-MAP.md`:** units no longer write §6. Coordinators and the discussion session still do.
- **`tsconfig.json`, `pnpm-lock.yaml`:** every new package still touches both. With none started since, the fix is untested. It will return with the slices and screens to come, though these conflicts are mechanical.
- **`edge/words` and `app/plane`:** next to grow. They were edited by 8 and 6 of 44 units on 23 Dec, and by 5 and 4 of 11 since. Each slice must add words and register itself. Two units that both edit them also both rerun those packages' tests. [I]
- **Landing one at a time** (since 23 Dec evening). Median `ci` of runs over 2 minutes: 7.6 min on 22 Dec, 11.5 and 17.8 on 23 Dec morning and afternoon (longest 54), 10.4 since (n=6, longest 19). Failed or canceled pull-request runs: 12 of 125 on 22 Dec, 49 of 119 on 23 Dec to 18:38, 5 of 28 since 21:59.
- A lander now takes about 10 minutes, so one queue carries about five units an hour. Ten slices need two to four hours of landing in dependency order; eight writers at 60 to 120 minutes each would produce four to eight an hour. **So the queue is close to its limit at eight writers and past it beyond that,** unless disjoint units may land together. [I]
- **The notices gate.** Narrowed by item 440 to a unit's own packages and the items it uses, and by 349 to those the author says must act. 650 notices were open at 21:19; two were at 00:58. The circle of five branches shows it can still stop everything when several branches are open.
- **Session changes.** Port #7 to #8: the last merge at 21:19, the next unit worker at 22:10. Other work filled those 51 minutes (332). Port #5 to #6 overlapped by 1.6 hours and lost little; one acquisition writer was stopped and restarted.

## 6. Verdict

**Writing scales. Landing is not yet shown to.**
- *Fixed on 23 Dec, and measured:* conflicts from shared pages (53% of merges to 12%), `ci` runs, time from ready to merge (medians of 14-28 minutes to 2-5; one unit still took 57).
- *Not yet proven:* these figures come from 11 small units, with one to three open at a time. The first true test is running now: ten units, two of them large slices.
- *Limits, in order:* (1) the seven-step chain of slices, if code waits for merged code; (2) one landing queue; (3) four serial stages in each unit; (4) `edge/words`, `app/plane`, `tsconfig.json` and the lockfile; (5) one machine of about eight workers.
- The low output since 18:00 on 23 December comes from the hold, by Bob's decision, and not from a loss of speed.
