# `p14-feed-needs`: what waits for a member, read from `kernel/authority` and `kernel/credentials`

## Met

- `kernel/authority`: "A read of the votes under way on an administrator, added or removed".
- `ui/feed`: of "Its code", what it needs of `kernel/authority` and `kernel/credentials`; the rest of the row stands.

## Owed by others

- `ui/feed`: it reads `administratorBallotsReader`, `ownerAdditionBallotsReader`, `ownerRemovalBallotsReader`, `requestsWaitingReader`, `unconfirmedExpertiseReader` and `ownerlessProjectsReader` with the authority's hold it is given, and tells a ballot to those its tally names in `awaited`. Its `FeedStart` has no place for `kernel/credentials`' `PendingKeysReader` yet, which `app/plane` makes with `pendingKeysReader`. Its `ballotOpen` has no code for an owner proposed, which `ownerAdditionBallotsReader` gives and `agreeOwner` acts on: it needs a fourth one.
- `ui/settings`: Members shows each open ballot from `administrator_ballots` (`3k91tn`), where it now holds in the screen's memory what the last act answered; rule 7 of its `CLAUDE.md` then no longer speaks of votes. *`main` has* the words of the two kinds, in `edge/words`.
- The split of `kernel/authority` (wave 2), whose papers were drawn before this unit was finished. `kernel/members` takes `BallotTally` with `tallyOf` and `oldestFirst`, the ballots on administrators and the expertise nobody confirmed; `kernel/authority` the ballots on owners, `OwnerAdditionBallot` and its reader among them, the ownerless projects and the requests waiting. Three things to carry over as they stand here: an owner who is deactivated is never `awaited`; `since` of an ownerless project is the latest of its present owners' deactivations and of its `owner_left` and `owner_removed` acts, not of the deactivations alone; and `rescueProject` ends an open ballot on whoever it makes an owner.

## Must act

- `kernel/authority` * -> none: of the items that stood, `AlreadyVoted`, `voteAdministratorRemoval`, `agreeOwner` and `voteOwnerRemoval` now say that one who acted already carries, by acting again, a change that has all it needs, which was refused before; their types are the same, and what a user does with either answer stands. Every other item is new.
- `kernel/credentials` * -> none: the comments of `registerOwnKey` and `registerMemberKey` name the new reader as what the feed reads. The two other items are new.
- `slice/looks` `LookWordsExpungedPosition`, `WordsExpungedPosition`, `wordsExpungedUnderHold` -> none: the position of its feed has a name and a brand of its own, no longer those of `kernel/authority`'s. No package names the type yet.
