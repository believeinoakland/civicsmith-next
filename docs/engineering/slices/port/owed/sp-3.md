# `sp-3`: what is told of a watch judged against a document that the caller may not see

A member who asks for a document's address to be watched, where the project's one watch of it is judged against a document withheld from them, is told that the address is watched and no more, and the watch goes on for both documents.

## Met

- `slice/operations`, `watchDocument`, of [`w12-beneath.md`](w12-beneath.md), "its next change": the flaw `nhwrm78za`. `watchDocument` answers `WatchUnseen` there (no id, `against` is `null`) and never throws; `watchInvestigation` answers `watch: null`. A watch that stood for an investigation stands from then on because a member asked. Where the members stopped such a watch, `watchInvestigation` tells a caller who may not see it nothing of that: it stands again, judged against the document they named, as by `watchDocument`.
- `slice/standing-acts`: `reviseActUnseen`, by which that is written to an act the caller may not see.

## Owed by others

- `slice/following`, its tests alone: `test/workers/meetings.cases.ts` (`setFrequency`) and `test/workers/plans.cases.ts` (`link` of an address) take the id of the watch that `watchDocument` answers, which may now be `null`, and don't type-check until each asserts that it isn't. **It blocks** the landing of this unit: `ci` type-checks them.
- `slice/sweeps`, `acceptStanding`: it answers the member the id of such a watch where a proposal of it is taken up (flaw notice `nbpxgks5x`).

## Must act

- `slice/operations` `watchDocument`, `WatchUnseen` -> `ui/intake`: where `watchDocument` answers `watch.watch` as `null`, say that the address is watched already, and offer neither `checkNow` nor the way to the watch; today the button to watch it stays as though nothing had been done.
- `slice/operations` `watchInvestigation`, `InvestigationSource` -> `slice/projects`: a source answered with `watch: null` is watched, by a watch the caller may not see; pass it on so, with no id. The answer holds for that caller alone, and `Watched.sources` is kept from the last act and read by every member: so ask anew at each read, by the reader's own call, whether they see the document and the watch (`readWatch`). An id is told to nobody who may not see that watch, and a kept `null`, or a kept `stopped_by_member`, is not told as it stands to a reader whose sight differs.
- `slice/operations` `standAsked` -> none: its answer is as it was. What `slice/sweeps` tells a member of it is the flaw named above.
- `slice/operations` `proposedWatches`, `ProposedWatch` -> none: they answer as they did, and now say that the project's own watch counts for a caller who may not see it.
- `slice/operations` * -> none: `ui/document` reads nothing of what `watchDocument` answers, and no code is new.
- `slice/standing-acts` `makeAct` -> none: its comment names the two functions it means.
- `slice/standing-acts` * -> none: `reviseActUnseen` is new, and the table at `ActState` names it.
