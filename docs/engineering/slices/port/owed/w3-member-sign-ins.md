# `w3-member-sign-ins`: `intake/member-sign-ins` has its code

The browser kept for a member, the places remembered in it, openings and what is to be forgotten, which document came through which place, hand-overs from a member's own browser, and the consumer `forget-sign-ins`, with their seven tables, moved up from `intake/fetch`. Its paper in `../../splits/contracts/` is now `contract.ts`, word for word but for two comments: `browserOwner` and `armMemberSignIns` say that the second is called after the first, since a browser drawn in place of one left behind leaves that one to be destroyed, and `browserOwner` answers at once and can't arm the alarm itself (canon 9pt351); that of `intake/fetch` still stands.

## Met

- `intake/member-sign-ins`, from `w3-attestations.md`, `w3-fetch-users.md` and `w3-fetch-contracts.md`: its code, a brand of its own for `MemberSignIns`, the refusals of `startMemberSignIns`, and the line in the tests' world of `intake/attestations`.
- `intake/fetch`, from `w3-fetch-contracts.md`: the slot `registerMemberPlaces`, `loginDirected`, `signInOversight`; and its start takes no `scheduler` and registers no consumer, in `app/plane` and every world.
- `intake/fetch`: "An op that answers the name of a member's own browser": `ownBrowserName` of `intake/member-sign-ins`.
- `intake/fetch`, from `w2-authority-contracts.md` and `w2-members.md`: `forgetMemberSignIns` opens a transaction of its own and arms the alarm, and `app/plane` gives it to `registerDepartureWatcher`; a browser drawn before `lastDeparture` is used for nothing, and the consumer destroys it (the flaw notice `n5maxxv4s`).

## Owed by others

- `ui/intake`: takes its browser's name from `ownBrowserName`, which makes signing in from Add possible. `main` has the op and its words.
- `ui/entry`, `ui/intake`: ask for the words of how a copy was handed over, of what that costs and of how a member is known to a source by `member-sign-ins` in place of `fetch` (`codeWord`) when next changed. Nothing is wrong till then: `fetch`'s vocabularies lead to the same words.

## Owes

- `intake/fetch`, whoever moves its code: what is left of its paper is 400's change (`SourceAsked`), `FetchPurpose`, `NotCoveredWhy` and row 32. What a signed-in fetch asks of the slot is in `src/signed-in.ts`.

## Must act

- `intake/fetch` * -> none: what has gone was taken from `intake/member-sign-ins` by every user already, the start's `scheduler` is out of `app/plane` and the worlds here, what is new is for `intake/member-sign-ins` alone, and the comments that changed name the package that has the item now.
- `intake/member-sign-ins` * -> none: each item promises what it did when it was passed on, `MemberSignIns` is given already by everybody who takes it, `forgetMemberSignIns` is called by `app/plane` alone, which this pull request brings into step, `ownBrowserName` asks nothing of anybody, `browserOwner` is called by tests alone so far, and what `armMemberSignIns` says anew asks nothing of `intake/attestations`.
