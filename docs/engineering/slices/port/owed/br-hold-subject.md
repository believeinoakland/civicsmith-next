# br-hold-subject: a litigation hold goes by the subject of its dispute

`kernel/store`, `intake/captured-files`, `intake/inbox`, `intake/sources`, `slice/litigation-holds` and whoever removes something for good, to item 1349. The words for the canon are in the pull request's description.

## Must act

- `kernel/store` `OwnerLocked` -> none: who answers whether a person gave a document has a type of its own, `OwnerGiven`. All else that changed there is comments; what is new is `askHoldOf` and the other items on locked copies, and where no judge of locks is registered every older item answers as before.
- `kernel/store` `writesSoFar`, `obtainStorageObject`, `LeavesLocked`, `LockedRow` -> none: comments alone.
- `intake/captured-files` `startCapturedFiles` -> none: comments alone. A file that a locked copy names keeps its bytes.
- `intake/inbox` `inboxLocked` -> none: it answers `OwnerGiven`, which is an `OwnerLocked` with one answer more.
- `intake/inbox` `DISCARDS_KEPT_DAYS`, `startInbox` -> none: what was discarded goes on its day under a hold too, and leaves a locked copy.
- `intake/sources` `sourcesLocked` -> none: as `inboxLocked`.
- `kernel/authority` `expungeWords` -> none: comments alone.
- `slice/docket` `expungeFromDocket` -> none: comments alone, on which hold refuses it.
- `slice/litigation-holds` `placeHold` -> none: it asks for `dispute` and `tell`; `ui/action`, its one caller, gives both in the same pull request.
- `slice/litigation-holds` `LitigationHoldsStart`, `RemovedUnderHold`, `registerRemovedUnderHold`, `holdCheck` -> none: `app/plane` gives and registers what is new in the same pull request.
- `slice/litigation-holds` `LITIGATION_HOLDS_ITEMS`, `HoldToldCode`, `KeptByHold`, `beforeReleasing`, `LitigationHoldsConsumer` -> none: the words of the new items and codes are in the same pull request.
- `slice/publication` `publishedRemovedUnderHold` -> none: comments alone.
- `slice/standing` `clearStanding` -> none: it may be refused with `hold_unknown`, which the shell meets with the question whether it bears on the dispute.
- `slice/understanding` `deleteNote` -> none: as `clearStanding`.
