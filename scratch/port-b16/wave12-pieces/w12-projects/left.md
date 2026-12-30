# w12-projects: all three parts are written (26 December, 06:25 UTC). For whoever finishes and lands it

Branch claude/w12-projects at c45df1b5d, pushed (26 December, 07:00 UTC). In it: claude/w12-project-journal at 00924df02, which gives `stamp`, claude/st-1 at d2d841fed, claude/w9-registers-family, main up to 06d898232 (847 in it). The unit's page (docs/engineering/slices/port/owed/w12-projects.md) and CLAUDE.md, "How it is built", are up to date; the head of src/state.ts says which place answers each fact.

## It waits for
1. Met: claude/w12-project-journal gives `stamp` (00924df02) and is merged here. `pnpm check packages/slice/projects packages/app/plane packages/edge/words` ran on the merge: all passed but seven test files that met "storage operation exceeded timeout" (life, objective, page, progress, readers, stage; app/plane program), and each of those passed alone.
   In docs/engineering/slices/port/owed/w12-projects.md the rows on `relationsOf` (nn00bfx1t) and on the journal's `stamp` ("It blocks the landing") are met and still stand there: take them out at the landing.
   Still owed by the journal, and not done: the rest of owed/st-1.md, "Owed by others" (acts on a question that the caller may not be told of are still told by its flags, and one look still clears the whole flag), and what owed/bn-1.md, "Owes", asks of it as it lands (`registerEntityRows` in its tests' world, `lastJoined` for `remindersLeft`).
2. **A flaw by which `project-gaps` throws** in a firing: np4h1wrxp (`summable`, a need with `amount` once an instance is held), which claude/bn-2 mends. It must be mended before the landing. Case then: in test/workers/progress.cases.ts, let the case of amounts `settle` after the condition is set. The other, nn00bfx1t (`relationsOf`, a need with `through`), is mended on main (847), and the case of relations settles now and passes.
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
