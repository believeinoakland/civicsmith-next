# `sp-3`: what is told of a watch judged against a document that the caller may not see

A member who asks for a document's address to be watched, where the project's one watch of it is judged against a document withheld from them, is told that the address is watched and no more, and the watch goes on for both documents.

## Met

- `slice/operations`, `watchDocument`, of [`w12-beneath.md`](w12-beneath.md), "its next change": the flaw `nhwrm78za`. `watchDocument` answers `WatchUnseen` there (no id, `against` is `null`) and never throws; `watchInvestigation` answers `watch: null`. A watch that stood for an investigation stands from then on because a member asked. Where the members stopped such a watch, `watchInvestigation` tells a caller who may not see it nothing of that: it stands again, judged against the document they named, as by `watchDocument`.
- `slice/standing-acts`: `reviseActUnseen`, by which that is written to an act the caller may not see.
- `slice/sweeps`, `acceptStanding`: the flaw `nbpxgks5x`. Where the watch that a proposal is taken up into is one the member may not see, `act` is `null`; the proposal's own row and the watch's history keep the act and the uptake.
- `slice/following`, `openFollowProposals`: the flaw `nexvbzeb9`. The id of a proposal the caller may not see is refused as a position, as one that names nothing is. Its contract is as it was.
- `slice/following`, its tests: two cases that take the id of the watch `watchDocument` answers assert that it is told.
- `ui/intake`, adding an address, and `ui/document`, its versions: where the watch asked for is one the member may not see, they say that the team watches the address and offer nothing more of it.

## Must act

- `slice/operations` `watchDocument`, `WatchUnseen` -> none: `ui/intake` and `ui/document` are changed here, and say that the address is watched, with neither `checkNow` nor a way to the watch.
- `slice/operations` `watchInvestigation`, `InvestigationSource` -> `slice/projects`: a source answered with `watch: null` is watched, by a watch the caller may not see; pass it on so, with no id. The answer holds for that caller alone, and `Watched.sources` is kept from the last act and read by every member: so ask anew at each read, by the reader's own call, whether they see the document and the watch (`readWatch`). An id is told to nobody who may not see that watch, and a kept `null`, or a kept `stopped_by_member`, is not told as it stands to a reader whose sight differs.
- `slice/operations` `standAsked` -> none: its answer is as it was, and `slice/sweeps` no longer tells a member the id of a watch they may not see.
- `slice/sweeps` `acceptStanding` -> none: no screen calls it yet. Whoever builds one says, where `act` is `null`, that the address is watched already, and links nowhere.
- `slice/operations` `proposedWatches`, `ProposedWatch` -> none: they answer as they did, and now say that the project's own watch counts for a caller who may not see it.
- `slice/operations` * -> none: no code is new.
- `slice/standing-acts` `makeAct` -> none: its comment names the two functions it means.
- `slice/standing-acts` * -> none: `reviseActUnseen` is new, and the table at `ActState` names it.
