# br-6b2, part D (what is stated of an act): left at a clean stop, 27 December 2026
**Head:** `claude/br-6b2-d` at 86eb7c121, pushed; no pull request (part E opens it). **It holds** br-6b2 at f27c3d658 (C1 whole), br-3b4 at 4fe8c4508, br-8c at d473ba6cd. **Not in it:** br-6b2 is at 545d0f623 by now and br-3b4 at 7e5709fd3; origin/main only as far as br-8c had it. Unit page: docs/engineering/slices/contracts/case-held-answers.md, section 14 (newest on this branch).

**Verdict on section 14 (da4b95704, read a fifth time):** it holds, and C1 has nothing to change. Four mends, on the page in c77c6bb54, more in the next page commit:
1. A leg says "binds" where what may go leads to the same as all that counts; a rule without an outcome said so only if every paper could go. One open and one confidential adoption gave two answers in one case, which tells that something is held back. Now both go by the leg's way.
2. `benchmark` only where all that counts comes to it.
3. A row's `requires` only within the words that `ruleWords` gives.
4. A determination of an earlier edition whose event was purged is passed over, not unread for ever.
Also: the act is read by `eventListed` with the sight of the project alone; `overriddenBy` of `stoodFor`; `restsOn` leaves out held papers that don't count in the project.

**Done**
- slice/norm-answers: `stoodFor` (contract, src/for-above.ts, src/list.ts), one test.
- slice/success-records: the contract's head and comments (page §7 and §14, 2); new src/held.ts, act-told.ts, walked.ts, ruling.ts, unstated.ts, earlier.ts; written anew stating.ts, for-cases.ts (`couldBring`, `settles`, `read`, `offices`, `sees`); changed said.ts, outcomes.ts, rests.ts, moved.ts. `startSuccessRecords` takes `answers` and `text`; app/plane hands both on.
- Notice n25qmzy15: `SuccessAsked.replaces.why` is plain words (`string`).
- Tests: world.ts, given.ts (a slot that settles, then reads; `kept` and `covers` hold back and cover) and part of for-cases.cases.ts.

**Tested**
- norm-answers: test/reading.test.ts passed, 9 of 9, before `overriddenBy` was added to `stoodFor`. The full suite was started and gave no result: NOT passed.
- success-records: test/for-cases.test.ts, 3 of 7 cases pass, 4 fail (below). Its other four suites not run.
- Typecheck: both packages compile, their tests too. app/plane and other users NOT typechecked since.

**Doesn't compile:** slice/case-checks/src/notices.ts here, for the six notices; that is C2's, on claude/br-6b2.

**Left, in order**
1. Merge claude/br-3b4 and claude/br-6b2 as they are then.
2. The four failing cases of test/workers/for-cases.cases.ts:
   - "what rests on a held finding waits": `moved()` is true after `settle()` though nothing of the case changed. Not looked into. Likely the feed tells `restated` of the first determination at the first firing, after `moved()` was first asked, now that `TELLS` has it. If so, a case prepared before a firing is voided for nothing: decide whether to settle first in the test or to tell less.
   - "what a determination or an outcome rests on": the papers laid before the rule's questions are among it now, as the page asks; the test's expected list lacks them.
   - "what says when a norm was in force": a gazette limited to another project counts for nothing now, so the case is the same for ann and bo, with nothing unseen. The test expects the old way.
   - "an outcome rests on what showed its cure": false after a later determination takes the place of the one that cured. NOT understood; look at `cureOf(..).by.followed` and `outcomeRests` first, and whether it passes on claude/br-3b4.
     **Found (mender of 1111, 27 December):** it failed on claude/br-3b4 too. `by.followed` is the last determination that names the norm, also one made after the evidence turned, so the papers of the one that showed the cure dropped out. Mended there in `src/showed.ts` (`showedBy`), which `rests.ts`, `removed.ts`, `for-cases.ts` (`isOutcomeTold`) and `outcomes.ts` (`outcomeSeen`) ask: take that in with the merge, and have D's rewritten `couldBring`/`sees` ask it where they judge an outcome that was carried.
3. The D tests of §14, 5, none written: hidden project's paper (another day, a participant, a repeal), same case for two owners; an adoption by an open and a confidential paper; a day only a confidential or covered paper gives; a participant named by a member's word beside such a paper; the act purged, once and twice (`shownNoMore`, never `unseen`); a cure, a harm and a cause purged; `before`/`otherwise`; the reason refused with a draft's mark.
4. Run the other suites of success-records (outcomes, moved, removing, successes) and norm-answers whole; typecheck app/plane, edge/words, slice/action-keeping, slice/escalation, slice/filings, tools/world-actions.
5. success-records CLAUDE.md: it still names `isReadWhole`, and none of the new files, slice/norm-answers or intake/text. `src/state.ts`' table of holders too. Notice cites: old titles left in test/workers/outcomes.cases.ts. `canon package-keys --check --since origin/main`.
6. body.md and account.md of D aren't written.

**E must know:** `settles` answers with the same makers as `couldBring` (`broughtBy`), so a case with nothing held back takes one round. A passage of which the copy covers any word gives no day, kind or name. An outcome of a rule that only waits for a copy isn't stated and is in no notice, since the case wants the copy. A file of one sheet `csv` counts as a register's for `rows`.

**Read by nobody but its writer:** every commit from c77c6bb54 on. First src/ruling.ts, src/for-cases.ts, src/act-told.ts, then src/held.ts, src/walked.ts, `stoodFor`.

**Notices that D closes once it is whole and merged, none closed yet:** nnmyv6pjf, nktkvm16s, nsn7qsa4e, nt0hsqs9n, ndkzkbjm4, n8th21ahn, n64ch4zwy, ngwpy8ghc, nzepmgfea, n2pz6jj7k, ny2tzx20h, n25qmzy15. Not n0m2dvfqg (c4q48b, unit 6c). nv691neya in part.
