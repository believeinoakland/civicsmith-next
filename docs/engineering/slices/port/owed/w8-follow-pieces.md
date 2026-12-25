# `w8-follow-pieces`: what changed in the papers of `slice/follow-readings`, `slice/following` and `slice/watches` as they became contracts

The three are their packages' contracts now, with every item bound to `later` of `src/later.ts` but the declarations, the readings, the two id kinds and the bounds. They came from the papers word for word, but for what follows. It holds over [`w8-following-contracts.md`](w8-following-contracts.md).

## Changed from the papers

Taken out, since nothing removes a whole follow (item [716](../../../../harvest/rulings/716.md)):

- `slice/following`: `whole` of `FollowWordsItem`; `expunged` of `FollowState`, with its row in the table; `what` of `words_expunged`; `forget` of `FollowReliers`; and what `followSubject`, `followHistory`, `expungeFollowWords`, `WatchStands` and `followSeen` said of one expunged whole. `expungeFollowWords` and `FOLLOWING_PACKAGE` say that the address and the identifier followed stay.
- `slice/follow-readings`: `forgetReadings`. `FollowedSource` speaks of no follow expunged whole: `seen` answers `false` for one that `standing` answers `null`. `armReadings` arms this package's consumers alone, since `armCapture` was for `forgetRequestsUnder`, which nothing calls.
- `slice/watches`: what `expungeSecondLookNotes` and `notesExpungedUnderHold` said of the notes on a whole follow.

Said now, by what has come to `main` since or by a flaw:

- `slice/following`, `Follow.failing`: it is `ReadingsTold.failing` whole, so it says why the last reading reached nothing and where it led (`nm7bt8c7x`). `PolicyWatch` has the same field, which it lacked: `policyWatches` promises by `mz962p` that a watch not being read is told with why.
- `slice/follow-readings`, `FollowLook`: when an archive is asked for a look. `StandingOrder.archives` of `intake/gathering` goes by the act's own count of failures, and `archiveDueFrom` of `slice/operations` answers it. The papers said nothing of it.

Looked at on `main`, and as the papers have them: `requestsEnded`; `textStatesOf` and `readingsAfter`; `compareCaptures`; `portionsOf`, `normsChangedAfter` and `inForce`; the pause and `addressClosed` of `slice/standing-acts`; `watchReader`, `registerAlsoWatched` and `registerMeetingClock` of `slice/operations`; `other_project` of `slice/sweeps`; the contract of `found/row-changes`; `RefusalFact`. What item [750](../../../../harvest/rulings/750.md) rules of a watch that a hidden project relies on, `slice/watches` says already.

## Owed by others

- `slice/follow-readings`, `claude/w8-follow-readings`: `captureUnder` is given `archives` by `archiveDueFrom`, counted for each address of each thing followed from the looks kept here.
- `slice/following`, `claude/w8-following`: `openFollowProposals` refuses `position_malformed` also where `after` names a proposal that the call may not see (`nexvbzeb9`). No word of the contract changes.
- `slice/following`, `slice/follow-readings`, `slice/watches`, the three writers: whatever `w8-following-contracts.md` says under "Owes" of `{ whole }`, `forgetReadings`, `FollowReliers.forget` or the state `expunged` is not written.
- `slice/follow-readings`, by the job that builds item 715 there (`rulings-figures.md`), once a package can tell that two documents hold the same data: `PortalEntry` names the more final document. Nothing waits for it: a portal's reading brings in its listing pages alone, and never what they link to.
- `edge/words`, in the landing: `WhyNothingRead` reaches a member by `Follow` and `PolicyWatch` too; `whole` of `words_expunged` isn't added.
- `ui/intake`, `ui/find`, `ui/subjects`, after the landing: say why beside the count (`failingTold`), as [`fb-follows.md`](fb-follows.md) has it.
- `slice/operations`, `substrate/time`: the comments of `watchedReader` and `FollowReader`'s slot name `slice/following`; the first is `slice/follow-readings`' reader. At `slice/operations`' next change.

## Must act

- `slice/follow-readings` * -> none: the packages that use the three are brought into step as the family lands.
- `slice/following` * -> none: the same.
- `slice/watches` * -> none: the same.
