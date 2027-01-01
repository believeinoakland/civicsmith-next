# Left by br-hold-follows (claude/br-hold-follows; base 7016dce0, origin/main 8ca4eb3fc1 in it)

## Lines for the lander, in packages not touched here
1. **slice/assistant src/forgetting.ts `removesProposed`. WITHOUT IT nc0b68374 and ngvrbg75w don't close:**
```
-        const went = await forget({ by: name, from: read.from }, { ground, by });
+        const went = await forget({ by: name, from: read.from }, { ground, by, follows: gone.document as Id<string> });
```
   Its made-up forgetters (test/workers/carried.cases.ts 178, 219) take `{ ground, by }` apart, so the field more breaks neither. Not written or run.
2. **slice/steps src/free-words.ts `forgetStepWords`** (Port B's): `({ by, from }, on) => { const { ground, by: member } = on; return askHoldOf(state.given.store, askedToForget(on), (hold) => ...); }`, as in slice/citing src/free-words.ts.
3. **slice/success-records src/moved.ts** (held by others) reads `projectChangedAfter` too (line 208) and may tell of a look that is withheld: `projectChangesSeen` of slice/project-stances answers it. Not looked at further.

## Contracts changed, and who must act
docs/engineering/slices/port/owed/br-hold-follows.md has the list; no other package must act. Changed: kernel/work (`WordsForgetter` takes `follows`, `askedToForget`), kernel/passages (`forgetsWords` the same), slice/project-stances (`projectChangesSeen`; now 99,959 bytes: full), slice/case-checks (`whatWent` answers `WayWent`; `WentOfCase` is gone), slice/review-copies (`WayWent`, `DraftComposer.went`; tables `locked_drawing`, `locked_rests`; `drawn_words` step 2). Comments alone: slice/sweeps, slice/reevaluation, intake/withholding.
`canon merged --dry-run` says "not stated" of kernel/record-declared alone: it comes with the base (1392's join), not from here. So does the stale key list of slice/filings (`package-keys`).

## Suites due
kernel/work, kernel/passages, intake/withholding, slice/sweeps, slice/reevaluation, slice/docket-inbox, slice/wizard-scripts, slice/following, slice/counsel-packets, slice/guides, slice/citing, slice/contradiction, slice/understanding, slice/project-stances, slice/review-copies, slice/case-checks, slice/case-preparation, edge/words (`bound.test.ts`: `WayWent` is listed in unmet-types.ts); then what the record calls due above kernel/work and kernel/passages, nearly everything. Ask `pnpm check` once, in the landing that has them due anyway.
Two small files that passed by `once` here run once more with their package: kernel/passages words-follow and intake/withholding passage-follows, since a comment in each contract was put right after their run.

## Claude/sm-b26-cure
It changes slice/case-checks too (cited.ts `titleOf`, and others), in other functions than these. slice/project-stances and slice/reevaluation are in it as well: look at the joins there.

## Open
- **Raised on kernel/store `askHoldOf` (weight 4, notice-several.md):** a locked copy whose words come of several documents is found by the one it followed alone.
- **removePassage with passages of several documents in one call, all confidential:** the locked copy of the letter follows the first. Same notice.
- **A look on a conclusion (`looked_again`) that settled only causes of slice/reevaluation** is `withheld` to everybody in `projectChangesSeen`: a case is judged again and its owners told nothing at once. The page of the stance tells every reader of that look as before; whether it may, is no part of this unit.
- **A review copy drawn anew (an edit) before the daily look** replaces its evidence in a plain commit, as every edit does: nothing of it is locked.
- kernel/store's gap (n8ntse084) waits, by the task.
