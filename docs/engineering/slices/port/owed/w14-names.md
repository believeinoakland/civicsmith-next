# `w14-names`: `slice/litigation-holds` and `slice/action-dates` as names, and three users in step

The names job of [`w14-action-contracts.md`](w14-action-contracts.md), "In what order", 1, by its table "Users". Contracts alone: nothing here has code, and no op, code or promise is changed.

- `slice/litigation-holds`, `slice/action-dates`: new, above `slice/action`. Each passes on what that contract declares today and the paper of the new package has: 34 items and 56, with a handle each, `LitigationHolds` and `ActionDates`, both the same as `Actions`. Beside the handles, three stand under the name the papers give them: `releaseLitigationHold` (`releaseHold`), `SentWithNext` (`SentAsked`) and `ReceivedWithNext` (`ReceivedAsked`). They are passed on as types, since nothing is bound yet.
- `slice/filings`: `dates` and `holds` in its start; five types and `SentWithNext` from the dates, five from the holds.
- `slice/plans`: both handles; five types from the dates, two from the holds, and in its test of types both from the dates.
- `slice/escalation`: `dates` in its start; three types from the dates, one from the holds, and in its test of types one from the dates. It takes no handle of the holds.
- The comments of the three, and their `CLAUDE.md`, name the package that will have the thing.

No test of types in the two new packages: `slice/action` had none, and what they pass on is held by those of `slice/plans` and `slice/escalation`.

## Met

- `slice/filings`, `slice/plans`, `slice/escalation`: their rows of `w14-action-contracts.md`, "Users".

## Owes

For the four papers as they become contracts ("In what order", 2):

- `slice/action`: what the papers divide stays there whole, and is not passed on: `ACTION_PACKAGE`, `ACTION_READINGS`, `ACTION_ITEMS`, `startActions` and `markPressure`. A deletion of words has one op today, `expungeFromAction`, which `slice/action-dates` passes on; that of the holds comes with their paper.
- `edge/words`: `Disclosure` and `OwedBy` from `slice/action-dates`.
- `slice/filings`, `slice/plans`, `slice/escalation`: `registerOpened` goes with their own papers.

## Decided

- `slice/litigation-holds`, `slice/action-dates`: they pass on all that will be theirs, not only what the three users take, so that whoever is written meanwhile finds each thing where it will stand. *Tradeoff:* until the papers come, a thing can be had from two packages.
- `edge/words`: its `package.json` names both, in one line each, since its tests ask for every package. Their words come with their code.

## Must act

- `slice/filings` * -> none: nobody calls its start yet; the other items name another package in a comment or an import, and promise the same.
- `slice/plans` * -> none: likewise.
- `slice/escalation` * -> none: likewise.
- `slice/litigation-holds` * -> none: new.
- `slice/action-dates` * -> none: new.
