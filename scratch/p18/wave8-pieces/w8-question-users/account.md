# Account: w8-question-users (branch claude/w8-question-users, head 440f7ea48, committed, not pushed)

**State.** Done; ready to land. Built on claude/w8-question-starts, which merged as #638; origin/main merged in at a00449152.
`claude/w7-operations-users` is neither on main nor pushed (`git ls-remote`, twice). Nothing here needs it, so I went on without it. Both change packages/slice/import/test/workers/world.ts, so whichever lands second may have a conflict there.

**Done**
- slice/contradiction: `ContradictionStart` takes `reading` (for `basesHeld`) and `citing` (for `versionStanding`). `concludeCandidate` takes `acknowledged?` and `limited?`, gives both to `concludeFor` by a named value, and may refuse `person_unacknowledged`, `hunch_uncleared`, `question_over`. All that `concludeFor`'s refusal tells, its facts too, is passed on. The leg `readyLegs` refused is read from the fact `place`, else from `items`. `handBack` is not called.
- slice/import: `ImportStart` takes `reading` in place of `inquiries`, which nothing else there used (the wave 9 paper has it so). Its registration refusal now names `slice/question-reading`. Five citations of mtb4xp carry today's title.
- Both now declare in `dependsOn` the packages whose items they take: question-reading, and for contradiction citing too. Without it `call` would refuse `readVersion` and `restingOn` (`not_a_dependency`) once the landing moves those ops.
- app/plane gives the handles. edge/words has the words: `question_over`; contradiction's own `hunch_uncleared` (a version older than the hunch); a remedy for `conclude_candidate` on `person_unacknowledged`.
- The worlds of contradiction, import, case-drafts, docket and steps use `startQuestionFamily`. The first four also take `@civicsmith/clock` and their time.ts is gone (nfbztdag1, their part); docket's `turn` is a `setTimeout` of 0 on that clock. No case dropped; one existing `concludeCandidate` call now gives the two new arguments.
- tools/world, outside the task's list: two lines in src/slice-contradiction.ts, which the changed start needs. No test compiles that file; I type-checked it once by itself, and it fails without them.
- (e), looked over by search: nothing outside inquiry's family, app/plane and tools/world-questions calls `startInquiry`; no cast to one of the three handles. The one call with another's handle is tools/template's opener, which belongs to question-keeping's unit.

**Where the task and the paper differ.** Task (a) and the contracts' page give `reading` for `versionStanding`; its paper is slice-citing.ts, and `concludeFor` takes the opener, no handle. I went by the items, as the task says: `versionStanding` gets `citing`.

**Tests.** `pnpm check` of the seven packages: first run, one failure, app/plane's "a request is held to its form...". It asked `security_period` for one second past the present, which that contract refuses when it falls in the next hour. The run was near 11:00 UTC, so I take that for the cause; the refusal's code wasn't printed. The case passed alone unchanged; it now asks up to the present. Second run: all passed. After the citation titles, import and case-drafts were checked again: passed. biome is clean on the seven folders and tools/world. ui/document, contradiction-acts, import-arrivals and import-lens type-check.
What no test shows: the three new refusals, facts passed on, and `place`. Today's inquiry gives none of them, and I added no stand-in for it.

**Contract changes and users** (`canon merged --dry-run`: no notice would be raised)
- contradiction: `ContradictionStart` (app/plane, docket's world, tools/world: done), `concludeCandidate` (edge/words done; ui/document and contradiction-acts need nothing), new type `QuestionOver`.
- import: `ImportStart` (app/plane, done); comments alone on `startImport`, `acceptedFindings`.

**Decisions**
- `QuestionOver` is declared in contradiction's contract, since main has none. Cost: once question-keeping declares it too, `SAME_CONDITION` in edge/words test/read.ts must name both (on the page, "Owes").
- `target_limited` isn't added to `concludeCandidate`'s type: it comes with `LegUncitable` at the landing, and has words. Until then today's inquiry ignores `limited` there.
- `person_unacknowledged` can hardly arise here, since taking a conflict up already asks the question; the contract's comment says when it warns.

**Notices, for whoever lands (none closed by me)**
- To close with the number, raised by the splits' folds, asking nothing of the code; key lists agree with the canon. Contradiction: n2atpcpzj, nbtnw7rj1, nc5yxsrbk, nceg40n9q, nenrvaqxy, nfa8x6p45, ngnq4v7rk, nj44hxjsm, nq2bv71ke. Import: n1kyx75gy, n60kx3rvc, nbxkpj8c5, nbzw8jef0, nmee9kmve, npvyp1x2e, nqj33snp2, ns2nfv5j7, ntqw7s2px, nwvbmjxgc.
- Left open: contradiction n0febwv3y, np4yqcjs2, nvjy63jwf, n8r6sp0a0 (their texts say wave 9); import npf3wx2xw, nwyam7e8z, nz2svs4qt (w9-import's page closes them).
- I didn't go through those of case-drafts, docket and steps, where only test files changed; `notices --below` counted 140 for contradiction, import, app/plane and edge/words together.

**Questions for Bob:** none. **Page:** docs/engineering/slices/port/owed/w8-question-users.md
