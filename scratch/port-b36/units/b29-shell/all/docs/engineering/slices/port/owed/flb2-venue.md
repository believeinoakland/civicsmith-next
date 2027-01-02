# flb2-venue: which of a profile's offices a kind of action is brought to

Mends the last part of the flaw notice `n81025sf8` (`Profile` of `found/jurisdictions`), for `3c0nw4`. Its points 1 to 4 were mended by [`flb2-r5.md`](flb2-r5.md) and [`flb2-j5.md`](flb2-j5.md).

- `found/jurisdictions`: a kind's venue that is one of the profile's own offices says which, in `office`, by role and body as the entry in `counterparties` does. `validate` refuses one that names no such entry (`office_unknown`). In a view it holds one value, as the venue's hours do, with the venue's basis of each profile that gave it.
- `found/jurisdictions`, the profile of Oakland and Alameda: no kind names an office. The City's portal and the county court are none that the profile lists, a federal agency's place is undetermined, and the other kinds have no venue. In the test profile a records request goes to the Town Clerk and a complaint under the bylaws to the Selectboard. "The Harbour District office", for a letter of recognition, isn't said to be the District's Board, so it names none.
- `slice/action`: `actionKinds` puts first the kinds whose venue is the entry that the office was made from, profile and all, read for the office it was corrected to. The matching by names is gone.

## Met

- `slice/action`, of [`w14-action.md`](w14-action.md), "Owed by others": "`found/jurisdictions`: a profile ties a kind of action to an office by the name of the kind's venue alone".

## Must act

- `found/jurisdictions` `Profile` -> none: a venue may have one field more, which `slice/action` alone reads, brought into step here.
- `found/jurisdictions` `ProfileFaultCode`, `ConflictCode` -> none: no package meets a profile's faults or conflicts by their codes, and `edge/words` lists both types as told between packages alone.
- `slice/action` `actionKinds` -> none: what it answers has the same form, and only the order may differ.
