# slice/steps: account (branch claude/p14-steps, commit 52ec6da6; not pushed, no pull request)

All four items are done. `pnpm check packages/slice/steps`: 80 tasks, 0 failed. `biome check` is clean. `edge/words` and `app/plane`, the two users with code, type-check. contract.ts is 86,210 bytes.

## Done
1. `productWithdrawn(steps, ctx, step, product, broughtBy): void`, new. It withdraws one act's tie. The product stays tied while another act counts for it. A tie a member had made by hand first stands again, with who and when. Otherwise the tie ends and the history gets `product_untied`. Repeated, it changes nothing. It throws in a call for a member who is away.
2. `StepListed.ended`, and so `StepShown` and `stepOf`: the instant of `StepShown.closed`; `null` for a step planned, under way or started again.
3. `stepsExpungedUnderHold` gives `over`: the project the step was placed in, or `null` for the whole store. The rows held already say it.
4. `stepsChangedAfter` and `stepsExpungedUnderHold` say that `next` is the position given where nothing followed. The code of both did this already and tests prove it; only the comments changed.

Also brought into line: the package's CLAUDE.md, and `docs/engineering/slices/contracts/steps.md` (decision 26, and what action and assistant call).

## Contract changes and their users
- `recordProduct` takes a fifth argument, `broughtBy: BroughtBy` (new type, `RunId | Id<string>`): without it two acts can't be told apart. No package calls it; slice/action and slice/assistant are to.
- `StepListed`, `stepsExpungedUnderHold`: a field more each. No package reads either.
- `StepShown`, `TieRecorded`, `stepsChangedAfter`: comments alone. `app/plane` uses the last and doesn't read `next`.
- `canon merged --dry-run`: the merge would raise no contract notice. "Must act" (`owed/steps.md`): none.

## Table
`product` has a second migration step: the column `brought`, a list of marks of the acts that count for a tie. `by_hand` now says only that a member made it. A tie an act made before the column gets an empty mark that no act matches, so it stays tied and isn't by hand, as it read before. No package ever called `recordProduct`, so no copy should hold one.

## Tests
- New in `finds.cases.ts`: withdrawal with two entries and a run, on an ended step, repeated; a hand-made tie standing again, may be untied, and counted again by the resting reader; the migration from the previous shape.
- Widened: the away call, `ended` (page, list, `stepOf`, started again), `over` for a project and for the whole store.

## Technical decisions, each with its tradeoff
- **`productWithdrawn` applies no sight and never refuses,** though `recordProduct` does. A reply recorded by mistake must go even if whoever takes it back no longer sees the step, and answering nothing in every case tells nothing. *Tradeoff:* a caller that passes a wrong step or act id isn't told.
- **An act is kept as a digest of its id with the tie's own id,** not as the id. The table is exported, and a run's id there could tell of a hidden project (5cnh6y); a table that never leaves would make withdrawal impossible in a copy put back. *Tradeoff:* the rows don't say which act tied a thing.
- **While a tie remains, the history says nothing of a withdrawal,** as it says nothing when a second act is added. *Tradeoff:* that one of several acts was withdrawn is read from that act's own package.
- **What several acts brought keeps showing who tied it first and when,** even once that first act is withdrawn. *Tradeoff:* the later act's member isn't shown on the tie.
- **A member who ties what an act already tied makes no tie of their own** (`tieProduct`, unchanged), so nothing of theirs is left when the act is withdrawn. *Tradeoff:* they tie it again if they still want it.

## Notices
None is open on slice/steps, so none was taken. Six stand on items it uses, all untouched because each is mended by the job that writes or moves its package; the pull request names them: `nee07ts06` (`NotCaptured`, intake/capture), `njkw330j4` (`SubjectSeen`, slice/looks), `nwn652cc4` (`makeTeamQuestion`), `nsebscrpg` (`QuestionOrigin`), `nh6bnf90p` (`LegUncitable`), `nc31fb0qs` (`RequirementHeld`), all four slice/inquiry.

## For whoever comes next
- slice/action passes the entry's id to `recordProduct` and the same id to `productWithdrawn` once the entry is taken back. It must not repeat `recordProduct` for an entry taken back: that ties it anew.
- `ended` on `WaitShown` (C7's other half) is slice/inquiry's and isn't done.

## Questions for Bob
None.
