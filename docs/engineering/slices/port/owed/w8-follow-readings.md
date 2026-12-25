# `w8-follow-readings`: `slice/follow-readings`

## Met

- `slice/follow-readings`: the ground, and when a thing is read ([`w8-following-contracts.md`](w8-following-contracts.md), "Owes"): the slot, the order of turns by an index, the claim, every reason why a thing isn't read in one place, and the tables of every part.
- `slice/follow-readings`, a reading from its first request to its end: asking, the looks by their table, what waits for a capture, a safety check or a text, a copy that is given, judging, what is written on the document, and the three consumers. An archive is asked by the looks kept here alone ([`w8-follow-pieces.md`](w8-follow-pieces.md), "Owed by others").
- `slice/follow-readings`, `nvxazjeqv`: a look whose file was held out of use is judged once the file is released, against the version served just before it, and has an entry of its own in the feed.
- `slice/follow-readings`, the requirement notices `nkz9ndhs7` and `nvbagbdt2`: the first is met by the contract, the second takes away entries that nothing here cites.
- `slice/follow-readings`, the rest of what a reading found ([`w8-row-changes.md`](w8-row-changes.md), "Owed by others"): rows compared by `found/row-changes` with its shelf, a body's lists and records, what is handed on to events and lines, the rows left out and handed on again, a portal's entries; the ops `compareVersions`, `rowsLeftOut` and `portalEntries`.
- `slice/follow-readings`, what follows from a reading, and forgetting: the feed of settled readings, by which `nvxazjeqv` is told; stated interests and the order of work; `watchedReader`, `followsResting` and `publisherRoutes`; what goes with a document expunged; and a copy put back ([`w8-following-contracts.md`](w8-following-contracts.md), "Owes"). `src/later.ts` is gone, and no act removes a whole follow (item [716](../../../../harvest/rulings/716.md)).

## Owed by others

- `slice/register-imports`, as it is written, and `slice/registers` until then: their `interestSource` gives `addresses` of each `StatedInterest`, by which an interest whose every address is closed is told as not read (`address_closed`); and its `read` keeps the third argument, the instant from which the reading is counted, so that one reading is begun under it at most, and one that has ended is answered alike whenever it is asked of again under it. Until they do, a closed address shows only as the reading meets fetch's `address_not_covered`, and a call stopped before its answer was kept loses what that reading found. A reading that answers `going_on` is asked of again after a minute, and one that throws after ten.
- `slice/following`, as it is written: `FOLLOW_CHANGED` of an interest's reading offers the look that `interestRowsOf` answers.
- `app/plane`, in the landing: `startFollowReadings` after `slice/operations`, `substrate/time` and `substrate/entities`, before `startFollowing`, with the holds of `FOLLOW_READINGS_PACKAGE` (the record's with no bundle type). It registers its forgetter and the publisher's other routes itself, so `FOLLOW_READINGS_PACKAGE.name` stands in `WithholdingStart.forgetters`, or the start is refused, and the root calls no `registerOtherRoutes`. The root gives `registerRestingReader` `followsResting(readings)`, and registers one `registerWatchedReader` of both `watchedReader`s joined. `followReadingsRebuild` runs after `followingRebuild`, `capturedFilesRebuild` and `captureRebuild`. `registerFollowReader` of time must be filled by `slice/following`, or a body's readings wait unsettled.

- `substrate/entities`, `entityOf` (a flaw notice is raised): a read of an entity's identifiers that takes no call's context. `covers`, `runningOf` and `followMoved` ask for a body's number where no call asks, and `entityOf` wants a context, which the package makes for itself by a cast (`NOBODY`), of nobody who sees anything, until that read is there.
- `intake/file-safety`: a feed that tells that the check of a file ended with the file still held. `useChangesAfter` tells only of files that came into use or went out of it, so of one found to hold a threat, or that nothing could clear, nothing tells; until then such a look is asked of again after as long as it has waited, from a minute to a day. Nothing is blocked.
- `substrate/organisations`, `SourceLineRow` (`nd4abbn9w`): its comment calls `system`, `key` and `identifier` the source's own. `importSourceLines` takes a row only where `system` is the identifier's space (`office`) and `identifier` its normal form there, and refuses any other `basis_refused`. The comment is to say so. Two legislative systems may number seats alike, so this package puts the system's origin before the key.
- `substrate/time`, `importSourceRows`, and `substrate/organisations`, `importSourceLines` (a flaw notice on each): what tells, of rows given again, which events and lines a call that was stopped had written of them. Without it a call stopped after such an import has committed, and before the look says so, counts too few in `HandedOn` (`written`, `moved`, `lines`), though each is written once. Nothing here can mend it.
- `edge/words`, in the landing: what `RowsUnread`, `NotOfThatKind`, `VersionsUnknown`, `LeftOut` and `BodyProgress` hold, and the two lists of codes in `RowChanged` (`became` and `why`), which `test/unmet-types.ts` then lists no longer.

## Changed in the contract

- `StatedInterest` has `addresses`, which may be left out, and `InterestNotRead` the code `address_closed`: an interest that no fetch may ask for was told as read.
- `InterestSource.read` is given the instant from which its reading is counted: a call stopped before its answer was kept lost what the reading found.
- `interestRowsOf` is new: `InterestSource.rowsOf` was taken and given on by nothing.
- `FollowLook`, the table of its comment: a look judged already is judged again where a version from before it is judged later, as "by when each was made" asks.
- `TurnsPassed`, its comment: the reasons are those that held as a turn came, or still as they are told; of one that began and ended between two turns nothing tells, and it kept none.

## Must act

- `slice/registers` StatedInterest, InterestSource -> `addresses`, and `read` answered alike under one instant; it compiles without either.
- `slice/register-imports` StatedInterest, InterestSource -> the same, as it is written.
- `slice/following` interestRowsOf -> offered by `FOLLOW_CHANGED`, as it is written; TurnsPassed, FollowLook, InterestNotRead -> none.
- `slice/watches`, `app/plane`, `ui/intake`, `ui/subjects` * -> none.
- `edge/words` InterestNotRead -> `address_closed` has its words as a reason of `NotRead`; its tests fail on this branch over the acts of the old `slice/following` that are gone, and are run in the landing.
