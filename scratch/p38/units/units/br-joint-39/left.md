# claude/br-joint-39: what is left
Head 2c77fa76a3, pushed; origin/main is in it, nothing newer, and br-left-out a2de908742, br-browser-tool c113c503d0, br-case-words 7b9e431cb3. **No test was run, `once` neither.** Types whole (226 tasks), biome, package-keys and a frozen install pass. No pull request opened. claude/br-limits isn't in: the coordinator tells when.

## Read by nobody but the writer
- **2c77fa76a3** (norms' `endOn`; norm-answers asks it and works out no end itself) and **1561e7b03d** (a few lines of case-checks). All before them is read, 2b6e8d39b0 too (findings.md, third part).

Read first: `endOn`, `isLeftOut` and `endingOf` of norms' `src/inforce.ts` against the `turnsOf` and `endedOn` that went (`git show 2c77fa76a3`); `endHere`, `aloneOn` and `saysHere` of norm-answers' `src/list.ts`; the cases: norms' end-on.cases.ts, norm-answers' "Harbour rules" 18 to 21; the contract's shorter comments.

## When claude/br-own-words comes in
Conflict in substrate/obligations `src/force.ts`. Keep that branch's side, **and add to its `takeUndoing`**, before `if (isTurning)`: `if (one.isCanceled === true) { events.add(one.event); continue; }` (after `next` is pushed), with this branch's sentence on it; and the lines on `one.link` and on the start of `one.next`. Without that a canceled vote that a limited paper tells of isn't named (its `takeDay` names a day, not what says "canceled").
Its new callers of `takenBack`, if any, meet canceled ones too: `isCanceled`.

## The one list of runs for the joint, lowest first
New and changed files first, by `pnpm -w once test/<file>` in the package's folder; then the package's one `pnpm check`. Each once, and only once 1290 is in and all is read.

| # | Package | First by `once` |
|---|---|---|
| 1 | substrate/norms | end-on.test.ts (new), taken-back.test.ts (new) |
| 2 | substrate/norm-binding | sections.test.ts (new), ends.test.ts, open.test.ts |
| 3 | substrate/obligations | taken-back.test.ts (new; its support.ts now reads real reversals, so every file runs once anyway) |
| 4 | substrate/analysis | none |
| 5 | edge/words | none |
| 6 | slice/norm-answers | taken-back.test.ts (new; its support.ts changed, so every file runs once anyway), provisions.test.ts |
| 7 | slice/question-reading | duty-hidden.test.ts (new), conditions.test.ts |
| 8 | slice/reevaluation | duty-hidden.test.ts (new) |
| 9 | slice/case-evidence | none |
| 10 | slice/determinations | none |
| 11 | slice/success-records | none |
| 12 | slice/case-checks | end-before.test.ts (new), duty-ended.test.ts, end-not-shown.test.ts |
| 13 | slice/project-stances | none |
| 14 | slice/following | none |
| 15 | slice/case-drafts | free-words.test.ts (new), case-drafts.test.ts |
| 16 | slice/review-copies | none (its test world alone changed) |
| 17 | ui/subjects | provisions.test.ts, taken-in.test.ts, moved.test.ts, subjects.test.ts |
| 18 | ui/matter | none |
| 19 | ui/case | held-against.test.ts (new), no-explanation.test.ts (new) |
| 20 | ui/wizards | none |
| 21 | app/plane | none (library.test.ts compares the wizard's text with its digest) |

To `ci`, by CHECK_HOST: app/browser-tool (built.test.ts has never run), tool/browser-capture, tools/checks. The rest too: no code of its own changed.

## Notices
- Close with the pull request: ids-final.txt (13).
- `nh7pw2jv2` then at once anew: `canon notice slice/case-evidence reachOf ../br-hidden-duty/notice-other-reasons.md --kind flaw`.
- Stays open: `nxy87nzpv` (design.md says why); `nzffn05w9` (analysis) keeps the half on adoptions and other editions.

## Doubtful
- body.md gives item 1291 to the wizard and 1294 to the case's words by the order in which they were named: no record here says it. Item 1290 has an empty section.
- norm-binding: a law's correction whose own vote was reversed leaves the law open too (the ends of the two differ). By another project's paper such a doubt can't be left out (`nb0k0387x`, open).
- An amendment of the vote that enacted a repealing law leaves the repeal open, as an amendment of an enactment does (decision 2).
- analysis `Stated.inForce` and success-records `versionRests` have no case of their own: they pass names on and no more.
- case-checks' part of 1561e7b03d has no case of its own.
- norms' contract holds 99,947 of 100,000 bytes: the next change there needs room first.
- The doubts of br-hidden-duty, br-browser-tool and br-case-words stand in their left.md.

