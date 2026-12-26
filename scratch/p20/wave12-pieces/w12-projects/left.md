# w12-projects: all three parts are written (26 December, 06:25 UTC). For whoever finishes and lands it

Branch claude/w12-projects at 3a509edc4, pushed. In it: claude/w12-project-journal at ee15118ca, claude/st-1 at d2d841fed, claude/w9-registers-family, main up to 846. The unit's page (docs/engineering/slices/port/owed/w12-projects.md) and CLAUDE.md, "How it is built", are up to date; the head of src/state.ts says which place answers each fact.

## It waits for
1. **claude/w12-project-journal must take `stamp`** (owed/st-1.md, "Must act"): since claude/st-1 `FlagStands` has it, and `src/flags.ts` line 77 of the journal doesn't give it, so nothing above it type-checks. I didn't change that package. Everything here was checked with a line put there for the moment (`return { stamp: "", moved, ... }`), which is not committed. When the journal's branch has it: merge it, `pnpm install`, `pnpm check packages/slice/projects packages/app/plane packages/edge/words`. No line changes here: `flagsOn` passes its `stamp` on, `lookedAtFlag` hands `seen` through.
2. **Two flaws by which `project-gaps` throws** in a firing: nn00bfx1t (`relationsOf`, a need with `through`) and np4h1wrxp (`summable`, a need with `amount` once an instance is held). Both must be mended before the landing. Case then: `project-gaps` over such a need, in test/workers/progress.cases.ts (its cases of relations and amounts don't `settle` after the condition is set; let them).
3. **n2j59wvms** (raised here): `bringStances` of slice/project-stances brings what the first project had deferred or dismissed, as open. Case then: in test/workers/begun.cases.ts, `thinking` draws on one more question and defers it (`setStance`), and the counts stay as they are.
4. Of slice/question-keeping (owed/st-1.md; claude/st-2 works on it): what an act on a question was on. Then `askWorkWords` (src/texts.ts) also finds a look whose `flagLookSeen` is `nobody` by the purged document. Blocks nothing.

## Landing
- After claude/w12-project-journal, claude/st-1, claude/w9-registers-family.
- Notices to close by the pull request: nwzv1bjhs, n2xjgvr41, nbp0kcj25, nyj7mze7j, najj84ra6, n54cfz117, nx4d5j91g, nxwawgvxg, njcqem18t, nmy3fmpgq, ne8490zra, nvm6dcc9k, nn956x4st (this package's share), and with no word changed n8h18r1bq, ncy91n66e, nds5cd6yc, nkdx0yz21, nnvjhraev, npf1yjmjx, npmcvxdwk, nqpje641a, nr3qv5asf, nrh2fjn0w, nt0kjwbmh, ny34jjad7, nz7h51e02. The rest listed on slice/projects are the other two pieces' (owed/w12-names.md).
- The merge raises a notice on slice/projects for `FlagStands`, `lookAtStanceFlag` (st-1's page names it): met here, close it.

## Not shown by a case
- The order of work past five projects due (`inOrderOfWork`).
- A question named already by a condition and dismissed since: the team can't dismiss one that a project cites (the flaw that w12-project-journal raised on setQuestionAside).

## Tests
`t.sh test/<file>` runs one. The machine was at a load of 20 to 38: "storage operation exceeded timeout" is that, and passes alone. `stopAt(w, n)` of world.ts cuts this package's nth act off; `stakesOf(w)` declares a stake; `workOf` of support.ts is the project's document.
