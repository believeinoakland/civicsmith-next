Members' own sign-ins at a source have their package. The code was in `intake/fetch` and is moved, behind the contract written first (`docs/engineering/slices/splits/ORDER.md`, wave 3; harvest map §6 items 525, 528, 529, 531 to 535).

## What it does

- **`intake/member-sign-ins`** keeps the browser of each member, the places remembered in it, openings and what is to be forgotten, which document came through which place, hand-overs from a member's own browser, and the consumer `forget-sign-ins`, with seven tables.
- **`intake/fetch`** asks it by a slot, `registerMemberPlaces`, and promises `loginDirected` and `signInOversight`. Its start takes no `scheduler`.
- **A member who left** (flaw `n5maxxv4s`): a browser drawn before their latest deactivation is used for nothing, also once they are back, and every way of forgetting reaches it. `forgetMemberSignIns` opens its own transaction and arms the alarm; `app/plane` gives it to `registerDepartureWatcher`.
- **`ownBrowserName`:** a member's session asks the name of its own browser. `edge/words` has its words; all other wording is unchanged.
- **Two faults mended on the way:** an address cut back wasn't found inside an archive's address whose host is in capitals (`pv4be6`); `withdrawSourceLogin` and `forgetSavedPassword` didn't keep the member's browser where none was drawn.
- The `scheduler` line is out of `startFetch` in 18 test worlds and in `tools/world`.

## How it was checked

A blind check found one defect and three gaps, all mended: what is to be destroyed says whose it is; the contract says that `armMemberSignIns` is called after `browserOwner`; `closeSourceSignIn` asks every browser of the member's; a `standsFor` that throws is refused as `not_remembered`. The tests moved with what they prove, with new cases for the slot, for a browser left behind and for the alarm. `pnpm check` of the 23 changed packages passed, and of both packages of the split again after the last mends. Not tested: that the two acts keep the browser where none was drawn. `ci` runs the rest.

## Contract changes, and who must act

New: `intake/member-sign-ins`, as its paper but for two comments. Changed: `intake/fetch`, from which all that moved is gone. **Must act: none**; every user is brought into step here (docs/engineering/slices/port/owed/w3-member-sign-ins.md). `canon merged --dry-run` raises no contract notice.

## Technical decisions, as the text of a harvest map §6 item

> **A browser kept from before a member left is used for nothing, and every way of forgetting reaches it** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). (1) After a return, withdrawing a sign-in or a saved password destroys the whole browser left behind, not one place of it. *Tradeoff:* none to the member, since all of it was owed since they left. (2) A browser drawn in the very millisecond of the deactivation counts as drawn before it. *Tradeoff:* one drawn in that instant after a return is drawn again. (3) `forgetSavedPassword`, refused because the browser can't be asked, still writes that its destruction is owed. (4) `ownBrowserName` has the ground "machinery", since a page asks it before an act of the member's. (5) The tables begin at their final shape, as nothing is installed. *Tradeoff:* a development copy made before is made anew. (6) Fetch's slot is filled last in the start, so that a refused start leaves nothing in it. (7) `loginDirected` refuses whatever is no active member's session as `fetch_not_callers`. (8) The tests' stand-ins of the browser, the internet and the clock are copied. *Tradeoff:* one more copy to keep to the contract of `fleet/browser`.

## Left open

- `ui/intake` takes its browser's name from `ownBrowserName` when next changed; `ui/entry` and `ui/intake` then ask for some words by `member-sign-ins` in place of `fetch`. The words are the same until then.

No known fault. No question for Bob.

## Notices

Met, to be closed by this pull request: `n5maxxv4s`.

Left open, on flaws and rules this branch doesn't touch:

