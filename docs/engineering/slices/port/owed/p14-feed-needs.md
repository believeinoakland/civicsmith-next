# `p14-feed-needs`: what waits for a member, read from `kernel/authority` and `kernel/credentials`

## Met

- `kernel/authority`: "A read of the votes under way on an administrator, added or removed".
- `ui/feed`: of "Its code", what it needs of `kernel/authority` and `kernel/credentials`; the rest of the row stands.

## Owed by others

- `ui/feed`: it reads `administratorBallotsReader`, `ownerRemovalBallotsReader`, `requestsWaitingReader`, `unconfirmedExpertiseReader` and `ownerlessProjectsReader` with the authority's hold it is given, and tells a ballot to those its tally names in `awaited`. Its `FeedStart` has no place for `kernel/credentials`' `PendingKeysReader` yet, which `app/plane` makes with `pendingKeysReader`. Its `ballotOpen` has no code for an owner proposed (`agreeOwner`), who waits for every owner's agreement: no item tells the other owners, and no reader gives it.
- `ui/settings`: Members shows each open ballot from `administrator_ballots` (`3k91tn`), where it now holds in the screen's memory what the last act answered; rule 7 of its `CLAUDE.md` then no longer speaks of votes. *`main` has* the words of the two kinds, in `edge/words`.

## Must act

- `kernel/authority` * -> none: every item is new, and no other changed.
- `kernel/credentials` * -> none: the two items are new, and no other changed.
