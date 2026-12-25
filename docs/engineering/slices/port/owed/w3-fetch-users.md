# w3-fetch-users: `intake/attestations` and `intake/member-sign-ins` are started

Each has its declaration, its start and its handle, which is `intake/fetch`'s own until the code moves; the rest of their contracts is passed on as before.

## Met

From `w3-fetch-contracts.md`, "Owed by others":

- `intake/capture`: takes `attesting` and `signIns` beside `fetching`, and `cutAddress` from `intake/attestations`, which passes it on.
- `slice/docket`, `slice/network`: take `attesting` in place of `fetching`.
- `app/plane`: starts fetch, `intake/member-sign-ins`, `intake/attestations`, capture; both are in its list of packages; the door takes `signIns`.
- The tests' worlds that start capture start both before it, and `tools/world` has a starter for each.

## Owes

- `intake/attestations`, whoever moves its code: `Attesting` becomes a brand of its own; `cutAddress` becomes its own item over fetch's `cutFetchedAddress`; `startAttestations` answers the refusals its paper gives; `ATTESTATIONS_READINGS` comes with its tables, and joins `READINGS` of `app/plane`. The paper gives `startAttestations` and `startMemberSignIns` as they are taken now: no world changes for them.
- `intake/member-sign-ins`, whoever moves its code: `MemberSignIns` becomes a brand of its own; `startMemberSignIns` answers the refusals its paper gives. `lastDeparture` is taken already: the worlds that keep no members give `() => null`. The composition root still opens the transaction of `forgetMemberSignIns` with fetch's store, where the rows are.
- `intake/fetch`, whoever moves its code: the worlds and `app/plane` still give `startFetch` its `scheduler`, `provenance` and `signingKey`.
- `intake/capture`, in its new code (wave 4): its declaration to the store names neither new package among what it depends on.

## Must act

- `intake/capture` `CaptureStart` -> none: only the composition root and the tests' worlds start it, and all are brought into step.
- `slice/docket` `DocketStart` -> none: the same.
- `slice/network` `NetworkStart` -> none: the same.
- `intake/attestations` * -> none: `Attesting` is the same type; what is new is taken by those that need it.
- `intake/member-sign-ins` * -> none: `MemberSignIns` is the same type; what is new is taken by those that need it.
